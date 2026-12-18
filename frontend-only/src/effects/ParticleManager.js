import * as THREE from 'three';

export class ParticleManager {
  constructor(scene, lowQuality = false) {
    this.scene = scene;
    this.lowQuality = lowQuality;
    this.bursts = [];
    this.sharedGeo = new THREE.BoxGeometry(0.045, 0.045, 0.045);
  }

  spawnBurst(position, color = 0x00f0ff, count = 14) {
    const actualCount = this.lowQuality ? Math.max(5, Math.floor(count * 0.5)) : count;
    const group = new THREE.Group();
    group.position.copy(position);

    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 1,
    });

    const particles = [];
    for (let i = 0; i < actualCount; i++) {
      const mesh = new THREE.Mesh(this.sharedGeo, mat);
      const velocity = new THREE.Vector3(
        (Math.random() - 0.5) * 4.2,
        (Math.random() - 0.3) * 4.2,
        (Math.random() - 0.5) * 4.2
      );
      group.add(mesh);
      particles.push({ mesh, velocity });
    }

    this.scene.add(group);
    this.bursts.push({ group, mat, particles, age: 0, maxAge: 0.55 });
  }

  update(dt) {
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.age += dt;
      const t = b.age / b.maxAge;
      if (t >= 1) {
        this.scene.remove(b.group);
        b.mat.dispose();
        this.bursts.splice(i, 1);
        continue;
      }
      b.mat.opacity = 1 - t;
      for (const p of b.particles) {
        p.mesh.position.addScaledVector(p.velocity, dt);
        p.velocity.y -= 3.5 * dt;
        p.mesh.rotation.x += 5 * dt;
        p.mesh.rotation.y += 5 * dt;
      }
    }
  }

  dispose() {
    for (const b of this.bursts) {
      this.scene.remove(b.group);
      b.mat.dispose();
    }
    this.bursts = [];
    this.sharedGeo.dispose();
  }
}
