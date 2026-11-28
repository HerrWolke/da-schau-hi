package de.daschauhi.app;

import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Must happen before super.onCreate, which starts the bridge.
        registerPlugin(ArrivalNotificationsPlugin.class);
        registerPlugin(VisitPhotosPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
