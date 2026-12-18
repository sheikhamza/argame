import * as THREE from 'three';

export class HitEffects {
  constructor(scene) {
    this.scene = scene;
    this.tracers = [];
  }

  spawnTracer(startPos, endPos, color = 0x00f0ff) {
    const distance = startPos.distanceTo(endPos);
    const geo = new THREE.CylinderGeometry(0.008, 0.008, distance, 6);
    geo.rotateX(Math.PI / 2);

    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.95,
    });

    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(startPos).lerp(endPos, 0.5);
    mesh.lookAt(endPos);

    this.scene.add(mesh);
    this.tracers.push({ mesh, geo, mat, age: 0, maxAge: 0.11 });
  }

  update(dt) {
    for (let i = this.tracers.length - 1; i >= 0; i--) {
      const tr = this.tracers[i];
      tr.age += dt;
      const t = tr.age / tr.maxAge;
      if (t >= 1) {
        this.scene.remove(tr.mesh);
        tr.geo.dispose();
        tr.mat.dispose();
        this.tracers.splice(i, 1);
      } else {
        tr.mat.opacity = 1 - t;
      }
    }
  }

  dispose() {
    for (const tr of this.tracers) {
      this.scene.remove(tr.mesh);
      tr.geo.dispose();
      tr.mat.dispose();
    }
    this.tracers = [];
  }
}
