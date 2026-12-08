import * as THREE from 'three';
import { lerp, clamp, easeInOutCubic } from './util.js';

// The cast: jointed, painted figures, like the puppets a model-maker would pose on a set.
// Each one walks between its marks, comes and goes through the kitchen door or the alley,
// and holds a pose that belongs to the scene.

const paints = new Map();
function paint(color, extra = {}) {
  const key = color + JSON.stringify(extra);
  if (!paints.has(key)) paints.set(key, new THREE.MeshPhysicalMaterial({ color, roughness: 0.5, clearcoat: 0.45, clearcoatRoughness: 0.35, ...extra }));
  return paints.get(key);
}
const cloth = (c) => paint(c, { roughness: 0.82, clearcoat: 0.08 });
const skinMat = (c) => paint(c, { roughness: 0.55, clearcoat: 0.3 });

const CAST = {
  troy: { name: 'Troy', h: 1.92, bulk: 1.22, skin: '#6b452c', shirt: '#3b5a7d', sleeves: 'short', legs: '#2b3140', shoes: '#1c1714', hair: '#17110e', hat: 'cap', hatColor: '#22344b', belt: '#3a2a1c', braces: '#2b3140', from: 'house' },
  rose: { name: 'Rose', h: 1.66, bulk: 0.98, skin: '#7b5234', shirt: '#b9616a', sleeves: 'short', skirt: '#b9616a', apron: '#efe3cf', legs: '#7b5234', shoes: '#3a2620', hair: '#17110e', hat: 'bun', from: 'house' },
  cory: { name: 'Cory', h: 1.82, bulk: 1.02, skin: '#6f482e', shirt: '#7a2231', sleeves: 'long', sleeveColor: '#e2b44a', legs: '#33415c', shoes: '#e8e2d2', hair: '#17110e', letter: '#e2b44a', from: 'house' },
  gabriel: { name: 'Gabriel', h: 1.8, bulk: 1.04, skin: '#5d3b25', shirt: '#6c6b3c', sleeves: 'long', legs: '#8a7a55', shoes: '#2a1f18', hair: '#17110e', strap: '#3a2a1c', from: 'alley' },
  lyons: { name: 'Lyons', h: 1.8, bulk: 0.94, skin: '#845a3a', shirt: '#5a3a5e', sleeves: 'long', legs: '#3a2a40', shoes: '#1c1714', hair: '#17110e', hat: 'brim', hatColor: '#2a1c2c', from: 'alley' },
  bono: { name: 'Bono', h: 1.74, bulk: 1.12, skin: '#5d3b25', shirt: '#70594a', sleeves: 'long', legs: '#3b3530', shoes: '#1c1714', hair: '#17110e', hat: 'cap', hatColor: '#3b3029', from: 'alley' },
  raynell: { name: 'Raynell', h: 1.14, bulk: 0.9, skin: '#7b5234', shirt: '#e3b944', sleeves: 'short', skirt: '#e3b944', legs: '#7b5234', shoes: '#f1ece0', hair: '#17110e', hat: 'puffs', from: 'house' },
};

// Where people come from and how they reach the yard.
const HOUSE = [
  [2.0, 0.7, -6.3],
  [2.0, 0.7, -4.75],
];
const STEPS_TOP = [0.85, 0.7, -3.25];
const STEPS_BOTTOM = [0.75, 0, -1.7];
const ALLEY = [
  [8.6, 0, 7.4],
  [2.0, 0, 6.9],
  [2.0, 0, 5.1],
];
export const DOOR = new THREE.Vector3(2.0, 0.7, -5.0);

function limb(radiusTop, radiusBottom, length, material) {
  const geo = new THREE.CylinderGeometry(radiusTop, radiusBottom, length, 14, 1);
  geo.translate(0, -length / 2, 0);
  const g = new THREE.Group();
  const m = new THREE.Mesh(geo, material);
  m.castShadow = true;
  m.receiveShadow = true;
  g.add(m);
  // rounded joints
  const top = new THREE.Mesh(new THREE.SphereGeometry(radiusTop, 14, 10), material);
  top.castShadow = true;
  g.add(top);
  const bottom = new THREE.Mesh(new THREE.SphereGeometry(radiusBottom, 14, 10), material);
  bottom.position.y = -length;
  bottom.castShadow = true;
  g.add(bottom);
  return g;
}

