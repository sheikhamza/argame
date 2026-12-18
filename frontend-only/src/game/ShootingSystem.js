import * as THREE from 'three';
import { audioManager } from '../audio/AudioManager';

export class ShootingSystem {
  constructor(camera, weaponSystem, enemySystem, hitEffects, particleManager) {
    this.camera = camera;
    this.weaponSystem = weaponSystem;
    this.enemySystem = enemySystem;
    this.hitEffects = hitEffects;
    this.particleManager = particleManager;
    this.raycaster = new THREE.Raycaster();
    this.centerNDC = new THREE.Vector2(0, 0);
    this.damagePerShot = 25;
  }

  shoot(opponentAvatar = null) {
    if (!this.weaponSystem.fire()) {
      return { fired: false, hit: false, destroyed: false, scoreGained: 0, hitOpponent: false };
    }

    this.raycaster.setFromCamera(this.centerNDC, this.camera);
    const meshes = opponentAvatar ? [opponentAvatar.mesh] : this.enemySystem.getActiveMeshes();
    const intersects = this.raycaster.intersectObjects(meshes, true);

    const muzzlePos = this.weaponSystem.getMuzzleWorldPosition();

    if (intersects.length > 0) {
      const hit = intersects[0];
      if (opponentAvatar && hit.object.userData?.isOpponent) {
        this.hitEffects.spawnTracer(muzzlePos, hit.point, 0xff2a4b);
        this.particleManager.spawnBurst(hit.point, 0xff2a4b, 10);
        opponentAvatar.triggerHitFlash();
        audioManager.playHit();
        return { fired: true, hit: true, destroyed: false, scoreGained: 25, hitOpponent: true };
      }

      const droneId = hit.object.userData?.droneId;
      const drone = this.enemySystem.findById(droneId);

      this.hitEffects.spawnTracer(muzzlePos, hit.point, 0x00f0ff);

      if (drone) {
        const destroyed = drone.takeDamage(this.damagePerShot);
        if (destroyed) {
          this.particleManager.spawnBurst(hit.point, drone.isBoss ? 0xffb800 : 0xff2a4b, 18);
          audioManager.playExplosion();
          this.enemySystem.removeDead();
          return {
            fired: true,
            hit: true,
            destroyed: true,
            scoreGained: drone.scoreValue,
          };
        } else {
          this.particleManager.spawnBurst(hit.point, 0x00f0ff, 6);
          audioManager.playHit();
          return { fired: true, hit: true, destroyed: false, scoreGained: 0 };
        }
      }
    }

    // Missed shot: draw tracer 18m forward
    const farPoint = new THREE.Vector3();
    this.raycaster.ray.at(18, farPoint);
    this.hitEffects.spawnTracer(muzzlePos, farPoint, 0x00f0ff);

    return { fired: true, hit: false, destroyed: false, scoreGained: 0 };
  }
}
