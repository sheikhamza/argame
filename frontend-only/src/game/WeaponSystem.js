import * as THREE from 'three';
import { MuzzleFlash } from '../effects/MuzzleFlash';
import { audioManager } from '../audio/AudioManager';

export class WeaponSystem {
  constructor(camera) {
    this.camera = camera;
    this.maxAmmo = 18;
    this.ammo = this.maxAmmo;
    this.fireCooldown = 0.16;
    this.cooldownTimer = 0;
    this.isReloading = false;
    this.reloadDuration = 1.1;
    this.reloadTimer = 0;
    this.recoilOffset = 0;

    this.group = this._buildBlaster();
    this.muzzleFlash = new MuzzleFlash(this.group);
    this.camera.add(this.group);
  }

  _buildBlaster() {
    const group = new THREE.Group();
    group.position.set(0.18, -0.18, -0.35);

    const bodyGeo = new THREE.BoxGeometry(0.07, 0.09, 0.34);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x1a2232,
      metalness: 0.75,
      roughness: 0.3,
    });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    group.add(body);

    const barrelGeo = new THREE.CylinderGeometry(0.018, 0.022, 0.24, 10);
    barrelGeo.rotateX(Math.PI / 2);
    const barrelMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    const barrel = new THREE.Mesh(barrelGeo, barrelMat);
    barrel.position.set(0, 0.015, -0.14);
    group.add(barrel);

    return group;
  }

  canFire() {
    return !this.isReloading && this.cooldownTimer <= 0 && this.ammo > 0;
  }

  fire() {
    if (!this.canFire()) {
      if (this.ammo <= 0 && !this.isReloading) {
        this.startReload();
      }
      return false;
    }

    this.ammo -= 1;
    this.cooldownTimer = this.fireCooldown;
    this.recoilOffset = 0.045;
    this.muzzleFlash.trigger();
    audioManager.playLaser();
    return true;
  }

  startReload() {
    if (this.isReloading || this.ammo === this.maxAmmo) return false;
    this.isReloading = true;
    this.reloadTimer = this.reloadDuration;
    audioManager.playReload();
    return true;
  }

  getMuzzleWorldPosition(target = new THREE.Vector3()) {
    this.group.updateMatrixWorld(true);
    target.set(0, 0.015, -0.26);
    return this.group.localToWorld(target);
  }

  update(dt) {
    if (this.cooldownTimer > 0) {
      this.cooldownTimer -= dt;
    }

    if (this.isReloading) {
      this.reloadTimer -= dt;
      if (this.reloadTimer <= 0) {
        this.isReloading = false;
        this.ammo = this.maxAmmo;
      }
    }

    if (this.recoilOffset > 0) {
      this.recoilOffset = Math.max(0, this.recoilOffset - dt * 0.35);
    }

    this.group.position.z = -0.35 + this.recoilOffset;
    this.group.rotation.x = this.recoilOffset * 1.4;
    this.muzzleFlash.update(dt);
  }

  reset() {
    this.ammo = this.maxAmmo;
    this.isReloading = false;
    this.cooldownTimer = 0;
    this.reloadTimer = 0;
    this.recoilOffset = 0;
  }

  dispose() {
    this.muzzleFlash.dispose();
    this.camera.remove(this.group);
    this.group.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) obj.material.dispose();
    });
  }
}
