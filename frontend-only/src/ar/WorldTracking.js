import * as THREE from 'three';

/**
 * Maintains the world-space anchor group for placed AR targets/arena.
 */
export class WorldTracking {
  constructor(scene) {
    this.scene = scene;
    this.arenaGroup = new THREE.Group();
    this.arenaGroup.name = 'ARWorldArena';
    this.isPlaced = false;
    this.scene.add(this.arenaGroup);
  }

  placeAtMatrix(matrix) {
    const position = new THREE.Vector3();
    const quaternion = new THREE.Quaternion();
    const scale = new THREE.Vector3();
    matrix.decompose(position, quaternion, scale);

    this.arenaGroup.position.copy(position);
    this.arenaGroup.quaternion.identity();
    this.isPlaced = true;
    return position.clone();
  }

  placeDefaultInFront(camera, distance = 3.2) {
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    forward.y = 0;
    if (forward.lengthSq() < 0.001) forward.set(0, 0, -1);
    forward.normalize();

    const targetPos = camera.position.clone().addScaledVector(forward, distance);
    targetPos.y = Math.max(-0.8, camera.position.y - 0.6);
    this.arenaGroup.position.copy(targetPos);
    this.arenaGroup.quaternion.identity();
    this.isPlaced = true;
    return targetPos;
  }

  reset() {
    this.isPlaced = false;
    this.arenaGroup.position.set(0, 0, 0);
  }
}