function batMesh() {
  const profile = [
    [0.0, 0],
    [0.03, 0.0],
    [0.034, 0.02],
    [0.017, 0.06],
    [0.016, 0.3],
    [0.034, 0.6],
    [0.042, 0.8],
    [0.038, 0.86],
    [0.0, 0.88],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const m = new THREE.Mesh(new THREE.LatheGeometry(profile, 14), paint('#c79a5b', { roughness: 0.4 }));
  m.castShadow = true;
  return m;
}

function trumpetMesh() {
  const brass = paint('#e0a93c', { metalness: 0.9, roughness: 0.26, clearcoat: 0 });
  const g = new THREE.Group();
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.4, 8), brass);
  tube.rotation.x = Math.PI / 2;
  tube.position.z = 0.2;
  g.add(tube);
  const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.016, 0.14, 16, 1, true), paint('#e0a93c', { metalness: 0.9, roughness: 0.26, clearcoat: 0, side: THREE.DoubleSide }));
  bell.rotation.x = Math.PI / 2;
  bell.position.z = 0.46;
  g.add(bell);
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 16), brass);
  loop.scale.set(1.7, 1, 1);
  loop.rotation.y = Math.PI / 2;
  loop.position.set(0, -0.04, 0.2);
  g.add(loop);
  [0.16, 0.2, 0.24].forEach((z) => {
    const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.07, 6), brass);
    valve.position.set(0, 0.03, z);
    g.add(valve);
  });
  g.traverse((o) => (o.castShadow = true));
  return g;
}

