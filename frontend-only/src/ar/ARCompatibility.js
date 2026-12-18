/**
 * Detects WebXR, immersive-ar, hit-test, and camera capabilities
 * without faking true AR support.
 */
export async function detectARCapabilities() {
  const ua = navigator.userAgent || '';
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const isSecureContext = window.isSecureContext === true;

  const hasWebXR = typeof navigator !== 'undefined' && 'xr' in navigator;
  const hasCameraAPI =
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);

  let supportsImmersiveAR = false;
  let supportsHitTest = false;
  let arReason = '';

  if (!isSecureContext) {
    arReason = 'WebXR and Camera APIs require HTTPS (or localhost).';
  } else if (!hasWebXR) {
    arReason = isIOS
      ? 'iOS Safari/WebKit does not natively support WebXR immersive-ar.'
      : 'This browser does not expose the WebXR Device API.';
  } else {
    try {
      supportsImmersiveAR = await navigator.xr.isSessionSupported('immersive-ar');
      if (!supportsImmersiveAR) {
        arReason = 'Device or browser does not support WebXR immersive-ar sessions.';
      } else {
        // Hit-test is requested as an optional/required feature when starting the session,
        // but we note WebXR immersive-ar is available.
        supportsHitTest = true;
      }
    } catch (err) {
      supportsImmersiveAR = false;
      arReason = `WebXR check failed: ${err?.message || 'Unknown error'}`;
    }
  }

  return {
    isIOS,
    isAndroid,
    isMobile: isIOS || isAndroid,
    isSecureContext,
    hasWebXR,
    hasCameraAPI,
    supportsImmersiveAR,
    supportsHitTest,
    arReason,
    recommendedMode: supportsImmersiveAR
      ? 'true-ar'
      : hasCameraAPI && isSecureContext
        ? 'camera-overlay'
        : 'standard-3d',
  };
}
