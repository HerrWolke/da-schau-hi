package de.daschauhi.app;

import android.Manifest;
import android.content.ContentResolver;
import android.content.ContentUris;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.location.Location;
import android.media.ExifInterface;
import android.net.Uri;
import android.os.Build;
import android.provider.MediaStore;
import android.util.Base64;
import android.util.Size;

import androidx.core.content.ContextCompat;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;

// Finds gallery photos taken at visited spots on the days of those visits, by the GPS position in their EXIF data.
// Photos stay in MediaStore: JS gets a content:// URI and a small thumbnail, never a copy of the image.
@CapacitorPlugin(
    name = "VisitPhotos",
    permissions = {
        @Permission(alias = VisitPhotosPlugin.MEDIA, strings = { Manifest.permission.READ_MEDIA_IMAGES }),
        @Permission(alias = VisitPhotosPlugin.SELECTED, strings = { Manifest.permission.READ_MEDIA_VISUAL_USER_SELECTED }),
        @Permission(alias = VisitPhotosPlugin.STORAGE, strings = { Manifest.permission.READ_EXTERNAL_STORAGE }),
        @Permission(alias = VisitPhotosPlugin.LOCATION, strings = { Manifest.permission.ACCESS_MEDIA_LOCATION }),
    }
)
public class VisitPhotosPlugin extends Plugin {

    static final String MEDIA = "media";
    static final String SELECTED = "selected";
    static final String STORAGE = "storage";
    static final String LOCATION = "location";
    private static final int THUMBNAIL_SIDE = 320;
    private static final int MAX_PHOTOS = 60;
    private static final int MAX_SCANNED = 1000;
    /** Phone GPS in a photo is often 20-50 m off, more between buildings. */
    private static final float GPS_SLACK_M = 60f;
    private static final boolean LOCATION_IS_REDACTED = Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q;