function build(key, def) {
  const H = def.h;
  const B = def.bulk;
  const thigh = 0.245 * H;
  const shin = 0.225 * H;
  const leg = thigh + shin + 0.03 * H;
  const torsoLen = 0.29 * H;
  const neck = 0.025 * H;
  const headR = 0.086 * H;
  const upper = 0.165 * H;
  const fore = 0.15 * H;
  const shoulder = 0.118 * H * B;
  const hipW = 0.058 * H * B;
  const skin = skinMat(def.skin);
  const shirt = cloth(def.shirt);
  const sleeve = cloth(def.sleeveColor || def.shirt);
  const legMat = def.skirt ? skin : cloth(def.legs);

  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const hips = new THREE.Group();
  hips.position.y = leg;
  body.add(hips);

  // ---- legs ----
  const makeLeg = (side) => {
    const hip = new THREE.Group();
    hip.position.set(side * hipW, 0, 0);
    hip.add(limb(0.052 * H * B, 0.043 * H * B, thigh, legMat));
    const knee = new THREE.Group();
    knee.position.y = -thigh;
    knee.add(limb(0.042 * H * B, 0.033 * H * B, shin, legMat));
    const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.034 * H, 0.075 * H, 4, 10), paint(def.shoes, { roughness: 0.45 }));
    foot.rotation.x = Math.PI / 2;
    foot.scale.y = 1;
    foot.position.set(0, -shin - 0.012 * H, 0.03 * H);
    foot.castShadow = true;
    knee.add(foot);
    hip.add(knee);
    hips.add(hip);
    return { hip, knee };
  };
  const legR = makeLeg(-1);
  const legL = makeLeg(1);

  // ---- torso ----
  const spine = new THREE.Group();
  hips.add(spine);
  const pts = [
    [0.001, -0.02 * H],
    [0.088 * H * B, -0.02 * H],
    [0.094 * H * B, 0.02 * H],
    [0.084 * H * B, 0.1 * H],
    [0.1 * H * B, 0.2 * H],
    [0.112 * H * B, 0.255 * H],
    [0.085 * H * B, torsoLen],
    [0.03 * H, torsoLen + 0.012 * H],
    [0.001, torsoLen + 0.012 * H],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const torso = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), shirt);
  torso.scale.z = 0.66;
  torso.castShadow = true;
  torso.receiveShadow = true;
  spine.add(torso);
  if (def.belt) {
    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.09 * H * B, 0.012 * H, 6, 28), paint(def.belt, { roughness: 0.5 }));
    belt.rotation.x = Math.PI / 2;
    belt.scale.y = 0.66;
    belt.position.y = 0.02 * H;
    spine.add(belt);
  }
  if (def.braces) {
    [-1, 1].forEach((s) => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.018 * H, 0.26 * H, 0.012 * H), cloth(def.braces));
      strap.position.set(s * 0.045 * H * B, 0.15 * H, 0.066 * H * B);
      strap.rotation.x = -0.1;
      spine.add(strap);
    });
  }
  if (def.letter) {
    const patch = new THREE.Mesh(new THREE.BoxGeometry(0.05 * H, 0.06 * H, 0.012 * H), cloth(def.letter));
    patch.position.set(0.045 * H, 0.2 * H, 0.068 * H);
    spine.add(patch);
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.086 * H, 0.014 * H, 6, 28), cloth(def.letter));
    cuff.rotation.x = Math.PI / 2;
    cuff.scale.y = 0.66;
    cuff.position.y = 0.0;
    spine.add(cuff);
  }
  if (def.strap) {
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.12 * H, 0.009 * H, 5, 28), paint(def.strap));
    strap.rotation.set(Math.PI / 2 - 0.2, 0.75, 0);
    strap.scale.y = 0.7;
    strap.position.y = 0.16 * H;
    spine.add(strap);
  }
  if (def.skirt) {
    const sk = [
      [0.086 * H * B, 0.03 * H],
      [0.1 * H * B, -0.03 * H],
      [0.135 * H * B, -0.17 * H],
      [0.165 * H * B, -0.3 * H],
      [0.16 * H * B, -0.305 * H],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const skirt = new THREE.Mesh(new THREE.LatheGeometry(sk, 28), cloth(def.skirt));
    skirt.material = skirt.material.clone();
    skirt.material.side = THREE.DoubleSide;
    skirt.scale.z = 0.8;
    skirt.castShadow = true;
    hips.add(skirt);
    if (def.apron) {
      const ap = new THREE.Mesh(new THREE.CylinderGeometry(0.1 * H, 0.158 * H, 0.27 * H, 16, 1, true, -0.75, 1.5), cloth(def.apron));
      ap.material = ap.material.clone();
      ap.material.side = THREE.DoubleSide;
      ap.scale.z = 0.82;
      ap.position.set(0, -0.15 * H, 0.006);
      hips.add(ap);
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.088 * H, 0.008 * H, 5, 24), cloth(def.apron));
      tie.rotation.x = Math.PI / 2;
      tie.scale.y = 0.68;
      tie.position.y = 0.025 * H;
      spine.add(tie);
    }
  }

  // ---- arms ----
  const makeArm = (side) => {
    const sh = new THREE.Group();
    sh.position.set(side * shoulder, torsoLen - 0.035 * H, 0);
    sh.add(limb(0.04 * H * B, 0.034 * H * B, upper, sleeve));
    const elbow = new THREE.Group();
    elbow.position.y = -upper;
    elbow.add(limb(0.033 * H * B, 0.027 * H * B, fore, def.sleeves === 'long' ? sleeve : skin));
    const hand = new THREE.Group();
    hand.position.y = -fore - 0.02 * H;
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.03 * H * Math.sqrt(B), 12, 10), skin);
    palm.scale.set(0.8, 1.15, 1);
    palm.castShadow = true;
    hand.add(palm);
    elbow.add(hand);
    sh.add(elbow);
    spine.add(sh);
    return { sh, elbow, hand };
  };
  const armR = makeArm(-1);
  const armL = makeArm(1);

  // ---- head ----
  const head = new THREE.Group();
  head.position.y = torsoLen + neck;
  const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.03 * H, 0.034 * H, 0.06 * H, 12), skin);
  neckMesh.position.y = -0.005 * H;
  head.add(neckMesh);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(headR, 28, 22), skin);
  skull.scale.set(0.94, 1.1, 1);
  skull.position.y = headR * 1.02;
  skull.castShadow = true;
  head.add(skull);
  const cy = headR * 1.02;
  const dark = new THREE.MeshBasicMaterial({ color: '#150e0b' });
  [-1, 1].forEach((s) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.075, 8, 6), dark);
    eye.position.set(s * headR * 0.33, cy + headR * 0.1, headR * 0.9);
    head.add(eye);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(headR * 0.3, headR * 0.05, headR * 0.05), paint(def.hair));
    brow.position.set(s * headR * 0.33, cy + headR * 0.29, headR * 0.9);
    brow.rotation.z = -s * 0.08;
    head.add(brow);
    const ear = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.17, 8, 6), skin);
    ear.scale.set(0.5, 1, 0.8);
    ear.position.set(s * headR * 0.93, cy + headR * 0.02, 0);
    head.add(ear);
  });
  const nose = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.13, 8, 6), skin);
  nose.scale.set(1, 0.9, 1);
  nose.position.set(0, cy - headR * 0.1, headR * 0.98);
  head.add(nose);
  // hair: a cap of darker lacquer over the crown and back
  const hair = new THREE.Mesh(new THREE.SphereGeometry(headR * 1.03, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), paint(def.hair, { roughness: 0.8, clearcoat: 0.1 }));
  hair.scale.set(0.95, 1.1, 1.02);
  hair.position.y = cy;
  hair.rotation.x = -0.32;
  head.add(hair);
  let top = cy + headR * 1.15;
  if (def.hat === 'cap') {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(headR * 0.98, headR * 1.04, headR * 0.42, 20), cloth(def.hatColor));
    cap.position.set(0, cy + headR * 0.86, -headR * 0.05);
    cap.rotation.x = -0.12;
    cap.castShadow = true;
    head.add(cap);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(headR * 0.78, headR * 0.78, 0.016, 18, 1, false, -Math.PI / 2, Math.PI), cloth(def.hatColor));
    brim.position.set(0, cy + headR * 0.66, headR * 0.5);
    brim.rotation.x = 0.1;
    head.add(brim);
    top += headR * 0.2;
  }
  if (def.hat === 'brim') {
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(headR * 1.55, headR * 1.55, 0.02, 24), cloth(def.hatColor));
    brim.position.y = cy + headR * 0.72;
    brim.castShadow = true;
    head.add(brim);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(headR * 0.82, headR * 0.95, headR * 0.7, 20), cloth(def.hatColor));
    crown.position.y = cy + headR * 1.05;
    crown.castShadow = true;
    head.add(crown);
    top += headR * 0.45;
  }
  if (def.hat === 'bun') {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.46, 12, 10), paint(def.hair, { roughness: 0.8, clearcoat: 0.1 }));
    bun.position.set(0, cy + headR * 0.5, -headR * 0.92);
    head.add(bun);
  }
  if (def.hat === 'puffs') {
    [-1, 1].forEach((s) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.5, 10, 8), paint(def.hair, { roughness: 0.9, clearcoat: 0 }));
      puff.position.set(s * headR * 0.95, cy + headR * 0.75, -headR * 0.1);
      head.add(puff);
    });
  }
  spine.add(head);

  // ---- props ----
  const props = {};
  if (key === 'troy' || key === 'cory') {
    const bat = batMesh();
    bat.position.set(0, 0, 0.02);
    bat.rotation.x = Math.PI - 0.6;
    bat.visible = false;
    armR.hand.add(bat);
    props.bat = bat;
  }
  if (key === 'gabriel') {
    const horn = trumpetMesh();
    horn.rotation.x = -2.47;
    armR.hand.add(horn);
    props.trumpet = horn;
  }

  root.userData = {
    def,
    dims: { thigh, shin, leg, torsoLen, headR, top: leg + torsoLen + neck + top + 0.3 },
    joints: { body, hips, spine, head, armR, armL, legR, legL },
    props,
    pos: new THREE.Vector3(),
    facing: 0,
    phase: 0,
    speed: 0,
    walk: 0,
    presence: 0,
    seed: Math.random() * 10,
    started: false,
  };
  return root;
}

