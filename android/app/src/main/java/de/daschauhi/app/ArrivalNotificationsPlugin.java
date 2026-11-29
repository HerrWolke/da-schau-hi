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

// Arrival notification whose buttons are handled by a BroadcastReceiver, so they work without opening
// the app (the stock local-notifications plugin wires action buttons to an Activity).
@CapacitorPlugin(name = "ArrivalNotifications")
public class ArrivalNotificationsPlugin extends Plugin {

    static final String CHANNEL_ID = "arrivals"; // Created from JS.
    static final String EVENT = "arrivalAction";
    private static final String PREFS = "arrival_actions";
    private static final String PENDING_KEY = "pending";

    private static WeakReference<ArrivalNotificationsPlugin> instance = new WeakReference<>(null);

    @Override
    public void load() {
        instance = new WeakReference<>(this);
    }

    @SuppressLint("MissingPermission") // POST_NOTIFICATIONS is requested from JS.
    @PluginMethod
    public void notify(PluginCall call) {
        Context context = getContext();
        int id = call.getInt("id", (int) (System.currentTimeMillis() % Integer.MAX_VALUE));

        Intent open = context.getPackageManager().getLaunchIntentForPackage(context.getPackageName());
        PendingIntent openApp = PendingIntent.getActivity(
            context, id, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_tracking)
            .setColor(Color.parseColor("#005A9F"))
            .setContentTitle(call.getString("title", ""))
            .setContentText(call.getString("body", ""))
            .setStyle(new NotificationCompat.BigTextStyle().bigText(call.getString("body", "")))
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setCategory(NotificationCompat.CATEGORY_RECOMMENDATION)
            .setContentIntent(openApp)
            .setAutoCancel(true)
            .addAction(0, call.getString("yesLabel", "Yes, log it"), actionIntent(context, call, id, "yes"))
            .addAction(0, call.getString("noLabel", "Not here"), actionIntent(context, call, id, "no"));

        NotificationManagerCompat.from(context).notify(id, builder.build());
        call.resolve();
    }

    /** Answers given while the app was closed; returned once. */
    @PluginMethod
    public void drainPending(PluginCall call) {
        SharedPreferences prefs = getContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        JSArray answers;
        try {
            answers = new JSArray(prefs.getString(PENDING_KEY, "[]"));
        } catch (JSONException corruptQueue) {
            answers = new JSArray();
        }
        prefs.edit().remove(PENDING_KEY).apply();
        JSObject result = new JSObject();
        result.put("actions", answers);
        call.resolve(result);
    }

    private PendingIntent actionIntent(Context context, PluginCall call, int id, String action) {
        Intent intent = new Intent(context, ArrivalActionReceiver.class)
            .putExtra("action", action)
            .putExtra("notificationId", id)
            .putExtra("challengeKey", call.getString("challengeKey"))
            .putExtra("spotId", call.getString("spotId"))
            .putExtra("source", call.getString("source", "gps"))
            .putExtra("arrivedAt", call.getLong("arrivedAt", System.currentTimeMillis()))
            .putExtra("loggedTitle", call.getString("loggedTitle", "Visit logged"))
            .putExtra("loggedBody", call.getString("loggedBody", ""));
        int requestCode = id * 2 + ("yes".equals(action) ? 0 : 1);
        return PendingIntent.getBroadcast(
            context, requestCode, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static void deliver(Context context, JSObject data) {
        ArrivalNotificationsPlugin plugin = instance.get();
        if (plugin != null && plugin.getBridge() != null && plugin.hasListeners(EVENT)) {
            plugin.notifyListeners(EVENT, data, true);
            return;
        }
        SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        try {
            JSONArray pending = new JSONArray(prefs.getString(PENDING_KEY, "[]"));
            pending.put(data);
            prefs.edit().putString(PENDING_KEY, pending.toString()).apply();
        } catch (JSONException corruptQueue) {
            prefs.edit().remove(PENDING_KEY).apply();
        }
    }
}
