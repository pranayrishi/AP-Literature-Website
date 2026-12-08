import * as THREE from 'three';
import { rng, wood, board, clamp, lerp, easeOutBack, easeOutBounce, easeOutCubic } from './util.js';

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
  // Every picket, post and rail is cut from the same pine photograph; a per-instance
  // offset slides each one onto a different plank so no two boards match.
  const perPlank = (material) => {
    const m = material.clone();
    m.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec2 aPlank;')
        .replace(
          '#include <uv_vertex>',
          `#include <uv_vertex>
          #ifdef USE_MAP
            vMapUv += aPlank;
          #endif
          #ifdef USE_BUMPMAP
            vBumpMapUv += aPlank;
          #endif
          #ifdef USE_ROUGHNESSMAP
            vRoughnessMapUv += aPlank;
          #endif`
        );
    };
    return m;
  };
  const plankAttr = (count) => {
    const a = new Float32Array(count * 2);
    for (let i = 0; i < count; i++) {
      a[i * 2] = rand();
      a[i * 2 + 1] = Math.floor(rand() * 8) / 8;
    }
    return new THREE.InstancedBufferAttribute(a, 2);
  };

  const postGeo = board(0.15, 1.8, 0.15, null).geometry;
  postGeo.translate(0, 0.9, 0);
  postGeo.setAttribute('aPlank', plankAttr(posts.length));
  const postMesh = new THREE.InstancedMesh(postGeo, perPlank(wood('#e2c79a', 0.95)), posts.length);
  const railGeo = board(1, 0.1, 0.05, null).geometry;
  railGeo.translate(0.5, 0, 0);
  railGeo.setAttribute('aPlank', plankAttr(rails.length));
  const railMesh = new THREE.InstancedMesh(railGeo, perPlank(wood('#ead2a4', 0.95)), rails.length);

  const W = 0.2;
  const H = 1.5;
  const shape = new THREE.Shape();
  shape.moveTo(-W / 2, 0);
  shape.lineTo(W / 2, 0);
  shape.lineTo(W / 2, H - 0.13);
  shape.lineTo(0, H);
  shape.lineTo(-W / 2, H - 0.13);
  shape.closePath();
  const picketGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.026, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 1 });
  picketGeo.translate(0, 0, -0.013);
  {
    // Grain runs up the picket; its width spans one plank of the photograph.
    const pos = picketGeo.attributes.position;
    const uv = picketGeo.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getY(i) * 0.2, ((pos.getX(i) / W + 0.5) * 0.84 + 0.08) / 8);
  }
  const gateGeo = picketGeo.clone();
  picketGeo.setAttribute('aPlank', plankAttr(pickets.length));
  const picketMesh = new THREE.InstancedMesh(picketGeo, perPlank(wood('#ffffff', 0.92)), pickets.length);
  const c = new THREE.Color();
  pickets.forEach((p, i) => {
    c.set(p.grey ? '#d9d2c2' : '#fff0d0').multiplyScalar(p.tone);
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
  const gatePine = wood('#fff3da', 0.9);
  for (let i = 0; i < 5; i++) {
    const g = gateGeo.clone();
    const uv = g.attributes.uv;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) + i * 0.17, uv.getY(k) + ((i * 3) % 8) / 8);
    const p = new THREE.Mesh(g, gatePine);
    p.position.set(0.14 + (i * (gw - 0.28)) / 4, 0.12, 0.075);
    p.scale.y = 0.97 + (i % 2) * 0.04;
    p.castShadow = true;
    p.receiveShadow = true;
    gate.add(p);
  }
  [0.5, 1.22].forEach((y) => gate.add(board(gw, 0.1, 0.05, gatePine, gw / 2, y, 0.03)));
  const brace = board(Math.hypot(gw, 0.72), 0.08, 0.04, gatePine, gw / 2, 0.86, 0.035);
  brace.rotation.z = Math.atan2(0.72, gw);
  gate.add(brace);
  const iron = new THREE.MeshStandardMaterial({ color: '#2b2b2e', metalness: 0.8, roughness: 0.45 });
  const latch = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.04), iron);
  latch.position.set(gw - 0.05, 1.0, 0.11);
  gate.add(latch);
  [0.5, 1.22].forEach((y) => {
    const hinge = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.02), iron);
    hinge.position.set(0.06, y, 0.1);
    gate.add(hinge);
  });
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
