import * as THREE from 'three';

/**
 * Touch/pointer look controller for Mode B (Camera Overlay).
 * Does not claim true world tracking.
 */
export class CameraOverlayMode {
  constructor(camera, domElement, sensitivity = 1.0) {
    this.camera = camera;
    this.domElement = domElement;
    this.sensitivity = sensitivity;

    this.yaw = 0;
    this.pitch = 0;
    this.isDragging = false;
    this.lastX = 0;
    this.lastY = 0;

    this._onPointerDown = this._handlePointerDown.bind(this);
    this._onPointerMove = this._handlePointerMove.bind(this);
    this._onPointerUp = this._handlePointerUp.bind(this);
    this._onDeviceOrientation = this._handleDeviceOrientation.bind(this);
    this.initialAlpha = null;

    this.domElement.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerUp);
    window.addEventListener('deviceorientation', this._onDeviceOrientation);
  }

  _handleDeviceOrientation(e) {
    if (e.alpha === null || e.beta === null) return;
    if (this.initialAlpha === null) {
      this.initialAlpha = e.alpha;
    }
    const alphaRad = THREE.MathUtils.degToRad(e.alpha - this.initialAlpha);
    const betaRad = THREE.MathUtils.degToRad(Math.max(-60, Math.min(60, e.beta - 90)));
    const euler = new THREE.Euler(betaRad, alphaRad + this.yaw, 0, 'YXZ');
    this.camera.quaternion.setFromEuler(euler);
  }

  _handlePointerDown(e) {
    this.isDragging = true;
    this.lastX = e.clientX;
    this.lastY = e.clientY;
  }

  _handlePointerMove(e) {
    if (!this.isDragging) return;
    const dx = e.clientX - this.lastX;
    const dy = e.clientY - this.lastY;
    this.lastX = e.clientX;
    this.lastY = e.clientY;

    const factor = 0.0045 * this.sensitivity;
    this.yaw -= dx * factor;
    this.pitch = Math.max(-1.1, Math.min(1.1, this.pitch - dy * factor));

    const euler = new THREE.Euler(this.pitch, this.yaw, 0, 'YXZ');
    this.camera.quaternion.setFromEuler(euler);
  }

  _handlePointerUp() {
    this.isDragging = false;
  }

  dispose() {
    this.domElement.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);
    window.removeEventListener('deviceorientation', this._onDeviceOrientation);
  }
}
