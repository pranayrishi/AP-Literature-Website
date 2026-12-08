import * as THREE from 'three';
import { rng, toon, clamp, lerp, easeOutBack, easeOutBounce, easeOutCubic } from './util.js';

// The fence is one function of a single number, `build`, from 0 (bare yard) to 1 (gate hung).
// Scrolling forward raises posts, slides rails in and drops pickets; scrolling back undoes it.
export const GATE = { x0: 1.25, x1: 2.75, z: 5.4 };

export function buildFence() {
  const group = new THREE.Group();
  const rand = rng(53);
  const X = 7.6;
  const ZB = -5.2;
  const ZF = GATE.z;

  // Built in the order Troy would: from the house corner by the lumber, round to the far side.
  const runs = [
    { a: [X, ZB], b: [X, ZF], n: [1, 0] },
    { a: [X, ZF], b: [GATE.x1, ZF], n: [0, 1] },
    { a: [GATE.x0, ZF], b: [-X, ZF], n: [0, 1] },
    { a: [-X, ZF], b: [-X, ZB], n: [-1, 0] },
  ];
  let total = 0;
  runs.forEach((r) => {
    r.len = Math.hypot(r.b[0] - r.a[0], r.b[1] - r.a[1]);
    r.start = total;
    total += r.len;
  });
  total += GATE.x1 - GATE.x0;
  runs[2].start += GATE.x1 - GATE.x0;
  runs[3].start += GATE.x1 - GATE.x0;

  const posts = [];
  const rails = [];
  const pickets = [];
  const seen = new Set();
  const addPost = (x, z, at) => {
    const key = `${x.toFixed(2)},${z.toFixed(2)}`;
    if (seen.has(key)) return;
    seen.add(key);
    posts.push({ x, z, at });
  };

  runs.forEach((r) => {
    const spans = Math.max(1, Math.round(r.len / 1.9));
    const dx = (r.b[0] - r.a[0]) / r.len;
    const dz = (r.b[1] - r.a[1]) / r.len;
    const spanLen = r.len / spans;
    const angle = -Math.atan2(dz, dx);
    for (let s = 0; s < spans; s++) {
      const d0 = s * spanLen;
      const ax = r.a[0] + dx * d0;
      const az = r.a[1] + dz * d0;
      addPost(ax, az, (r.start + d0) / total);
      [0.48, 1.22].forEach((y) => rails.push({ x: ax, z: az, y, angle, len: spanLen, at: (r.start + d0) / total }));
      const usable = spanLen - 0.16;
      const count = Math.floor(usable / 0.262);
      const step = usable / count;
      for (let j = 0; j < count; j++) {
        const d = d0 + 0.08 + step * (j + 0.5);
        pickets.push({
          x: r.a[0] + dx * d + r.n[0] * 0.075,
          z: r.a[1] + dz * d + r.n[1] * 0.075,
          nx: r.n[0],
          nz: r.n[1],
          angle,
          at: (r.start + d) / total,
          h: 0.95 + rand() * 0.1,
          lean: (rand() - 0.5) * 0.045,
          spin: (rand() - 0.5) * 1.3,
          tone: 0.84 + rand() * 0.24,
          grey: rand() > 0.86,
        });
      }
    }
    addPost(r.b[0], r.b[1], (r.start + r.len) / total);
  });
  pickets.sort((a, b) => a.at - b.at);

  // ---- geometry ----
  const pine = toon('#ffffff');
  const postGeo = new THREE.BoxGeometry(0.15, 1.8, 0.15);
  postGeo.translate(0, 0.9, 0);
  const postMesh = new THREE.InstancedMesh(postGeo, toon('#c7a873'), posts.length);
  const railGeo = new THREE.BoxGeometry(1, 0.1, 0.05);
  railGeo.translate(0.5, 0, 0);
  const railMesh = new THREE.InstancedMesh(railGeo, toon('#cfb27e'), rails.length);

  const W = 0.2;
  const H = 1.5;
  const shape = new THREE.Shape();
  shape.moveTo(-W / 2, 0);
  shape.lineTo(W / 2, 0);
  shape.lineTo(W / 2, H - 0.13);
  shape.lineTo(0, H);
  shape.lineTo(-W / 2, H - 0.13);
  shape.closePath();
  const picketGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.032, bevelEnabled: false });
  picketGeo.translate(0, 0, -0.016);
  const picketMesh = new THREE.InstancedMesh(picketGeo, pine, pickets.length);
  const c = new THREE.Color();
  pickets.forEach((p, i) => {
    c.set(p.grey ? '#cfc3a8' : '#e6cb95').multiplyScalar(p.tone);
    picketMesh.setColorAt(i, c);
  });
  [postMesh, railMesh, picketMesh].forEach((m) => {
    m.castShadow = true;
    m.receiveShadow = true;
    m.frustumCulled = false;
    group.add(m);
  });

  // ---- gate ----
  const gate = new THREE.Group();
  gate.position.set(GATE.x0 + 0.09, 0, GATE.z);
  const gw = GATE.x1 - GATE.x0 - 0.18;
  const gatePine = toon('#ecd3a0');
  for (let i = 0; i < 5; i++) {
    const p = new THREE.Mesh(picketGeo, gatePine);
    p.position.set(0.14 + (i * (gw - 0.28)) / 4, 0.12, 0.075);
    p.scale.y = 0.97 + (i % 2) * 0.04;
    p.castShadow = true;
    gate.add(p);
  }
  [0.5, 1.22].forEach((y) => {
    const r = new THREE.Mesh(new THREE.BoxGeometry(gw, 0.1, 0.05), toon('#cfb27e'));
    r.position.set(gw / 2, y, 0.03);
    r.castShadow = true;
    gate.add(r);
  });
  const brace = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(gw, 0.72), 0.08, 0.04), toon('#cfb27e'));
  brace.position.set(gw / 2, 0.86, 0.035);
  brace.rotation.z = Math.atan2(0.72, gw);
  gate.add(brace);
  const latch = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.04), toon('#2b2b2e'));
  latch.position.set(gw - 0.05, 1.0, 0.11);
  gate.add(latch);
  group.add(gate);

  const count = pickets.length + 5;
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const p3 = new THREE.Vector3();
  const s3 = new THREE.Vector3();
  const HIDE = new THREE.Matrix4().makeScale(0, 0, 0);
  let last = -1;
  let hung = 0;

  function update(build, calm = false) {
    if (Math.abs(build - last) < 0.00005) return hung;
    last = build;

    posts.forEach((p, i) => {
      const t = clamp((build - 0.012 - p.at * 0.1) / 0.035);
      if (t <= 0) return postMesh.setMatrixAt(i, HIDE);
      const k = calm ? 1 : easeOutBack(t, 1.1);
      p3.set(p.x, lerp(-1.85, 0, k), p.z);
      q.identity();
      s3.set(1, 1, 1);
      postMesh.setMatrixAt(i, m4.compose(p3, q, s3));
    });
    postMesh.instanceMatrix.needsUpdate = true;

    rails.forEach((r, i) => {
      const t = clamp((build - 0.075 - r.at * 0.1) / 0.03);
      if (t <= 0) return railMesh.setMatrixAt(i, HIDE);
      p3.set(r.x, r.y, r.z);
      e.set(0, r.angle, 0);
      q.setFromEuler(e);
      s3.set(Math.max(0.001, r.len * (calm ? 1 : easeOutCubic(t))), 1, 1);
      railMesh.setMatrixAt(i, m4.compose(p3, q, s3));
    });
    railMesh.instanceMatrix.needsUpdate = true;

    hung = 0;
    pickets.forEach((p, i) => {
      const t = clamp((build - 0.17 - p.at * 0.775) / 0.028);
      if (t <= 0) return picketMesh.setMatrixAt(i, HIDE);
      if (t > 0.36) hung++;
      const drop = calm ? 0 : 1 - easeOutBounce(t);
      const settle = calm ? 0 : 1 - easeOutCubic(t);
      p3.set(p.x + p.nx * settle * 0.55, 0.1 + drop * 2.7, p.z + p.nz * settle * 0.55);
      e.set(0, p.angle + settle * p.spin, p.lean + settle * p.spin * 0.6);
      q.setFromEuler(e);
      const grow = calm ? 1 : lerp(0.55, 1, clamp(t * 5));
      s3.set(grow, grow * p.h, 1);
      picketMesh.setMatrixAt(i, m4.compose(p3, q, s3));
    });
    picketMesh.instanceMatrix.needsUpdate = true;

    const gt = clamp((build - 0.955) / 0.04);
    gate.visible = gt > 0;
    gate.position.y = calm ? 0 : (1 - easeOutBounce(gt)) * 2.4;
    if (gt > 0.36) hung += 5;
    return hung;
  }

  function swing(open) {
    gate.rotation.y = -open * 1.95;
  }

  update(0);
  return { group, update, swing, count, gate };
}
