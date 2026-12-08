import * as THREE from 'three';
import { rng, toon, box, canvasTexture } from './util.js';

// The Maxson yard as a set model: base, dirt, house, porch, tree, props.
// Units are roughly metres. +z is downstage (toward the alley), -z is the house.
export function buildYard() {
  const group = new THREE.Group();
  const rand = rng(1957);
  const animated = {};

  // ---- model base and ground ----
  const plinth = box(19.4, 0.55, 19, toon('#1b1310'), 0, -0.98, -0.5);
  plinth.castShadow = false;
  group.add(plinth);
  const lip = box(18.6, 0.12, 18.2, toon('#2a1d17'), 0, -0.66, -0.5);
  lip.castShadow = false;
  group.add(lip);

  const dirtTex = canvasTexture(512, 512, (g, w, h) => {
    g.fillStyle = '#8a6a50';
    g.fillRect(0, 0, w, h);
    const r = rng(7);
    for (let i = 0; i < 900; i++) {
      const x = r() * w;
      const y = r() * h;
      const s = 2 + r() * 14;
      g.fillStyle = r() > 0.5 ? 'rgba(60,40,28,0.10)' : 'rgba(190,160,120,0.09)';
      g.beginPath();
      g.ellipse(x, y, s, s * (0.4 + r() * 0.5), r() * 3, 0, Math.PI * 2);
      g.fill();
    }
  });
  dirtTex.wrapS = dirtTex.wrapT = THREE.RepeatWrapping;
  dirtTex.repeat.set(2, 2);
  const side = toon('#4a3528');
  const ground = new THREE.Mesh(new THREE.BoxGeometry(18, 0.6, 17.6), [
    side,
    side,
    toon('#ffffff', { map: dirtTex }),
    side,
    side,
    side,
  ]);
  ground.position.set(0, -0.3, -0.5);
  ground.receiveShadow = true;
  group.add(ground);

  // Worn path from the steps to where the gate will hang, and the alley beyond the fence line.
  const pathMat = new THREE.MeshToonMaterial({ color: '#a8876a', transparent: true, opacity: 0.55 });
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const p = new THREE.Mesh(new THREE.CircleGeometry(0.75 + rand() * 0.35, 14), pathMat);
    p.rotation.x = -Math.PI / 2;
    p.scale.y = 1.5;
    p.position.set(0.5 + t * 1.4 + (rand() - 0.5) * 0.3, 0.012 + i * 0.0004, -1.9 + t * 7.2);
    p.receiveShadow = true;
    group.add(p);
  }
  const alley = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 2.4),
    new THREE.MeshToonMaterial({ color: '#5d4a3f', transparent: true, opacity: 0.6 })
  );
  alley.rotation.x = -Math.PI / 2;
  alley.position.set(0, 0.011, 7.1);
  alley.receiveShadow = true;
  group.add(alley);

  // Grass that has given up everywhere except the edges.
  const tuftGeo = new THREE.ConeGeometry(0.045, 0.17, 4);
  tuftGeo.translate(0, 0.085, 0);
  const tufts = new THREE.InstancedMesh(tuftGeo, toon('#ffffff'), 300);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const s3 = new THREE.Vector3();
  const p3 = new THREE.Vector3();
  const tuftCol = new THREE.Color();
  for (let i = 0; i < 300; i++) {
    let x;
    let z;
    const zone = rand();
    if (zone < 0.35) {
      x = -8.4 + rand() * 1.4;
      z = -8.5 + rand() * 16;
    } else if (zone < 0.7) {
      x = 7 + rand() * 1.4;
      z = -8.5 + rand() * 16;
    } else if (zone < 0.85) {
      x = -6.9 + rand() * 2.2;
      z = -3.3 + rand() * 2.4;
    } else {
      x = -8 + rand() * 16;
      z = 5.6 + rand() * 0.8;
    }
    e.set((rand() - 0.5) * 0.5, rand() * 6, (rand() - 0.5) * 0.5);
    q.setFromEuler(e);
    const sc = 0.7 + rand() * 1.3;
    s3.set(sc, sc * (0.7 + rand() * 0.8), sc);
    p3.set(x, 0, z);
    m4.compose(p3, q, s3);
    tufts.setMatrixAt(i, m4);
    tuftCol.set(rand() > 0.5 ? '#6f8f55' : '#8c9a58').multiplyScalar(0.85 + rand() * 0.3);
    tufts.setColorAt(i, tuftCol);
  }
  tufts.receiveShadow = true;
  group.add(tufts);

  // ---- house ----
  const brick = canvasTexture(512, 512, (g, w, h) => {
    g.fillStyle = '#5a2c22';
    g.fillRect(0, 0, w, h);
    const r = rng(11);
    const bw = 64;
    const bh = 26;
    for (let row = 0; row * bh < h; row++) {
      for (let c = -1; c * bw < w; c++) {
        const x = c * bw + (row % 2 ? bw / 2 : 0);
        const tone = 0.82 + r() * 0.36;
        g.fillStyle = `rgb(${Math.round(126 * tone)},${Math.round(64 * tone)},${Math.round(52 * tone)})`;
        g.fillRect(x + 2, row * bh + 2, bw - 4, bh - 4);
      }
    }
  });
  brick.wrapS = brick.wrapT = THREE.RepeatWrapping;
  const wall = (rx, ry) => {
    const t = brick.clone();
    t.needsUpdate = true;
    t.repeat.set(rx, ry);
    return toon('#ffffff', { map: t });
  };
  const house = new THREE.Group();
  house.position.set(0.5, 0, -7.2);
  const body = new THREE.Mesh(new THREE.BoxGeometry(9.4, 6.4, 4.2), [
    wall(1.4, 2.2),
    wall(1.4, 2.2),
    toon('#2b2530'),
    toon('#2b2530'),
    wall(3, 2.2),
    wall(3, 2.2),
  ]);
  body.position.y = 3.2;
  body.castShadow = true;
  body.receiveShadow = true;
  house.add(body);
  house.add(box(9.9, 0.28, 4.7, toon('#2b2530'), 0, 6.5, 0));
  house.add(box(9.6, 0.22, 4.4, toon('#d7c6a3'), 0, 6.26, 0));
  house.add(box(0.9, 1.5, 0.9, wall(0.3, 0.5), -3.2, 7.3, -0.6));
  house.add(box(1.05, 0.14, 1.05, toon('#2b2530'), -3.2, 8.1, -0.6));

  const trim = toon('#d7c6a3');
  const glassMat = new THREE.MeshBasicMaterial({ color: '#ffc46b' });
  animated.glass = glassMat;
  const windowAt = (x, y, w = 1.25, h = 1.75) => {
    house.add(box(w + 0.26, h + 0.26, 0.12, trim, x, y, 2.12));
    const g = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glassMat);
    g.position.set(x, y, 2.19);
    house.add(g);
    house.add(box(0.07, h, 0.05, trim, x, y, 2.2));
    house.add(box(w, 0.07, 0.05, trim, x, y + 0.05, 2.2));
    house.add(box(w + 0.5, 0.1, 0.22, trim, x, y - h / 2 - 0.16, 2.16));
  };
  windowAt(-2.6, 4.75);
  windowAt(0.2, 4.75);
  windowAt(3, 4.75);
  windowAt(-2.5, 1.95, 1.4, 1.6);
  // Kitchen door: the only way anyone enters the play.
  house.add(box(1.4, 2.5, 0.12, trim, 1.5, 1.95, 2.12));
  house.add(box(1.14, 2.26, 0.1, toon('#2f4a3d'), 1.5, 1.92, 2.17));
  const doorGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.8), glassMat);
  doorGlass.position.set(1.5, 2.45, 2.23);
  house.add(doorGlass);
  group.add(house);

  // ---- porch (in need of paint) ----
  const porchWood = toon('#8d8474');
  const porchDark = toon('#6c6558');
  const porch = new THREE.Group();
  porch.position.set(0.5, 0, -4.1);
  porch.add(box(6.6, 0.16, 2.1, porchWood, 0, 0.62, 0));
  porch.add(box(6.4, 0.54, 1.9, porchDark, 0, 0.27, 0));
  for (let i = 0; i < 11; i++) {
    const line = box(0.02, 0.01, 2.08, porchDark, -3.0 + i * 0.6, 0.705, 0);
    line.castShadow = false;
    porch.add(line);
  }
  const roof = box(7, 0.14, 2.6, toon('#3a3340'), 0, 3.25, 0.1);
  roof.rotation.x = 0.1;
  porch.add(roof);
  [-3.1, -0.9, 3.1].forEach((x) => porch.add(box(0.14, 2.6, 0.14, porchWood, x, 1.98, 0.9)));
  // Railing with a missing baluster or two.
  porch.add(box(2.1, 0.08, 0.08, porchWood, -2.0, 1.45, 0.9));
  [-2.9, -2.6, -2.3, -1.7, -1.4, -1.1].forEach((x) => porch.add(box(0.05, 0.75, 0.05, porchWood, x, 1.06, 0.9)));
  porch.add(box(1.9, 0.08, 0.08, porchWood, 2.1, 1.45, 0.9));
  [1.3, 1.6, 2.2, 2.5, 2.8].forEach((x) => porch.add(box(0.05, 0.75, 0.05, porchWood, x, 1.06, 0.9)));
  // Steps.
  for (let i = 0; i < 3; i++) {
    porch.add(box(1.9, 0.2, 0.42, i % 2 ? porchDark : porchWood, 0.15, 0.5 - i * 0.2, 1.24 + i * 0.4));
  }
  group.add(porch);

  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffe2a8' }));
  bulb.position.set(0.65, 3.02, -3.4);
  group.add(bulb);
  const cord = box(0.015, 0.2, 0.015, toon('#1b1310'), 0.65, 3.18, -3.4);
  cord.castShadow = false;
  group.add(cord);
  animated.bulb = bulb;

  // ---- tree, rag ball, bat ----
  const bark = toon('#4b3526');
  const tree = new THREE.Group();
  tree.position.set(-5.9, 0, -2.2);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.42, 3.6, 7), bark);
  trunk.position.y = 1.8;
  trunk.rotation.z = 0.05;
  trunk.castShadow = true;
  tree.add(trunk);
  const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.15, 2.3, 6), bark);
  limb.position.set(0.85, 3.0, 0.45);
  limb.rotation.set(0.5, 0, -1.15);
  limb.castShadow = true;
  tree.add(limb);
  const limb2 = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.13, 1.7, 6), bark);
  limb2.position.set(-0.6, 3.5, -0.2);
  limb2.rotation.set(-0.2, 0, 0.9);
  limb2.castShadow = true;
  tree.add(limb2);
  const canopy = new THREE.Group();
  const leaves = [toon('#3f6b45'), toon('#4f7d49'), toon('#5c8a4c')];
  const blobs = [
    [0, 4.9, 0, 1.75],
    [1.3, 4.3, 0.5, 1.2],
    [-1.3, 4.5, -0.3, 1.25],
    [0.3, 5.7, -0.5, 1.15],
    [-0.4, 4.3, 1.0, 1.05],
    [0.9, 5.2, -0.9, 0.95],
    [-0.9, 5.5, 0.4, 0.9],
  ];
  blobs.forEach(([x, y, z, r], i) => {
    const geo = new THREE.IcosahedronGeometry(r, 1);
    geo.computeVertexNormals(); // faceted, like carved foam
    const b = new THREE.Mesh(geo, leaves[i % 3]);
    b.position.set(x, y, z);
    b.rotation.set(rand() * 3, rand() * 3, rand() * 3);
    b.castShadow = true;
    canopy.add(b);
  });
  tree.add(canopy);
  animated.canopy = canopy;

  // The rag ball hangs from the limb on a length of rope.
  const swing = new THREE.Group();
  swing.position.set(1.75, 3.42, 0.95);
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.9, 4), toon('#c9b48a'));
  rope.position.y = -0.95;
  swing.add(rope);
  const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.15, 1), toon('#e4d9c2'));
  ball.position.y = -1.98;
  ball.castShadow = true;
  swing.add(ball);
  tree.add(swing);
  animated.swing = swing;

  // The bat leans where he left it.
  const batProfile = [
    [0.0, 0],
    [0.045, 0.0],
    [0.05, 0.03],
    [0.022, 0.08],
    [0.02, 0.4],
    [0.045, 0.75],
    [0.055, 1.0],
    [0.05, 1.07],
    [0.0, 1.09],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const bat = new THREE.Mesh(new THREE.LatheGeometry(batProfile, 10), toon('#c79a5b'));
  bat.position.set(0.72, 0.02, 0.36);
  bat.rotation.set(-0.14, 0, 0.33);
  bat.castShadow = true;
  tree.add(bat);
  group.add(tree);

  // ---- sawhorses and lumber ----
  const pine = toon('#d9bd88');
  const pineDark = toon('#b89866');
  const sawhorse = (x, z, ry) => {
    const g = new THREE.Group();
    g.add(box(1.5, 0.1, 0.14, pineDark, 0, 0.82, 0));
    [
      [-0.6, 0.22],
      [-0.6, -0.22],
      [0.6, 0.22],
      [0.6, -0.22],
    ].forEach(([lx, lz]) => {
      const leg = box(0.07, 0.9, 0.07, pineDark, lx, 0.4, lz * 1.2);
      leg.rotation.x = lz > 0 ? -0.28 : 0.28;
      g.add(leg);
    });
    g.position.set(x, 0, z);
    g.rotation.y = ry;
    return g;
  };
  group.add(sawhorse(3.4, 2.5, 1.45));
  group.add(sawhorse(5.0, 2.7, 1.5));
  for (let i = 0; i < 3; i++) {
    const b = box(2.5, 0.04, 0.2, pine, 4.2, 0.9 + i * 0.001, 2.35 + i * 0.24);
    b.rotation.y = 0.08 + (rand() - 0.5) * 0.08;
    group.add(b);
  }
  const pile = new THREE.Group();
  pile.position.set(5.6, 0, 4.2);
  pile.rotation.y = -0.2;
  for (let l = 0; l < 4; l++) {
    for (let i = 0; i < 5 - (l > 2 ? 2 : 0); i++) {
      const b = box(2.3, 0.045, 0.2, rand() > 0.5 ? pine : pineDark, (rand() - 0.5) * 0.15, 0.03 + l * 0.05, -0.45 + i * 0.22 + (l > 2 ? 0.2 : 0));
      b.rotation.y = (rand() - 0.5) * 0.06;
      pile.add(b);
    }
  }
  group.add(pile);
  animated.pile = pile;

  // Two oil drums serve as garbage cans beside the house.
  [
    [5.75, -7.4, '#3f5d63'],
    [6.35, -6.8, '#6b3a2c'],
  ].forEach(([x, z, c]) => {
    const d = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.95, 12), toon(c));
    d.position.set(x, 0.475, z);
    d.castShadow = true;
    d.receiveShadow = true;
    group.add(d);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.325, 0.02, 5, 14), toon('#22262a'));
    rim.rotation.x = Math.PI / 2;
    rim.position.set(x, 0.95, z);
    group.add(rim);
  });

  // ---- chalk diamond (drawn during the Craft inning) ----
  const chalk = new THREE.Group();
  chalk.position.set(0.2, 0.02, 1.3);
  chalk.rotation.y = Math.PI / 4;
  const chalkMat = new THREE.MeshBasicMaterial({ color: '#f3eee4', transparent: true, opacity: 0.85 });
  const S = 3.3;
  const lines = [];
  const seg = (x, z, ry) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 0, z);
    pivot.rotation.y = ry;
    const l = new THREE.Mesh(new THREE.PlaneGeometry(S, 0.07), chalkMat);
    l.rotation.x = -Math.PI / 2;
    l.position.x = S / 2;
    pivot.add(l);
    pivot.scale.x = 0.0001;
    chalk.add(pivot);
    lines.push(pivot);
  };
  seg(-S / 2, S / 2, 0); // home to first
  seg(S / 2, S / 2, Math.PI / 2); // first to second
  seg(S / 2, -S / 2, Math.PI); // second to third
  seg(-S / 2, -S / 2, -Math.PI / 2); // third to home
  const bases = [];
  [
    [-S / 2, S / 2],
    [S / 2, S / 2],
    [S / 2, -S / 2],
    [-S / 2, -S / 2],
  ].forEach(([x, z]) => {
    const b = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), chalkMat);
    b.rotation.x = -Math.PI / 2;
    b.position.set(x, 0.002, z);
    b.scale.setScalar(0.0001);
    chalk.add(b);
    bases.push(b);
  });
  group.add(chalk);
  animated.chalk = { lines, bases, mat: chalkMat };

  return { group, animated };
}