// ---------------------------------------------------------------------------
// Poses. Angles are in radians: `s` shoulder forward, `o` shoulder outward,
// `e` elbow bend, `h` hip forward, `k` knee bend.
// ---------------------------------------------------------------------------
const REST = { R: { s: 0.06, o: 0.1, e: 0.2 }, L: { s: 0.02, o: 0.1, e: 0.18 }, legR: { h: 0, k: 0 }, legL: { h: 0, k: 0 }, lean: 0, nod: 0, turn: 0, drop: 0, bat: 0 };
const POSES = {
  stand: () => REST,
  hips: () => ({ ...REST, R: { s: -0.2, o: 0.62, e: 1.55 }, L: { s: -0.2, o: 0.62, e: 1.55 } }),
  crossed: () => ({ ...REST, R: { s: 0.5, o: -0.3, e: 1.85 }, L: { s: 0.42, o: -0.3, e: 1.95 }, lean: -0.03 }),
  plead: (t) => ({ ...REST, R: { s: 0.7 + Math.sin(t * 2.2) * 0.08, o: 0.4, e: 0.75 }, L: { s: 0.62 + Math.sin(t * 2.2 + 1) * 0.08, o: 0.4, e: 0.8 }, lean: 0.08, nod: -0.05 }),
  point: (t) => ({ ...REST, R: { s: 1.3 + Math.sin(t * 5) * 0.05, o: 0.05, e: 0.12 }, L: { s: -0.15, o: 0.55, e: 1.5 }, lean: 0.08 }),
  // driving a nail
  work: (t) => {
    const swing = Math.max(0, Math.sin(t * 6.2));
    return { ...REST, R: { s: 1.15 + swing * 0.55, o: 0.15, e: 1.3 - swing * 0.75 }, L: { s: 1.05, o: 0.05, e: 0.5 }, lean: 0.14, nod: 0.12 };
  },
  // steadying a board
  hold: () => ({ ...REST, R: { s: 0.95, o: 0.1, e: 0.45 }, L: { s: 0.95, o: 0.1, e: 0.45 }, lean: 0.06 }),
  sit: (t) => ({ ...REST, R: { s: 0.75, o: 0.12, e: 0.75 }, L: { s: 0.7, o: 0.12, e: 0.8 + Math.sin(t * 0.8) * 0.04 }, legR: { h: 1.42, k: 1.42 }, legL: { h: 1.35, k: 1.3 }, lean: 0.24, nod: 0.05, drop: 1 }),
  // the bat, raised
  batUp: (t) => ({ ...REST, R: { s: 2.15 + Math.sin(t * 3) * 0.04, o: 0.3, e: 1.5 }, L: { s: 1.9, o: -0.35, e: 1.75 }, legR: { h: -0.18, k: 0.1 }, legL: { h: 0.22, k: 0.2 }, lean: 0.06, bat: 1 }),
  // squared up at the plate
  stance: (t) => ({ ...REST, R: { s: 1.55, o: 0.55, e: 1.9 + Math.sin(t * 1.6) * 0.06 }, L: { s: 1.35, o: -0.2, e: 2.0 }, legR: { h: 0.12, k: 0.25 }, legL: { h: 0.12, k: 0.25 }, lean: 0.16, turn: 0.5, bat: 1 }),
  trumpet: (t) => ({ ...REST, R: { s: 1.75, o: 0.1, e: 2.05 }, L: { s: 0.25, o: 0.25, e: 0.5 }, nod: -0.28 + Math.sin(t * 0.9) * 0.03, lean: -0.06 }),
  grieve: () => ({ ...REST, R: { s: 0.1, o: 0.06, e: 0.25 }, L: { s: 0.1, o: 0.06, e: 0.25 }, nod: 0.38, lean: 0.08 }),
  // hanging the wash
  hang: (t) => ({ ...REST, R: { s: 2.3 + Math.sin(t * 1.3) * 0.2, o: 0.2, e: 0.5 }, L: { s: 2.1 + Math.sin(t * 1.3 + 2) * 0.2, o: 0.2, e: 0.6 }, nod: -0.2 }),
  dance: (t) => ({ ...REST, R: { s: 2.5 + Math.sin(t * 2.1) * 0.5, o: 0.5 + Math.sin(t * 1.3) * 0.3, e: 0.6 }, L: { s: 2.3 + Math.sin(t * 2.1 + 2) * 0.6, o: 0.5 + Math.cos(t * 1.3) * 0.3, e: 0.7 }, legR: { h: Math.max(0, Math.sin(t * 4.2)) * 0.7, k: Math.max(0, Math.sin(t * 4.2)) * 0.9 }, legL: { h: Math.max(0, -Math.sin(t * 4.2)) * 0.7, k: Math.max(0, -Math.sin(t * 4.2)) * 0.9 }, nod: -0.3, lean: Math.sin(t * 2.1) * 0.12 }),
};
const armMix = (a, b, t) => ({ s: lerp(a.s, b.s, t), o: lerp(a.o, b.o, t), e: lerp(a.e, b.e, t) });
const legMix = (a, b, t) => ({ h: lerp(a.h, b.h, t), k: lerp(a.k, b.k, t) });
function poseMix(a, b, t) {
  if (t <= 0) return a;
  if (t >= 1) return b;
  return { R: armMix(a.R, b.R, t), L: armMix(a.L, b.L, t), legR: legMix(a.legR, b.legR, t), legL: legMix(a.legL, b.legL, t), lean: lerp(a.lean, b.lean, t), nod: lerp(a.nod, b.nod, t), turn: lerp(a.turn, b.turn, t), drop: lerp(a.drop, b.drop, t), bat: lerp(a.bat, b.bat, t) };
}

