package de.daschauhi.app;

import android.os.Bundle;
import android.os.SystemClock;
import android.webkit.WebView;

import androidx.core.splashscreen.SplashScreen;

import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;

public class MainActivity extends BridgeActivity {

    /** Long enough to actually see the logo, short enough not to annoy. */
    private static final long MIN_SPLASH_MS = 1000;
    /** Never trap the user on the splash if the page load event goes missing. */
    private static final long MAX_SPLASH_MS = 4000;
    private static final long FADE_MS = 200;

    private volatile boolean pageLoaded = false;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        long startedAt = SystemClock.uptimeMillis();
        SplashScreen splash = SplashScreen.installSplashScreen(this);
        splash.setKeepOnScreenCondition(() -> {
            long shown = SystemClock.uptimeMillis() - startedAt;
            return shown < MAX_SPLASH_MS && (shown < MIN_SPLASH_MS || !pageLoaded);
        });
        splash.setOnExitAnimationListener((view) ->
            view.getView().animate().alpha(0f).setDuration(FADE_MS).withEndAction(view::remove).start()
        );

        // Must happen before super.onCreate, which starts the bridge.
        registerPlugin(ArrivalNotificationsPlugin.class);
        registerPlugin(VisitPhotosPlugin.class);
        super.onCreate(savedInstanceState);

        bridge.addWebViewListener(new WebViewListener() {
            @Override
            public void onPageLoaded(WebView webView) {
                pageLoaded = true;
            }
        });
    }
}
