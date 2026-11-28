import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'de.daschauhi.app',
  appName: 'DaSchauHi',
  webDir: 'dist',
  android: {
    // Brand blue behind the WebView while it boots, instead of a white flash.
    backgroundColor: '#005a9f',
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