const angleDelta = (a, b) => {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
};

// A walk from off stage to a mark: through the door and down the steps, or in from the alley.
function route(def, mark) {
  const to = [mark[0], mark[3] || 0, mark[1]];
  if (def.from === 'alley') return [...ALLEY, to];
  const pts = [...HOUSE];
  if (to[1] > 0.5) return [...pts, to];
  pts.push(STEPS_TOP);
  if (to[1] > 0.1) return [...pts, to];
  pts.push(STEPS_BOTTOM);
  if (to[2] > 5.6) pts.push([2.0, 0, 5.1], [2.0, 0, 6.7]);
  return [...pts, to];
}
function along(pts, t, out) {
  let total = 0;
  const lens = [];
  for (let i = 1; i < pts.length; i++) {
    const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
    lens.push(l);
    total += l;
  }
  let d = clamp(t) * total;
  for (let i = 0; i < lens.length; i++) {
    if (d <= lens[i] || i === lens.length - 1) {
      const k = lens[i] > 0 ? clamp(d / lens[i]) : 0;
      return out.set(lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k), lerp(pts[i][2], pts[i + 1][2], k));
    }
    d -= lens[i];
  }
  return out;
}

export function buildFigures() {
  const group = new THREE.Group();
  const figures = {};
  Object.entries(CAST).forEach(([key, def]) => {
    const g = build(key, def);
    g.visible = false;
    group.add(g);
    figures[key] = g;
  });

  const tmp = new THREE.Vector3();
  const target = new THREE.Vector3();
  let speaker = null;
  let anyBat = 0;
  let doorOpen = 0;

  function update(castA, castB, t, time, dt, dance, calm) {
    anyBat = 0;
    doorOpen = 0;
    for (const key in figures) {
      const g = figures[key];
      const u = g.userData;
      const a = castA[key];
      const b = castB[key];
      if (!a && !b) {
        g.visible = false;
        u.presence = 0;
        u.started = false;
        continue;
      }
      // ---- where ----
      if (a && b) target.set(lerp(a[0], b[0], t), lerp(a[3] || 0, b[3] || 0, t), lerp(a[1], b[1], t));
      else if (b) along(route(u.def, b), t, target);
      else along(route(u.def, a), 1 - t, target);
      u.presence = lerp(a ? 1 : 0, b ? 1 : 0, t);
      const offstage = (!a && t < 0.004) || (!b && t > 0.996);
      g.visible = !offstage;
      if (!u.started) {
        u.pos.copy(target);
        u.facing = (b || a)[2];
        u.started = true;
      }
      const dx = target.x - u.pos.x;
      const dz = target.z - u.pos.z;
      const dist = Math.hypot(dx, dz);
      u.pos.copy(target);
      const speed = dt > 0 ? dist / dt : 0;
      u.speed = lerp(u.speed, speed, 1 - Math.exp(-dt * 10));
      const moving = clamp((u.speed - 0.06) / 0.5);
      u.walk = lerp(u.walk, calm ? 0 : moving, 1 - Math.exp(-dt * 9));
      const stride = u.dims.leg * 0.82;
      u.phase += (dist / stride) * Math.PI;

      // ---- which way ----
      const settle = a && b ? angleDeltaLerp(a[2], b[2], t) : (b || a)[2];
      const want = dist > 0.0008 && u.speed > 0.12 ? Math.atan2(dx, dz) : settle;
      u.facing += angleDelta(u.facing, want) * (1 - Math.exp(-dt * (u.speed > 0.12 ? 9 : 5)));

      // ---- pose ----
      const pa = (POSES[(a && a[4]) || 'stand'] || POSES.stand)(time + u.seed, u);
      const pb = (POSES[(b && b[4]) || 'stand'] || POSES.stand)(time + u.seed, u);
      let P;
      if (a && b) P = poseMix(pa, pb, t);
      else if (b) P = poseMix(REST, pb, clamp((t - 0.85) / 0.15));
      else P = poseMix(pa, REST, clamp(t / 0.15));
      let hop = 0;
      let spin = 0;
      if (key === 'gabriel' && dance > 0 && !calm) {
        P = poseMix(P, POSES.dance(time), dance);
        hop = Math.abs(Math.sin(time * 4.2)) * 0.12 * dance;
        spin = (Math.sin(time * 0.9) * 1.2 + time * 0.25) * dance;
      }
      const w = u.walk;
      const ph = u.phase;
      const swing = Math.sin(ph);
      const walkLegR = { h: swing * 0.62, k: Math.max(0, -Math.cos(ph)) * 0.95 * 0.9 + 0.08 };
      const walkLegL = { h: -swing * 0.62, k: Math.max(0, Math.cos(ph)) * 0.95 * 0.9 + 0.08 };
      const lR = legMix(P.legR, walkLegR, w);
      const lL = legMix(P.legL, walkLegL, w);
      const carry = P.bat > 0.5 ? 0.25 : 1;
      const aR = armMix(P.R, { s: -swing * 0.5 + 0.05, o: 0.1, e: 0.35 }, w * carry);
      const aL = armMix(P.L, { s: swing * 0.5 + 0.05, o: 0.1, e: 0.35 }, w * carry);
      const breathe = calm ? 0 : Math.sin(time * 1.4 + u.seed) * 0.012;
      const talk = speaker === key && !calm ? 1 : 0;
      if (talk) {
        aR.s += 0.35 + Math.sin(time * 4.6) * 0.16;
        aR.e += 0.45 + Math.sin(time * 3.1) * 0.2;
        aR.o += 0.12;
      }

      const J = u.joints;
      const drop = P.drop * (1 - w) * (u.dims.thigh + u.dims.shin * 0.12);
      const bob = Math.abs(Math.sin(ph)) * 0.035 * w;
      g.position.set(u.pos.x, u.pos.y + hop, u.pos.z);
      g.rotation.y = u.facing + spin;
      J.body.position.y = -drop - bob + 0.02 * w;
      J.spine.rotation.x = P.lean + 0.07 * w + breathe;
      J.spine.rotation.y = P.turn * (1 - w) + Math.sin(ph) * 0.07 * w;
      J.hips.rotation.y = -Math.sin(ph) * 0.06 * w;
      J.head.rotation.x = P.nod + (talk ? Math.sin(time * 7.5) * 0.05 : 0) - breathe * 0.5;
      J.head.rotation.y = -P.turn * 0.8 * (1 - w) + (calm ? 0 : Math.sin(time * 0.31 + u.seed * 3) * 0.08 * (1 - w));
      J.legR.hip.rotation.x = -lR.h;
      J.legR.knee.rotation.x = lR.k;
      J.legL.hip.rotation.x = -lL.h;
      J.legL.knee.rotation.x = lL.k;
      J.armR.sh.rotation.set(-aR.s, 0, -aR.o);
      J.armR.elbow.rotation.x = -aR.e;
      J.armL.sh.rotation.set(-aL.s, 0, aL.o);
      J.armL.elbow.rotation.x = -aL.e;

      if (u.props.bat) {
        u.props.bat.visible = P.bat > 0.5;
        if (u.props.bat.visible) anyBat = 1;
      }
      if (g.visible) doorOpen = Math.max(doorOpen, clamp(1 - Math.hypot(u.pos.x - DOOR.x, u.pos.z - DOOR.z) / 1.5));
    }
  }

  function angleDeltaLerp(a, b, t) {
    return a + angleDelta(a, b) * t;
  }

  function headPosition(key, camera, out, minPresence = 0.8) {
    const g = figures[key];
    if (!g || !g.visible || g.userData.presence < minPresence) return false;
    const u = g.userData;
    tmp.set(g.position.x, g.position.y + u.dims.top + u.joints.body.position.y, g.position.z).project(camera);
    if (tmp.z > 1) return false;
    out.x = tmp.x;
    out.y = tmp.y;
    return true;
  }

  return {
    group,
    figures,
    update,
    labelPosition: headPosition,
    setSpeaker: (k) => (speaker = k),
    get batInHand() {
      return anyBat;
    },
    get doorOpen() {
      return doorOpen;
    },
    names: Object.fromEntries(Object.entries(CAST).map(([k, d]) => [k, d.name])),
  };
}
