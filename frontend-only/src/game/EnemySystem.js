import * as THREE from 'three';
import { Drone } from '../entities/Drone';
import { BossDrone } from '../entities/BossDrone';

export class EnemySystem {
  constructor(arenaGroup) {
    this.arenaGroup = arenaGroup;
    this.drones = [];
  }

  spawnWave(config, centerOffset = new THREE.Vector3(0, 0.8, 0)) {
    const spawnList = [];
    for (let i = 0; i < config.scouts; i++) spawnList.push('scout');
    for (let i = 0; i < config.strikers; i++) spawnList.push('striker');
    if (config.hasBoss) spawnList.push('boss');

    spawnList.forEach((type, idx) => {
      const angle = (idx / spawnList.length) * Math.PI * 2;
      const radius = type === 'boss' ? 2.6 : 1.7 + Math.random() * 1.4;
      const pos = new THREE.Vector3(
        centerOffset.x + Math.cos(angle) * radius,
        centerOffset.y + (Math.random() * 0.7 - 0.1),
        centerOffset.z + Math.sin(angle) * radius
      );

      const drone =
        type === 'boss'
          ? new BossDrone({ position: pos, wave: config.wave })
          : new Drone({ type, position: pos, wave: config.wave });

      this.arenaGroup.add(drone.mesh);
      this.drones.push(drone);
    });
  }

  getActiveMeshes() {
    return this.drones.filter((d) => d.alive).map((d) => d.mesh);
  }

  findById(id) {
    return this.drones.find((d) => d.id === id && d.alive) || null;
  }

  removeDead() {
    for (let i = this.drones.length - 1; i >= 0; i--) {
      if (!this.drones[i].alive) {
        this.arenaGroup.remove(this.drones[i].mesh);
        this.drones[i].dispose();
        this.drones.splice(i, 1);
      }
    }
  }

  update(dt, targetWorldPos, onEnemyAttack) {
    // Convert targetWorldPos into arenaGroup local space
    const localTarget = targetWorldPos.clone();
    this.arenaGroup.worldToLocal(localTarget);

    for (const drone of this.drones) {
      if (drone.alive) {
        drone.update(dt, localTarget, onEnemyAttack);
      }
    }
  }

  getAliveCount() {
    return this.drones.filter((d) => d.alive).length;
  }

  clearAll() {
    for (const d of this.drones) {
      this.arenaGroup.remove(d.mesh);
      d.dispose();
    }
    this.drones = [];
  }
}
