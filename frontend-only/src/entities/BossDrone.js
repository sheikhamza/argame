import * as THREE from 'three';
import { Drone } from './Drone';

export class BossDrone extends Drone {
  constructor({ position, wave = 3 }) {
    super({ type: 'boss', position, wave });
    this.isBoss = true;
    this.maxHealth = Math.round(220 + (wave - 1) * 55);
    this.health = this.maxHealth;
    this.speed = 0.85;
    this.scoreValue = 750;
    this.damage = 18;
    this.attackCooldown = 2.0;
    this.orbitRadius = 2.8;

    // Replace mesh with larger boss geometry
    this.dispose();
    this.mesh = this._buildBossMesh();
    this.mesh.position.copy(position);
    this.mesh.traverse((child) => {
      child.userData.droneId = this.id;
    });
  }

  _buildBossMesh() {
    const group = new THREE.Group();

    const hullGeo = new THREE.IcosahedronGeometry(0.42, 0);
    this.bodyMat = new THREE.MeshStandardMaterial({
      color: 0x2b0d18,
      metalness: 0.8,
      roughness: 0.25,
    });
    const hull = new THREE.Mesh(hullGeo, this.bodyMat);
    group.add(hull);

    const coreGeo = new THREE.SphereGeometry(0.18, 12, 12);
    this.coreMat = new THREE.MeshBasicMaterial({ color: 0xff2a4b });
    const core = new THREE.Mesh(coreGeo, this.coreMat);
    core.position.z = 0.28;
    group.add(core);

    const ringGeo = new THREE.TorusGeometry(0.58, 0.035, 8, 32);
    this.ringMat = new THREE.MeshBasicMaterial({ color: 0xffb800 });
    this.ring = new THREE.Mesh(ringGeo, this.ringMat);
    this.ring.rotation.x = Math.PI / 2;
    group.add(this.ring);

    return group;
  }
}
