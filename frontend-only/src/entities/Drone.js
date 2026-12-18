import * as THREE from 'three';

let nextDroneId = 1;

export class Drone {
  constructor({ type = 'scout', position, wave = 1 }) {
    this.id = nextDroneId++;
    this.type = type;
    this.isBoss = false;

    const scaleWave = 1 + (wave - 1) * 0.12;
    this.maxHealth = type === 'striker' ? Math.round(60 * scaleWave) : Math.round(35 * scaleWave);
    this.health = this.maxHealth;
    this.speed = type === 'striker' ? 0.38 : 0.45;
    this.scoreValue = type === 'striker' ? 200 : 100;
    this.damage = type === 'striker' ? 5 : 3;
    this.attackCooldown = type === 'striker' ? 4.5 : 5.5;
    this.attackTimer = 3.0 + Math.random() * 2.0;

    this.hoverPhase = Math.random() * Math.PI * 2;
    this.orbitAngle = Math.random() * Math.PI * 2;
    this.orbitRadius = 1.8 + Math.random() * 2.2;
    this.baseY = position.y;
    this.hitFlashTimer = 0;
    this.alive = true;

    this.mesh = this._buildMesh();
    this.mesh.position.copy(position);
    this.mesh.traverse((child) => {
      child.userData.droneId = this.id;
    });
  }

  _buildMesh() {
    const group = new THREE.Group();

    const bodyColor = this.type === 'striker' ? 0x2a1829 : 0x162238;
    const accentColor = this.type === 'striker' ? 0xff2a4b : 0x00f0ff;

    const bodyGeo = new THREE.OctahedronGeometry(0.22, 0);
    this.bodyMat = new THREE.MeshStandardMaterial({
      color: bodyColor,
      metalness: 0.7,
      roughness: 0.3,
    });
    const body = new THREE.Mesh(bodyGeo, this.bodyMat);
    group.add(body);

    const coreGeo = new THREE.SphereGeometry(0.09, 10, 10);
    this.coreMat = new THREE.MeshBasicMaterial({ color: accentColor });
    const core = new THREE.Mesh(coreGeo, this.coreMat);
    core.position.z = 0.14;
    group.add(core);

    const ringGeo = new THREE.TorusGeometry(0.3, 0.022, 8, 24);
    this.ringMat = new THREE.MeshBasicMaterial({ color: accentColor });
    this.ring = new THREE.Mesh(ringGeo, this.ringMat);
    this.ring.rotation.x = Math.PI / 2;
    group.add(this.ring);

    return group;
  }

  takeDamage(amount) {
    if (!this.alive) return false;
    this.health -= amount;
    this.hitFlashTimer = 0.1;
    this.bodyMat.emissive?.setHex(0xffffff);
    if (this.health <= 0) {
      this.health = 0;
      this.alive = false;
      return true;
    }
    return false;
  }

  update(dt, targetPosition, onAttack, isInFront = true) {
    if (!this.alive) return;

    this.hoverPhase += dt * 3.2;
    this.orbitAngle += dt * this.speed * 0.45;
    this.ring.rotation.z += dt * 2.5;

    if (this.hitFlashTimer > 0) {
      this.hitFlashTimer -= dt;
      if (this.hitFlashTimer <= 0) {
        this.bodyMat.emissive?.setHex(0x000000);
      }
    }

    // Orbit slowly around targetPosition at mobile eye-height
    const desiredX = targetPosition.x + Math.cos(this.orbitAngle) * this.orbitRadius;
    const desiredZ = targetPosition.z + Math.sin(this.orbitAngle) * this.orbitRadius;
    const desiredY = this.baseY + Math.sin(this.hoverPhase) * 0.08;

    this.mesh.position.x += (desiredX - this.mesh.position.x) * Math.min(1, dt * 1.6);
    this.mesh.position.z += (desiredZ - this.mesh.position.z) * Math.min(1, dt * 1.6);
    this.mesh.position.y += (desiredY - this.mesh.position.y) * Math.min(1, dt * 3.0);

    this.mesh.lookAt(targetPosition);

    this.attackTimer -= dt;
    if (this.attackTimer <= 0) {
      this.attackTimer = this.attackCooldown;
      if (isInFront && typeof onAttack === 'function') {
        onAttack(this);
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
