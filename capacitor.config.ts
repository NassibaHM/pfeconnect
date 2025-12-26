import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.pfeconnect.app',        // Identifiant unique
  appName: 'PFE Connect',             // Nom affiché sur le téléphone
  webDir: 'www',

  // SPLASH SCREEN PROPRE ET FONCTIONNEL
  plugins: {
    SplashScreen: {
      launchShowDuration: 3000,        // 3 secondes
      launchAutoHide: true,
      backgroundColor: '#1976d2',      // Bleu Ionic
      androidSplashResourceName: 'splash',
      iosSplashResourceName: 'Splash',
      showSpinner: true,
      spinnerColor: '#ffffff',
      splashFullScreen: true,
      splashImmersive: false
    }
  }
};

export default config;