import * as THREE from 'three';
import { Drone } from '../entities/Drone';
import { BossDrone } from '../entities/BossDrone';

export class EnemySystem {
  constructor(arenaGroup) {
    this.arenaGroup = arenaGroup;
    this.drones = [];
    this.spawnQueue = [];
    this.currentWave = 1;
  }

  spawnWave(config) {
    this.spawnQueue = [];
    this.currentWave = config.wave;
    for (let i = 0; i < config.scouts; i++) this.spawnQueue.push('scout');
    for (let i = 0; i < config.strikers; i++) this.spawnQueue.push('striker');
    if (config.hasBoss) this.spawnQueue.push('boss');

    this._spawnNextFromQueue();
  }

  _spawnNextFromQueue() {
    if (this.spawnQueue.length === 0) return;
    const type = this.spawnQueue.shift();
    const pos = new THREE.Vector3(
      (Math.random() - 0.5) * 1.6,
      0.05 + Math.random() * 0.2,
      -0.4 + (Math.random() - 0.5) * 0.6
    );

    const drone =
      type === 'boss'
        ? new BossDrone({ position: pos, wave: this.currentWave })
        : new Drone({ type, position: pos, wave: this.currentWave });

    this.arenaGroup.add(drone.mesh);
    this.drones.push(drone);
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
    if (this.drones.length === 0 && this.spawnQueue.length > 0) {
      this._spawnNextFromQueue();
    }
  }

  update(dt, targetWorldPos, onEnemyAttack, cameraForward = null) {
    // Convert targetWorldPos into arenaGroup local space
    const localTarget = targetWorldPos.clone();
    this.arenaGroup.worldToLocal(localTarget);

    const droneWorldPos = new THREE.Vector3();
    for (const drone of this.drones) {
      if (drone.alive) {
        let isInFront = true;
        if (cameraForward) {
          drone.mesh.getWorldPosition(droneWorldPos);
          const toDrone = droneWorldPos.sub(targetWorldPos).normalize();
          isInFront = cameraForward.dot(toDrone) > 0.45;
        }
        drone.update(dt, localTarget, onEnemyAttack, isInFront);
      }
    }
  }

  getAliveCount() {
    return this.drones.filter((d) => d.alive).length + this.spawnQueue.length;
  }

  clearAll() {
    this.spawnQueue = [];
    for (const d of this.drones) {
      this.arenaGroup.remove(d.mesh);
      d.dispose();
    }
    this.drones = [];
  }
}
