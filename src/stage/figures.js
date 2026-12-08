import * as THREE from 'three';
import { lerp, clamp, easeInOutCubic } from './util.js';

// Lacquered paint over turned wood, like a toy that has been handled for years.
const paints = new Map();
function paint(color, extra = {}) {
  const key = color + JSON.stringify(extra);
  if (!paints.has(key)) paints.set(key, new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.28, ...extra }));
  return paints.get(key);
}

// The cast, as painted wooden pegs a director would push around a set model.
const CAST = {
  troy: { name: 'Troy', h: 2.05, r: 0.47, body: '#2f4a6b', head: '#6b452c' },
  rose: { name: 'Rose', h: 1.7, r: 0.43, body: '#b9616a', head: '#7b5234', flare: 1.18 },
  cory: { name: 'Cory', h: 1.84, r: 0.4, body: '#7a2231', head: '#6f482e' },
  gabriel: { name: 'Gabriel', h: 1.8, r: 0.42, body: '#6c6b3c', head: '#5d3b25' },
  lyons: { name: 'Lyons', h: 1.82, r: 0.38, body: '#5a3a5e', head: '#845a3a' },
  bono: { name: 'Bono', h: 1.76, r: 0.45, body: '#70594a', head: '#5d3b25' },
  raynell: { name: 'Raynell', h: 1.05, r: 0.27, body: '#e3b944', head: '#7b5234' },
};

function peg(def) {
  const { h, r, flare = 1 } = def;
  const g = new THREE.Group();
  const pts = [
    [0, 0],
    [r * flare, 0],
    [r * flare * 1.02, h * 0.04],
    [r * 0.9, h * 0.34],
    [r * 0.66, h * 0.6],
    [r * 0.56, h * 0.69],
    [r * 0.3, h * 0.735],
    [0, h * 0.74],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const profile = [pts[0], pts[1], ...new THREE.SplineCurve(pts.slice(1)).getPoints(36)];
  const body = new THREE.Mesh(new THREE.LatheGeometry(profile, 40), paint(def.body));
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);
  const hr = r * 0.6;
  const head = new THREE.Mesh(new THREE.SphereGeometry(hr, 32, 24), paint(def.head, { roughness: 0.5, clearcoat: 0.35 }));
  head.position.y = h * 0.74 + hr * 0.78;
  head.castShadow = true;
  g.add(head);
  // Two dots are enough to say which way a peg is looking.
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#1c1310' });
  [-1, 1].forEach((sx) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(hr * 0.085, 8, 6), eyeMat);
    eye.position.set(sx * hr * 0.34, head.position.y + hr * 0.06, hr * 0.93);
    g.add(eye);
  });
  g.userData.top = head.position.y + hr + 0.28;
  g.userData.head = head;
  return g;
}

