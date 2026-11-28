package de.daschauhi.app;

import android.Manifest;
import android.content.ContentResolver;
import android.content.ContentUris;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.graphics.Bitmap;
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
import java.util.ArrayList;
import java.util.List;

// Finds gallery photos taken during visits. Photos stay in MediaStore: JS gets a content:// URI
// and a small thumbnail, never a copy of the image.
@CapacitorPlugin(
    name = "VisitPhotos",
    permissions = {
        @Permission(alias = VisitPhotosPlugin.MEDIA, strings = { Manifest.permission.READ_MEDIA_IMAGES }),
        @Permission(alias = VisitPhotosPlugin.SELECTED, strings = { Manifest.permission.READ_MEDIA_VISUAL_USER_SELECTED }),
        @Permission(alias = VisitPhotosPlugin.STORAGE, strings = { Manifest.permission.READ_EXTERNAL_STORAGE }),
    }
)
public class VisitPhotosPlugin extends Plugin {

    static final String MEDIA = "media";
    static final String SELECTED = "selected";
    static final String STORAGE = "storage";
    private static final int THUMBNAIL_SIDE = 320;
    private static final int MAX_PHOTOS = 60;

    private static String[] accessAliases() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) return new String[] { MEDIA, SELECTED };
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) return new String[] { MEDIA };
        return new String[] { STORAGE };
    }

    private boolean granted(String permission) {
        return ContextCompat.checkSelfPermission(getContext(), permission) == PackageManager.PERMISSION_GRANTED;
    }

    private String access() {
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

        List<long[]> windows = new ArrayList<>();
        List<String> windowIds = new ArrayList<>();
        try {
            JSArray requested = call.getArray("windows", new JSArray());
            for (int index = 0; index < requested.length(); index++) {
                JSONObject window = requested.getJSONObject(index);
                windowIds.add(window.getString("id"));
                windows.add(new long[] { window.getLong("from"), window.getLong("to") });
            }
        } catch (JSONException error) {
            call.reject("Invalid windows", error);
            return;
        }
        if (windows.isEmpty()) {
            call.resolve(resultWith(found));
            return;
        }

        long earliest = Long.MAX_VALUE;
        long latest = Long.MIN_VALUE;
        for (long[] window : windows) {
            earliest = Math.min(earliest, window[0]);
            latest = Math.max(latest, window[1]);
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
        String[] arguments = {
            String.valueOf(earliest), String.valueOf(latest),
            String.valueOf(earliest / 1000), String.valueOf(latest / 1000),
        };

        ContentResolver resolver = getContext().getContentResolver();
        try (Cursor cursor = resolver.query(collection, projection, selection, arguments, MediaStore.Images.Media.DATE_TAKEN + " ASC")) {
            if (cursor != null) {
                int idColumn = cursor.getColumnIndexOrThrow(MediaStore.Images.Media._ID);
                int takenColumn = cursor.getColumnIndexOrThrow(MediaStore.Images.Media.DATE_TAKEN);
                int addedColumn = cursor.getColumnIndexOrThrow(MediaStore.Images.Media.DATE_ADDED);
                while (cursor.moveToNext() && found.length() < MAX_PHOTOS) {
                    long takenAt = cursor.isNull(takenColumn) ? cursor.getLong(addedColumn) * 1000 : cursor.getLong(takenColumn);
                    String windowId = windowContaining(windows, windowIds, takenAt);
                    if (windowId == null) continue;
                    Uri uri = ContentUris.withAppendedId(collection, cursor.getLong(idColumn));
                    JSObject photo = new JSObject();
                    photo.put("windowId", windowId);
                    photo.put("uri", uri.toString());
                    photo.put("takenAt", takenAt);
                    photo.put("thumbnail", thumbnail(resolver, uri, cursor.getLong(idColumn)));
                    found.put(photo);
                }
            }
        } catch (SecurityException error) {
            call.reject("No photo access", error);
            return;
        }
        call.resolve(resultWith(found));
    }

    private static String windowContaining(List<long[]> windows, List<String> windowIds, long takenAt) {
        for (int index = 0; index < windows.size(); index++) {
            if (takenAt >= windows.get(index)[0] && takenAt <= windows.get(index)[1]) return windowIds.get(index);
        }
        return null;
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
