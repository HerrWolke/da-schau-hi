import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'de.daschauhi.app',
  appName: 'DaSchauHi',
  webDir: 'dist',
  android: {
    // Brand blue behind the WebView while it boots, instead of a white flash.
    backgroundColor: '#005a9f',
    // Required by background-geolocation: keeps location updates flowing after 5 min in the background.
    useLegacyBridge: true,
  },
  plugins: {

    SystemBars: {
      // Edge-to-edge WebView; our CSS pads header/nav with env(safe-area-inset-*).
      insetsHandling: 'native',
      initialViewportFitValueHint: 'cover',
      // Light status-bar icons on the blue header.
      style: 'DARK',
    },
  },
}

export default config
