import * as THREE from 'three';

/**
 * Handles WebXR hit-testing and renders a futuristic placement reticle.
 */
export class SurfaceDetection {
  constructor(scene) {
    this.scene = scene;
    this.hitTestSource = null;
    this.hitTestSourceRequested = false;
    this.lastHitMatrix = null;
    this.surfaceFound = false;

    this.reticle = this._createReticle();
    this.reticle.visible = false;
    this.scene.add(this.reticle);
  }

  _createReticle() {
    const group = new THREE.Group();

    const outerGeo = new THREE.RingGeometry(0.14, 0.17, 32);
    outerGeo.rotateX(-Math.PI / 2);
    const outerMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
    });
    group.add(new THREE.Mesh(outerGeo, outerMat));

    const innerGeo = new THREE.RingGeometry(0.04, 0.06, 24);
    innerGeo.rotateX(-Math.PI / 2);
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0xff2a4b,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.95,
    });
    group.add(new THREE.Mesh(innerGeo, innerMat));

    group.matrixAutoUpdate = false;
    return group;
  }

  async requestHitTestSource(session) {
    if (this.hitTestSourceRequested || !session) return;
    this.hitTestSourceRequested = true;
    try {
      const viewerSpace = await session.requestReferenceSpace('viewer');
      if (session.requestHitTestSource) {
        this.hitTestSource = await session.requestHitTestSource({ space: viewerSpace });
      }
    } catch {
      this.hitTestSource = null;
    }
  }

  update(frame, referenceSpace) {
    if (!frame || !referenceSpace || !this.hitTestSource) {
      this.reticle.visible = false;
      this.surfaceFound = false;
      return false;
    }

    const hitTestResults = frame.getHitTestResults(this.hitTestSource);
    if (hitTestResults.length > 0) {
      const hit = hitTestResults[0];
      const pose = hit.getPose(referenceSpace);
      if (pose) {
        this.reticle.visible = true;
        this.reticle.matrix.fromArray(pose.transform.matrix);
        this.lastHitMatrix = this.reticle.matrix.clone();
        this.surfaceFound = true;
        return true;
      }
    }

    this.reticle.visible = false;
    this.surfaceFound = false;
    return false;
  }

  setReticleVisible(visible) {
    this.reticle.visible = visible;
  }

  dispose() {
    if (this.hitTestSource) {
      try {
        this.hitTestSource.cancel();
      } catch {
        // Ignore if session already ended
      }
      this.hitTestSource = null;
    }
    this.hitTestSourceRequested = false;
    this.scene.remove(this.reticle);
    this.reticle.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) obj.material.dispose();
    });
  }
}