    private static String[] accessAliases() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) return new String[] { MEDIA, SELECTED, LOCATION };
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) return new String[] { MEDIA, LOCATION };
        if (LOCATION_IS_REDACTED) return new String[] { STORAGE, LOCATION };
        return new String[] { STORAGE };
    }

    private boolean granted(String permission) {
        return ContextCompat.checkSelfPermission(getContext(), permission) == PackageManager.PERMISSION_GRANTED;
    }

    private String access() {
        String photos = photoAccess();
        boolean readable = photos.equals("granted") || photos.equals("limited");
        // Without media location Android strips GPS from EXIF, so no photo could be matched.
        if (readable && LOCATION_IS_REDACTED && !granted(Manifest.permission.ACCESS_MEDIA_LOCATION)) {
            return getPermissionState(LOCATION) == PermissionState.DENIED ? "denied" : "prompt";
        }
        return photos;
    }

    private String photoAccess() {
        String fullPermission = Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU
            ? Manifest.permission.READ_MEDIA_IMAGES
            : Manifest.permission.READ_EXTERNAL_STORAGE;
        if (granted(fullPermission)) return "granted";
        // Android 14+ "Select photos": only the picked photos are visible to the query.
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE
            && granted(Manifest.permission.READ_MEDIA_VISUAL_USER_SELECTED)) return "limited";
        return getPermissionState(accessAliases()[0]) == PermissionState.DENIED ? "denied" : "prompt";
    }

    private void resolveAccess(PluginCall call) {
        JSObject result = new JSObject();
        result.put("access", access());
        call.resolve(result);
    }

    @PluginMethod
    public void checkAccess(PluginCall call) {
        resolveAccess(call);
    }

    @PluginMethod
    public void requestAccess(PluginCall call) {
        if (access().equals("granted")) {
            resolveAccess(call);
            return;
        }
        requestPermissionForAliases(accessAliases(), call, "accessAnswered");
    }

    @PermissionCallback
    private void accessAnswered(PluginCall call) {
        resolveAccess(call);
    }

    @PluginMethod
    public void findPhotos(PluginCall call) {
        String currentAccess = access();
        JSArray found = new JSArray();
        if (!currentAccess.equals("granted") && !currentAccess.equals("limited")) {
            call.resolve(resultWith(found));
            return;
        }

        long from = call.getLong("from", 0L);
        long to = call.getLong("to", Long.MAX_VALUE);
        List<Place> places = new ArrayList<>();
        try {
            JSArray requested = call.getArray("places", new JSArray());
            for (int index = 0; index < requested.length(); index++) {
                JSONObject place = requested.getJSONObject(index);
                places.add(new Place(
                    place.getString("id"), place.getDouble("lat"), place.getDouble("lng"), (float) place.getDouble("radiusM"),
                    place.getLong("from"), place.getLong("to")));
            }
        } catch (JSONException error) {
            call.reject("Invalid places", error);
            return;
        }
        if (places.isEmpty()) {
            call.resolve(resultWith(found));
            return;
        }

        Uri collection = MediaStore.Images.Media.EXTERNAL_CONTENT_URI;
        String[] projection = {
            MediaStore.Images.Media._ID,
            MediaStore.Images.Media.DATE_TAKEN,
            MediaStore.Images.Media.DATE_ADDED,
        };
        // Files without EXIF (screenshots, copied images) have no DATE_TAKEN; DATE_ADDED is in seconds.
        String selection = "(" + MediaStore.Images.Media.DATE_TAKEN + " BETWEEN ? AND ?) OR ("
            + MediaStore.Images.Media.DATE_TAKEN + " IS NULL AND " + MediaStore.Images.Media.DATE_ADDED + " BETWEEN ? AND ?)";
        String[] arguments = { String.valueOf(from), String.valueOf(to), String.valueOf(from / 1000), String.valueOf(to / 1000) };

        ContentResolver resolver = getContext().getContentResolver();
        try (Cursor cursor = resolver.query(collection, projection, selection, arguments, MediaStore.Images.Media.DATE_TAKEN + " ASC")) {
            if (cursor != null) {
                int idColumn = cursor.getColumnIndexOrThrow(MediaStore.Images.Media._ID);
                int takenColumn = cursor.getColumnIndexOrThrow(MediaStore.Images.Media.DATE_TAKEN);
                int addedColumn = cursor.getColumnIndexOrThrow(MediaStore.Images.Media.DATE_ADDED);
                int scanned = 0;
                while (cursor.moveToNext() && found.length() < MAX_PHOTOS && scanned < MAX_SCANNED) {
                    scanned += 1;
                    long id = cursor.getLong(idColumn);
                    long takenAt = cursor.isNull(takenColumn) ? cursor.getLong(addedColumn) * 1000 : cursor.getLong(takenColumn);
                    if (!anyPlaceOn(places, takenAt)) continue;
                    Uri uri = ContentUris.withAppendedId(collection, id);
                    double[] position = photoPosition(resolver, uri);
                    if (position == null) continue;
                    String placeId = nearestPlace(places, position, takenAt);
                    if (placeId == null) continue;
                    JSObject photo = new JSObject();
                    photo.put("placeId", placeId);
                    photo.put("uri", uri.toString());
                    photo.put("takenAt", takenAt);
                    photo.put("thumbnail", thumbnail(resolver, uri, id));
                    found.put(photo);
                }
            }
        } catch (SecurityException error) {
            call.reject("No photo access", error);
            return;
        }
        call.resolve(resultWith(found));
    }

    private static final class Place {
        final String id;
        final double lat;
        final double lng;
        final float radiusM;
        final long from;
        final long to;

        Place(String id, double lat, double lng, float radiusM, long from, long to) {
            this.id = id;
            this.lat = lat;
            this.lng = lng;
            this.radiusM = radiusM;
            this.from = from;
            this.to = to;
        }

        boolean visitedOn(long takenAt) {
            return takenAt >= from && takenAt <= to;
        }
    }

    // Skips the EXIF read for photos taken on days without any visit.
    private static boolean anyPlaceOn(List<Place> places, long takenAt) {
        for (Place place : places) if (place.visitedOn(takenAt)) return true;
        return false;
    }

    /** Latitude and longitude from the photo's EXIF, or null when it has none. */
    private static double[] photoPosition(ContentResolver resolver, Uri uri) {
        Uri original = LOCATION_IS_REDACTED ? MediaStore.setRequireOriginal(uri) : uri;
        try (InputStream stream = resolver.openInputStream(original)) {
            if (stream == null) return null;
            float[] position = new float[2];
            if (!new ExifInterface(stream).getLatLong(position)) return null;
            if (position[0] == 0 && position[1] == 0) return null;
            return new double[] { position[0], position[1] };
        } catch (Exception error) {
            return null;
        }
    }

    private static String nearestPlace(List<Place> places, double[] position, long takenAt) {
        String nearestId = null;
        float nearestDistance = Float.MAX_VALUE;
        float[] distance = new float[1];
        for (Place place : places) {
            if (!place.visitedOn(takenAt)) continue;
            Location.distanceBetween(position[0], position[1], place.lat, place.lng, distance);
            if (distance[0] <= place.radiusM + GPS_SLACK_M && distance[0] < nearestDistance) {
                nearestDistance = distance[0];
                nearestId = place.id;
            }
        }
        return nearestId;
    }

    private static JSObject resultWith(JSArray photos) {
        JSObject result = new JSObject();
        result.put("photos", photos);
        return result;
    }

    @SuppressWarnings("deprecation")
    private static String thumbnail(ContentResolver resolver, Uri uri, long id) {
        try {
            Bitmap bitmap = Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q
                ? resolver.loadThumbnail(uri, new Size(THUMBNAIL_SIDE, THUMBNAIL_SIDE), null)
                : MediaStore.Images.Thumbnails.getThumbnail(resolver, id, MediaStore.Images.Thumbnails.MINI_KIND, null);
            if (bitmap == null) return null;
            ByteArrayOutputStream output = new ByteArrayOutputStream();
            bitmap.compress(Bitmap.CompressFormat.JPEG, 70, output);
            return "data:image/jpeg;base64," + Base64.encodeToString(output.toByteArray(), Base64.NO_WRAP);
        } catch (Exception error) {
            return null;
        }
    }
}
