package de.daschauhi.app;

import android.annotation.SuppressLint;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;

import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;

import com.getcapacitor.JSObject;

public class ArrivalActionReceiver extends BroadcastReceiver {

    @SuppressLint("MissingPermission")
    @Override
    public void onReceive(Context context, Intent intent) {
        String action = intent.getStringExtra("action");
        int notificationId = intent.getIntExtra("notificationId", 0);
        NotificationManagerCompat manager = NotificationManagerCompat.from(context);

        if ("yes".equals(action)) {
            manager.notify(notificationId, new NotificationCompat.Builder(context, ArrivalNotificationsPlugin.CHANNEL_ID)
                .setSmallIcon(R.drawable.ic_tracking)
                .setColor(Color.parseColor("#005A9F"))
                .setContentTitle(intent.getStringExtra("loggedTitle"))
                .setContentText(intent.getStringExtra("loggedBody"))
                .setSilent(true)
                .setOnlyAlertOnce(true)
                .setTimeoutAfter(5000)
                .setAutoCancel(true)
                .build());
        } else {
            manager.cancel(notificationId);
        }

        JSObject data = new JSObject();
        data.put("action", action);
        data.put("challengeKey", intent.getStringExtra("challengeKey"));
        data.put("spotId", intent.getStringExtra("spotId"));
        data.put("source", intent.getStringExtra("source"));
        data.put("arrivedAt", intent.getLongExtra("arrivedAt", System.currentTimeMillis()));
        ArrivalNotificationsPlugin.deliver(context, data);
    }
}
