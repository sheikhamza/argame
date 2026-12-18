import * as THREE from 'three';

/**
 * Sets up the virtual 3D sci-fi arena for Mode C (Standard 3D)
 * and touch/mouse look controls.
 */
export class Standard3DMode {
  constructor(scene, camera, domElement, sensitivity = 1.0) {
    this.scene = scene;
    this.camera = camera;
    this.domElement = domElement;
    this.sensitivity = sensitivity;

    this.yaw = 0;
    this.pitch = 0;
    this.isDragging = false;
    this.lastX = 0;
    this.lastY = 0;

    this.envGroup = this._buildEnvironment();
    this.scene.add(this.envGroup);

    this._onPointerDown = this._handlePointerDown.bind(this);
    this._onPointerMove = this._handlePointerMove.bind(this);
    this._onPointerUp = this._handlePointerUp.bind(this);

    this.domElement.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerUp);
  }

  _buildEnvironment() {
    const group = new THREE.Group();

    const grid = new THREE.GridHelper(24, 24, 0x00f0ff, 0x16243b);
    grid.position.y = -1.2;
    group.add(grid);

    const floorGeo = new THREE.PlaneGeometry(24, 24);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x070b14,
      roughness: 0.85,
      metalness: 0.2,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.position.y = -1.21;
    group.add(floor);

    // Subtle neon boundary pillars
    const pillarGeo = new THREE.BoxGeometry(0.18, 3.2, 0.18);
    const pillarMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0.28,
    });
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const pillar = new THREE.Mesh(pillarGeo, pillarMat);
      pillar.position.set(Math.cos(angle) * 7.5, 0.4, Math.sin(angle) * 7.5);
      group.add(pillar);
    }

    return group;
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

    this.scene.remove(this.envGroup);
    this.envGroup.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) obj.material.dispose();
    });
  }
}
