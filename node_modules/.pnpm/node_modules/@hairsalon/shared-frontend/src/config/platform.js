/**
 * Platform detection and configuration
 * Detects if app is running in Electron desktop or browser
 */

// Check if running in Electron
export const isDesktop = () => {
  // Check for Electron renderer process
  return (
    typeof window !== 'undefined' &&
    window.process &&
    window.process.type === 'renderer'
  );
};

// Check if running in web browser
export const isWeb = () => {
  return !isDesktop();
};

// Get current platform
export const getPlatform = () => {
  if (isDesktop()) return 'desktop';
  if (isWeb()) return 'web';
  return 'unknown';
};

// Get platform-specific configuration
export const getConfig = () => {
  const platform = getPlatform();

  return {
    platform,

    // API base URL
    apiBase:
      platform === 'desktop'
        ? 'http://localhost:3001/api' // Local Express server
        : '/api', // Vercel serverless functions

    // Asset base path
    assetBase: '/assets',

    // Storage type
    storage: platform === 'desktop' ? 'local' : 'cloud',

    // Environment info
    isEnvDevelopment: import.meta.env.DEV,
    isEnvProduction: import.meta.env.PROD,
  };
};

// Debug info
export const logPlatformInfo = () => {
  const config = getConfig();
  console.log('🚀 HairSalon Platform Info:', {
    platform: config.platform,
    apiBase: config.apiBase,
    storage: config.storage,
    environment: config.isEnvDevelopment ? 'development' : 'production',
    userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : 'N/A',
  });
};

export default {
  isDesktop,
  isWeb,
  getPlatform,
  getConfig,
  logPlatformInfo,
};
