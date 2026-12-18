import * as THREE from 'three';

/**
 * 3D Opponent Player Avatar for 1v1 Multiplayer (PUBG-style).
 */
export class PlayerAvatar {
  constructor(position = new THREE.Vector3(0, 0.2, -3.2)) {
    this.mesh = this._buildAvatar();
    this.mesh.position.copy(position);
    this.phase = 0;
    this.hitFlashTimer = 0;

    this.mesh.traverse((child) => {
      child.userData.isOpponent = true;
    });
  }

  _buildAvatar() {
    const group = new THREE.Group();

    this.armorMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.65,
      roughness: 0.35,
    });
    const visorMat = new THREE.MeshBasicMaterial({ color: 0xff2a4b });

    // Torso
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.72, 0.28), this.armorMat);
    torso.position.y = 0.25;
    group.add(torso);

    // Head + Visor
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.28), this.armorMat);
    head.position.y = 0.78;
    group.add(head);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.05), visorMat);
    visor.position.set(0, 0.79, 0.14);
    group.add(visor);

    // Legs
    const legGeo = new THREE.BoxGeometry(0.18, 0.55, 0.2);
    const leftLeg = new THREE.Mesh(legGeo, this.armorMat);
    leftLeg.position.set(-0.14, -0.38, 0);
    group.add(leftLeg);

    const rightLeg = new THREE.Mesh(legGeo, this.armorMat);
    rightLeg.position.set(0.14, -0.38, 0);
    group.add(rightLeg);

    return group;
  }

  triggerHitFlash() {
    this.hitFlashTimer = 0.12;
    this.armorMat.emissive?.setHex(0xff2a4b);
  }

  setRemoteTransform({ yaw = 0, pitch = 0 }) {
    // Map opponent's phone/camera yaw & pitch to their 3D avatar position & rotation
    this.mesh.position.x = Math.sin(-yaw) * 1.4;
    this.mesh.rotation.y = yaw;
    this.mesh.rotation.x = pitch * 0.3;
  }

  update(dt, lookTarget) {
    if (lookTarget) {
      this.mesh.lookAt(lookTarget.x, this.mesh.position.y, lookTarget.z);
    }
    if (this.hitFlashTimer > 0) {
      this.hitFlashTimer -= dt;
      if (this.hitFlashTimer <= 0) {
        this.armorMat.emissive?.setHex(0x000000);
      }
    }
  }

  dispose() {
    this.mesh.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) obj.material.dispose();
    });
  }
}