function accessorize(key, g, def) {
  const { h, r } = def;
  const head = g.userData.head;
  const hr = r * 0.6;
  const add = (mesh) => {
    mesh.castShadow = true;
    g.add(mesh);
    return mesh;
  };
  if (key === 'troy' || key === 'bono') {
    const cap = add(new THREE.Mesh(new THREE.CylinderGeometry(hr * 0.98, hr * 1.04, hr * 0.5, 16), paint(key === 'troy' ? '#22344b' : '#3b3029')));
    cap.position.set(0, head.position.y + hr * 0.62, 0);
    const brim = add(new THREE.Mesh(new THREE.BoxGeometry(hr * 1.5, 0.04, hr * 0.9), paint(key === 'troy' ? '#22344b' : '#3b3029')));
    brim.position.set(0, head.position.y + hr * 0.42, hr * 0.9);
  }
  if (key === 'cory') {
    const band = add(new THREE.Mesh(new THREE.TorusGeometry(r * 0.76, 0.05, 6, 24), paint('#e2b44a')));
    band.rotation.x = Math.PI / 2;
    band.position.y = h * 0.5;
    const band2 = add(new THREE.Mesh(new THREE.TorusGeometry(r * 0.84, 0.035, 6, 24), paint('#e2b44a')));
    band2.rotation.x = Math.PI / 2;
    band2.position.y = h * 0.42;
  }
  if (key === 'rose') {
    const apron = add(new THREE.Mesh(new THREE.CylinderGeometry(r * 0.93, r * 1.2, h * 0.36, 20, 1, true, -0.9, 1.8), paint('#efe3cf', { side: THREE.DoubleSide })));
    apron.position.set(0, h * 0.2, 0.012);
    const tie = add(new THREE.Mesh(new THREE.TorusGeometry(r * 0.88, 0.028, 6, 24), paint('#efe3cf')));
    tie.rotation.x = Math.PI / 2;
    tie.position.y = h * 0.385;
    const bun = add(new THREE.Mesh(new THREE.SphereGeometry(hr * 0.48, 10, 8), paint('#231815')));
    bun.position.set(0, head.position.y + hr * 0.5, -hr * 0.82);
  }
  if (key === 'gabriel') {
    const brass = paint('#e0a93c', { metalness: 0.9, roughness: 0.28, clearcoat: 0 });
    const tube = add(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.6, 8), brass));
    tube.rotation.x = Math.PI / 2 - 0.25;
    tube.position.set(r * 0.2, h * 0.6, r * 0.75);
    const bell = add(new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.26, 12, 1, true), paint('#e0a93c', { side: THREE.DoubleSide, metalness: 0.9, roughness: 0.28, clearcoat: 0 })));
    bell.rotation.x = -Math.PI / 2 - 0.25;
    bell.position.set(r * 0.2, h * 0.6 + 0.1, r * 0.75 + 0.38);
    const strap = add(new THREE.Mesh(new THREE.TorusGeometry(r * 0.72, 0.022, 5, 24), paint('#3a2a1c')));
    strap.rotation.set(Math.PI / 2, 0.5, 0);
    strap.position.y = h * 0.55;
  }
  if (key === 'lyons') {
    const brim = add(new THREE.Mesh(new THREE.CylinderGeometry(hr * 1.5, hr * 1.5, 0.035, 20), paint('#2a1c2c')));
    brim.position.y = head.position.y + hr * 0.6;
    const crown = add(new THREE.Mesh(new THREE.CylinderGeometry(hr * 0.8, hr * 0.9, hr * 0.7, 16), paint('#2a1c2c')));
    crown.position.y = head.position.y + hr * 0.95;
    g.userData.top += 0.12;
  }
  if (key === 'raynell') {
    [-1, 1].forEach((s) => {
      const puff = add(new THREE.Mesh(new THREE.SphereGeometry(hr * 0.5, 8, 6), paint('#231815')));
      puff.position.set(s * hr * 0.85, head.position.y + hr * 0.55, -hr * 0.1);
    });
  }
}

const angleLerp = (a, b, t) => {
  let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
};

export function buildFigures() {
  const group = new THREE.Group();
  const figures = {};
  Object.entries(CAST).forEach(([key, def], i) => {
    const g = peg(def);
    accessorize(key, g, def);
    g.visible = false;
    g.userData.phase = i * 1.7;
    g.userData.name = def.name;
    group.add(g);
    figures[key] = g;
  });

  const tmp = new THREE.Vector3();

  // castA / castB: { troy: [x, z, facing, y?], ... }. Anyone missing waits under the stage.
  function update(castA, castB, t, time, dance, calm) {
    for (const key in figures) {
      const g = figures[key];
      const a = castA[key];
      const b = castB[key];
      if (!a && !b) {
        g.visible = false;
        g.userData.presence = 0;
        continue;
      }
      const from = a || b;
      const to = b || a;
      const presence = lerp(a ? 1 : 0, b ? 1 : 0, t);
      const rise = easeInOutCubic(clamp(presence));
      g.visible = presence > 0.02;
      g.userData.presence = presence;
      const x = lerp(from[0], to[0], t);
      const z = lerp(from[1], to[1], t);
      const y = lerp(from[3] || 0, to[3] || 0, t) - (1 - rise) * 2.7;
      g.position.set(x, y, z);
      let facing = angleLerp(from[2], to[2], t);
      const ph = g.userData.phase;
      g.rotation.set(0, facing, 0);
      if (!calm) {
        g.rotation.z = Math.sin(time * 0.9 + ph) * 0.018;
        g.rotation.x = Math.cos(time * 0.7 + ph) * 0.012;
      }
      if (key === 'gabriel' && dance > 0 && !calm) {
        // A slow, strange dance.
        const d = dance;
        g.position.y += Math.abs(Math.sin(time * 2.1)) * 0.22 * d;
        g.position.x += Math.sin(time * 1.05) * 0.5 * d;
        g.rotation.y = facing + Math.sin(time * 1.05) * 1.1 * d + time * 0.35 * d;
        g.rotation.z = Math.sin(time * 2.1) * 0.2 * d;
        g.rotation.x = Math.cos(time * 1.4) * 0.14 * d;
      }
    }
  }

  function labelPosition(key, camera, out) {
    const g = figures[key];
    if (!g || !g.visible || g.userData.presence < 0.8) return false;
    tmp.set(g.position.x, g.position.y + g.userData.top, g.position.z).project(camera);
    if (tmp.z > 1) return false;
    out.x = tmp.x;
    out.y = tmp.y;
    return true;
  }

  return { group, figures, update, labelPosition, names: Object.fromEntries(Object.entries(CAST).map(([k, d]) => [k, d.name])) };
}
