/**
 * Manages the WebXR 'immersive-ar' session lifecycle.
 */
export class ARSessionManager {
  constructor(renderer) {
    this.renderer = renderer;
    this.session = null;
    this.referenceSpace = null;
    this.onSessionEnd = null;
    this._boundEndHandler = this._handleSessionEnd.bind(this);
  }

  async startSession() {
    if (!navigator.xr) {
      throw new Error('WebXR is not available in this browser.');
    }

    const sessionInit = {
      requiredFeatures: ['local'],
      optionalFeatures: ['hit-test', 'dom-overlay', 'anchors'],
    };

    const overlayEl = document.getElementById('ar-dom-overlay');
    if (overlayEl) {
      sessionInit.domOverlay = { root: overlayEl };
    }

    this.session = await navigator.xr.requestSession('immersive-ar', sessionInit);
    this.session.addEventListener('end', this._boundEndHandler);

    this.renderer.xr.enabled = true;
    await this.renderer.xr.setSession(this.session);

    this.referenceSpace = await this.session.requestReferenceSpace('local');
    return this.session;
  }

  _handleSessionEnd() {
    if (this.session) {
      this.session.removeEventListener('end', this._boundEndHandler);
    }
    this.session = null;
    this.referenceSpace = null;
    if (this.renderer?.xr) {
      this.renderer.xr.enabled = false;
    }
    if (typeof this.onSessionEnd === 'function') {
      this.onSessionEnd();
    }
  }

  async endSession() {
    if (this.session) {
      try {
        await this.session.end();
      } catch {
        this._handleSessionEnd();
      }
    }
  }
}
