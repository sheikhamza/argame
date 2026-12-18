import * as THREE from 'three';

export class MuzzleFlash {
  constructor(parent) {
    this.timer = 0;
    const geo = new THREE.SphereGeometry(0.045, 8, 8);
    const mat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0.9,
    });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.position.set(0, 0.015, -0.26);
    this.mesh.visible = false;
    parent.add(this.mesh);
  }

  trigger() {
    this.timer = 0.06;
    this.mesh.visible = true;
    this.mesh.scale.setScalar(0.8 + Math.random() * 0.5);
  }

  update(dt) {
    if (this.timer > 0) {
      this.timer -= dt;
      if (this.timer <= 0) {
        this.mesh.visible = false;
      }
    }
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
