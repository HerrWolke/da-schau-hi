package de.daschauhi.app;

import android.annotation.SuppressLint;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;

import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONArray;
import org.json.JSONException;

import java.lang.ref.WeakReference;

/**
 * Arrival notification with "Yes, log it" / "Not here" buttons that work WITHOUT opening the app.
 *
 * The stock local-notifications plugin wires action buttons to an Activity (so tapping one launches
 * the app). Here the buttons go to {@link ArrivalActionReceiver}, a BroadcastReceiver, which forwards
 * the answer to JS (still running in the background thanks to the location foreground service).
 * If the app process was gone, the answer is queued and picked up via {@link #drainPending}.
 */
@CapacitorPlugin(name = "ArrivalNotifications")
public class ArrivalNotificationsPlugin extends Plugin {

    static final String CHANNEL_ID = "arrivals"; // created from JS (high importance → heads-up)
    static final String EVENT = "arrivalAction";
    private static final String PREFS = "arrival_actions";
    private static final String PENDING_KEY = "pending";

    private static WeakReference<ArrivalNotificationsPlugin> instance = new WeakReference<>(null);

    @Override
    public void load() {
        instance = new WeakReference<>(this);
    }

    /** Post the arrival notification. */
    @SuppressLint("MissingPermission") // POST_NOTIFICATIONS is requested from JS; notify() is a no-op without it.
    @PluginMethod
    public void notify(PluginCall call) {
        Context ctx = getContext();
        int id = call.getInt("id", (int) (System.currentTimeMillis() % Integer.MAX_VALUE));

        Intent open = ctx.getPackageManager().getLaunchIntentForPackage(ctx.getPackageName());
        PendingIntent openApp = PendingIntent.getActivity(
            ctx, id, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        NotificationCompat.Builder builder = new NotificationCompat.Builder(ctx, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_tracking)
            .setColor(Color.parseColor("#005A9F"))
            .setContentTitle(call.getString("title", ""))
            .setContentText(call.getString("body", ""))
            .setStyle(new NotificationCompat.BigTextStyle().bigText(call.getString("body", "")))
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setCategory(NotificationCompat.CATEGORY_RECOMMENDATION)
            .setContentIntent(openApp)
            .setAutoCancel(true)
            .addAction(0, call.getString("yesLabel", "Yes, log it"), actionIntent(ctx, call, id, "yes"))
            .addAction(0, call.getString("noLabel", "Not here"), actionIntent(ctx, call, id, "no"));

        NotificationManagerCompat.from(ctx).notify(id, builder.build());
        call.resolve();
    }

    /** Answers given while JS wasn't running; returned once, then cleared. */
    @PluginMethod
    public void drainPending(PluginCall call) {
        SharedPreferences prefs = getContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        JSArray items;
        try {
            items = new JSArray(prefs.getString(PENDING_KEY, "[]"));
        } catch (JSONException e) {
            items = new JSArray();
        }
        prefs.edit().remove(PENDING_KEY).apply();
        JSObject result = new JSObject();
        result.put("actions", items);
        call.resolve(result);
    }

    private PendingIntent actionIntent(Context ctx, PluginCall call, int id, String action) {
        Intent intent = new Intent(ctx, ArrivalActionReceiver.class)
            .putExtra("action", action)
            .putExtra("notificationId", id)
            .putExtra("challengeId", call.getString("challengeId"))
            .putExtra("spotId", call.getString("spotId"))
            .putExtra("source", call.getString("source", "gps"))
            .putExtra("arrivedAt", call.getLong("arrivedAt", System.currentTimeMillis()))
            .putExtra("loggedTitle", call.getString("loggedTitle", "Visit logged"))
            .putExtra("loggedBody", call.getString("loggedBody", ""));
        int requestCode = id * 2 + ("yes".equals(action) ? 0 : 1);
        return PendingIntent.getBroadcast(
            ctx, requestCode, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** Called by the receiver: hand the answer to JS, or queue it if JS isn't alive. */
    static void deliver(Context ctx, JSObject data) {
        ArrivalNotificationsPlugin plugin = instance.get();
        if (plugin != null && plugin.getBridge() != null && plugin.hasListeners(EVENT)) {
            plugin.notifyListeners(EVENT, data, true);
            return;
        }
        SharedPreferences prefs = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        try {
            JSONArray pending = new JSONArray(prefs.getString(PENDING_KEY, "[]"));
            pending.put(data);
            prefs.edit().putString(PENDING_KEY, pending.toString()).apply();
        } catch (JSONException ignored) {
            // Corrupt queue: drop it rather than crash the receiver.
            prefs.edit().remove(PENDING_KEY).apply();
        }
    }
}
