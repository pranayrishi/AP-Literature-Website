import * as THREE from 'three';
import { rng, mat, wood, box, board, canvasTexture, assets } from './util.js';

// The Maxson yard as a scale model: base, dirt, house, porch, tree, wash line, props.
// Units are roughly metres. +z is downstage (toward the alley), -z is the house.
export function buildYard() {
  const group = new THREE.Group();
  const rand = rng(1957);
  const animated = {};

  // ---------------------------------------------------------------- base
  const walnut = wood('#4a2f22', 0.55);
  const plinth = board(19.6, 0.7, 19.2, walnut, 0, -1.02, -0.5);
  plinth.castShadow = false;
  group.add(plinth);
  const lip = board(19.0, 0.1, 18.6, wood('#2e1d15', 0.5), 0, -0.63, -0.5);
  lip.castShadow = false;
  group.add(lip);
  const plaqueTex = canvasTexture(1024, 160, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, '#d9b467');
    grd.addColorStop(0.5, '#b88d3e');
    grd.addColorStop(1, '#8f6a2a');
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(40,24,8,0.55)';
    g.lineWidth = 4;
    g.strokeRect(12, 12, w - 24, h - 24);
    g.fillStyle = '#2a1a0a';
    g.font = "800 62px 'Big Shoulders Display Variable', 'Arial Narrow', sans-serif";
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('FENCES   THE MAXSON YARD   PITTSBURGH 1957', w / 2, h / 2 + 4);
  });
  const plaque = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.46), mat('#ffffff', { map: plaqueTex, metalness: 0.75, roughness: 0.38 }));
  plaque.position.set(0, -1.02, 9.11);
  group.add(plaque);

  // ---------------------------------------------------------------- ground
  const dirtTop = mat('#ffffff', { map: assets.dirt.map, bumpMap: assets.dirt.bump, bumpScale: 2.2, roughness: 0.98 });
  assets.dirt.map.repeat.set(3, 3);
  assets.dirt.bump.repeat.set(3, 3);
  const dirtSide = mat('#5b4332', { roughness: 1 });
  const ground = new THREE.Mesh(new THREE.BoxGeometry(18, 0.6, 17.6), [dirtSide, dirtSide, dirtTop, dirtSide, dirtSide, dirtSide]);
  ground.position.set(0, -0.3, -0.5);
  ground.receiveShadow = true;
  group.add(ground);

  // Worn path from the steps to where the gate will hang, and the alley beyond the fence line.
  const pathTex = canvasTexture(256, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.filter = 'blur(22px)';
    g.strokeStyle = 'rgba(255,255,255,0.9)';
    g.lineCap = 'round';
    g.lineWidth = 62;
    g.beginPath();
    g.moveTo(w * 0.36, 40);
    g.bezierCurveTo(w * 0.3, h * 0.35, w * 0.62, h * 0.55, w * 0.6, h - 50);
    g.stroke();
    g.lineWidth = 30;
    g.strokeStyle = 'rgba(255,255,255,0.6)';
    g.stroke();
  });
  const path = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 8.6), mat('#d9bb98', { alphaMap: pathTex, transparent: true, opacity: 0.5, roughness: 1, depthWrite: false }));
  path.rotation.x = -Math.PI / 2;
  path.position.set(1.15, 0.006, 1.75);
  path.receiveShadow = true;
  group.add(path);
  const alley = new THREE.Mesh(new THREE.PlaneGeometry(18, 2.5), mat('#3b3029', { transparent: true, opacity: 0.45, roughness: 1, depthWrite: false }));
  alley.rotation.x = -Math.PI / 2;
  alley.position.set(0, 0.005, 7.05);
  alley.receiveShadow = true;
  group.add(alley);

  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const s3 = new THREE.Vector3();
  const p3 = new THREE.Vector3();
  const tint = new THREE.Color();

  // Pebbles.
  const pebbles = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.05, 0), mat('#ffffff', { roughness: 0.9 }), 320);
  for (let i = 0; i < 320; i++) {
    p3.set(-8.6 + rand() * 17.2, 0.005, -4.6 + rand() * 12.6);
    e.set(rand() * 3, rand() * 3, rand() * 3);
    q.setFromEuler(e);
    const sc = 0.35 + rand() * rand() * 1.5;
    s3.set(sc, sc * 0.55, sc * (0.7 + rand() * 0.6));
    pebbles.setMatrixAt(i, m4.compose(p3, q, s3));
    tint.set(rand() > 0.5 ? '#8f8478' : '#a08a74').multiplyScalar(0.7 + rand() * 0.5);
    pebbles.setColorAt(i, tint);
  }
  pebbles.castShadow = true;
  pebbles.receiveShadow = true;
  group.add(pebbles);

  // Grass that has given up everywhere except the edges: clumps of bent blades.
  const blade = new THREE.BufferGeometry();
  blade.setAttribute(
    'position',
    new THREE.Float32BufferAttribute([-0.018, 0, 0, 0.018, 0, 0, 0.012, 0.11, 0.012, -0.018, 0, 0, 0.012, 0.11, 0.012, -0.012, 0.11, 0.012, -0.012, 0.11, 0.012, 0.012, 0.11, 0.012, 0, 0.24, 0.05], 3)
  );
  blade.computeVertexNormals();
  const BLADES = 2600;
  const grass = new THREE.InstancedMesh(blade, mat('#ffffff', { side: THREE.DoubleSide, roughness: 0.9 }), BLADES);
  const zone = () => {
    const z = rand();
    if (z < 0.26) return [-8.7 + rand() * 1.3, -8.6 + rand() * 16.2];
    if (z < 0.52) return [7.4 + rand() * 1.3, -8.6 + rand() * 16.2];
    if (z < 0.66) return [-7.2 + rand() * 2.8, -3.6 + rand() * 2.8];
    if (z < 0.86) return [-8.6 + rand() * 17.2, 5.65 + rand() * 0.75];
    if (z < 0.93) return [-4.6 + rand() * 1.6, -5.0 + rand() * 0.5];
    return [3.9 + rand() * 4.2, -5.0 + rand() * 0.6];
  };
  let b = 0;
  while (b < BLADES) {
    const [cx, cz] = zone();
    const n = 5 + Math.floor(rand() * 9);
    const lush = 0.75 + rand() * 0.5;
    for (let k = 0; k < n && b < BLADES; k++, b++) {
      p3.set(cx + (rand() - 0.5) * 0.24, 0, cz + (rand() - 0.5) * 0.24);
      e.set((rand() - 0.5) * 0.7, rand() * 6.3, (rand() - 0.5) * 0.7);
      q.setFromEuler(e);
      const sc = 0.7 + rand() * 1.1;
      s3.set(sc, sc * (0.7 + rand() * 0.9), sc);
      grass.setMatrixAt(b, m4.compose(p3, q, s3));
      tint.set(rand() > 0.4 ? '#6f8f4a' : '#93a05a').multiplyScalar(lush * (0.8 + rand() * 0.4));
      grass.setColorAt(b, tint);
    }
  }
  grass.receiveShadow = true;
  group.add(grass);

  // ---------------------------------------------------------------- house
  const brickFace = (rx, ry) => {
    const set = (t) => {
      const c = t.clone();
      c.needsUpdate = true;
      c.repeat.set(rx, ry);
      return c;
    };
    return mat('#c9a79a', { map: set(assets.brick), bumpMap: set(assets.brickBump), bumpScale: 1.6, roughnessMap: set(assets.brickRough), roughness: 1 });
  };
  const slate = mat('#2c2833', { roughness: 0.7 });
  const cream = wood('#e6dcc6', 0.9);
  const stone = mat('#a39c90', { roughness: 0.95 });
  const house = new THREE.Group();
  house.position.set(0.5, 0, -7.2);
  house.add(box(9.62, 0.5, 4.42, stone, 0, 0.25, 0, 0.03));
  const body = new THREE.Mesh(new THREE.BoxGeometry(9.4, 6.0, 4.2), [brickFace(1.9, 2.7), brickFace(1.9, 2.7), slate, slate, brickFace(4.2, 2.7), brickFace(4.2, 2.7)]);
  body.position.y = 3.5;
  body.castShadow = true;
  body.receiveShadow = true;
  house.add(body);
  // Cornice with dentils, parapet, chimney.
  house.add(board(9.9, 0.24, 4.7, cream, 0, 6.42, 0));
  const dentil = mat('#e6dcc6', { roughness: 0.8 });
  for (let i = 0; i < 31; i++) house.add(box(0.14, 0.14, 0.12, dentil, -4.65 + i * 0.31, 6.24, 2.2, 0.01));
  house.add(box(10.05, 0.2, 4.85, slate, 0, 6.64, 0, 0.03));
  house.add(box(9.5, 0.34, 4.3, mat('#3a343f', { roughness: 0.9 }), 0, 6.85, 0, 0.03));
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.6, 0.95), brickFace(0.42, 0.72));
  chimney.position.set(-3.2, 7.6, -0.6);
  chimney.castShadow = true;
  house.add(chimney);
  house.add(box(1.12, 0.14, 1.12, stone, -3.2, 8.45, -0.6, 0.02));
  // Downspout.
  const pipe = mat('#59605f', { metalness: 0.7, roughness: 0.45 });
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 5.9, 10), pipe);
  spout.position.set(4.52, 3.5, 2.17);
  spout.castShadow = true;
  house.add(spout);
  const elbow = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.4, 10), pipe);
  elbow.position.set(4.52, 0.42, 2.32);
  elbow.rotation.x = 1.0;
  house.add(elbow);

  // Lit windows: the glass carries a painted interior so each one reads as a room.
  const roomTex = canvasTexture(256, 320, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, '#ffdf9a');
    grd.addColorStop(1, '#f2a24c');
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);
    const glow = g.createRadialGradient(w * 0.62, h * 0.7, 4, w * 0.62, h * 0.7, 120);
    glow.addColorStop(0, 'rgba(255,250,225,0.95)');
    glow.addColorStop(1, 'rgba(255,240,200,0)');
    g.fillStyle = glow;
    g.fillRect(0, 0, w, h);
    for (const side of [0, 1]) {
      g.save();
      if (side) {
        g.translate(w, 0);
        g.scale(-1, 1);
      }
      g.fillStyle = 'rgba(255,248,228,0.82)';
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(w * 0.36, 0);
      g.quadraticCurveTo(w * 0.3, h * 0.5, w * 0.14, h);
      g.lineTo(0, h);
      g.fill();
      g.strokeStyle = 'rgba(190,140,80,0.35)';
      g.lineWidth = 3;
      for (let i = 1; i < 4; i++) {
        g.beginPath();
        g.moveTo(w * 0.09 * i, 0);
        g.quadraticCurveTo(w * 0.08 * i, h * 0.5, w * 0.04 * i, h);
        g.stroke();
      }
      g.restore();
    }
    g.fillStyle = 'rgba(255,248,228,0.9)';
    g.fillRect(0, 0, w, h * 0.09);
  });
  const glassMat = new THREE.MeshBasicMaterial({ map: roomTex });
  animated.glass = glassMat;
  const frameMat = wood('#e9e0cb', 0.8);
  const recess = mat('#1d1614');
  const windowAt = (x, y, w = 1.25, h = 1.8) => {
    house.add(box(w + 0.1, h + 0.1, 0.1, recess, x, y, 2.07, 0));
    const g = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glassMat);
    g.position.set(x, y, 2.125);
    house.add(g);
    house.add(board(w + 0.3, 0.13, 0.16, frameMat, x, y + h / 2 + 0.065, 2.15));
    house.add(board(w + 0.3, 0.13, 0.16, frameMat, x, y - h / 2 - 0.065, 2.15));
    house.add(board(0.13, h, 0.16, frameMat, x - w / 2 - 0.085, y, 2.15));
    house.add(board(0.13, h, 0.16, frameMat, x + w / 2 + 0.085, y, 2.15));
    house.add(board(w, 0.07, 0.08, frameMat, x, y + 0.02, 2.17));
    house.add(board(0.05, h / 2, 0.06, frameMat, x, y + h / 4, 2.16));
    house.add(box(w + 0.62, 0.22, 0.2, stone, x, y + h / 2 + 0.26, 2.12, 0.02));
    house.add(box(w + 0.56, 0.11, 0.3, stone, x, y - h / 2 - 0.18, 2.17, 0.02));
  };
  windowAt(-2.6, 4.75);
  windowAt(0.2, 4.75);
  windowAt(3, 4.75);
  windowAt(-2.5, 2.1, 1.4, 1.65);
  // Kitchen door: the only way anyone enters the play.
  const doorGreen = mat('#2f4a3d', { roughness: 0.55 });
  house.add(box(1.5, 2.9, 0.1, recess, 1.5, 2.0, 2.07, 0));
  house.add(board(0.14, 2.95, 0.18, frameMat, 0.72, 2.0, 2.15));
  house.add(board(0.14, 2.95, 0.18, frameMat, 2.28, 2.0, 2.15));
  house.add(board(1.7, 0.16, 0.18, frameMat, 1.5, 3.5, 2.15));
  const door = new THREE.Group();
  door.position.set(0.88, 0, 2.14);
  door.add(box(1.24, 2.18, 0.08, doorGreen, 0.62, 1.72, 0, 0.012));
  [
    [-0.3, 2.3, 0.66],
    [0.3, 2.3, 0.66],
    [-0.3, 1.15, 0.9],
    [0.3, 1.15, 0.9],
  ].forEach(([dx, dy, ph]) => door.add(box(0.44, ph, 0.03, doorGreen, 0.62 + dx, dy, 0.045, 0.012)));
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), mat('#c9a14a', { metalness: 0.9, roughness: 0.3 }));
  knob.position.set(1.1, 1.72, 0.08);
  door.add(knob);
  house.add(door);
  animated.door = door;
  const transom = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 0.44), glassMat);
  transom.position.set(1.5, 3.13, 2.13);
  house.add(transom);
  // What shows when the door swings open: a lit kitchen.
  const kitchen = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 2.18), glassMat);
  kitchen.position.set(1.5, 1.72, 2.075);
  house.add(kitchen);
  group.add(house);

  // ---------------------------------------------------------------- porch, in need of paint
  const porch = new THREE.Group();
  porch.position.set(0.5, 0, -4.1);
  const greys = ['#a59d8d', '#958d7e', '#b0a898', '#8c8577'].map((c) => wood(c, 0.95));
  for (let i = 0; i < 16; i++) porch.add(board(0.405, 0.07, 2.16, greys[Math.floor(rand() * 4)], -3.1 + i * 0.413, 0.665 + (rand() - 0.5) * 0.008, 0));
  porch.add(board(6.6, 0.3, 0.07, greys[1], 0, 0.47, 1.03));
  porch.add(board(0.07, 0.3, 2.0, greys[1], -3.27, 0.47, 0));
  porch.add(board(0.07, 0.3, 2.0, greys[1], 3.27, 0.47, 0));
  [-3.05, 0, 3.05].forEach((x) => {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.42), brickFace(0.2, 0.16));
    pier.position.set(x, 0.17, 0.8);
    pier.castShadow = true;
    porch.add(pier);
  });
  // Roof with a fascia board and a board ceiling.
  const roof = new THREE.Group();
  roof.position.set(0, 3.3, 0.1);
  roof.rotation.x = 0.1;
  roof.add(box(7.0, 0.1, 2.7, mat('#3a343f', { roughness: 0.85 }), 0, 0.06, 0, 0.02));
  roof.add(board(6.9, 0.05, 2.6, greys[2], 0, -0.02, 0));
  roof.add(board(7.0, 0.2, 0.06, cream, 0, -0.08, 1.33));
  porch.add(roof);
  // Posts with caps and bases.
  [-3.1, -0.9, 3.1].forEach((x) => {
    porch.add(board(0.15, 2.5, 0.15, greys[2], x, 1.95, 0.9));
    porch.add(board(0.24, 0.1, 0.24, greys[0], x, 0.75, 0.9));
    porch.add(board(0.24, 0.1, 0.24, greys[0], x, 3.12, 0.9));
  });
  // Railing with a baluster or two missing.
  const rail = (x0, x1, skip) => {
    const w = x1 - x0;
    porch.add(board(w, 0.07, 0.1, greys[0], x0 + w / 2, 1.5, 0.9));
    porch.add(board(w, 0.06, 0.07, greys[0], x0 + w / 2, 0.86, 0.9));
    const n = Math.round(w / 0.2);
    for (let i = 1; i < n; i++) if (i !== skip) porch.add(board(0.045, 0.6, 0.045, greys[3], x0 + (i * w) / n, 1.18, 0.9));
  };
  rail(-3.02, -0.98, 6);
  rail(1.25, 3.02, 3);
  // Steps with stringers.
  for (let i = 0; i < 3; i++) {
    porch.add(board(1.9, 0.06, 0.4, greys[i % 4], 0.15, 0.56 - i * 0.2, 1.25 + i * 0.38));
    porch.add(board(1.8, 0.16, 0.04, greys[3], 0.15, 0.46 - i * 0.2, 1.08 + i * 0.38));
  }
  [-0.84, 1.14].forEach((x) => {
    const st = board(0.06, 0.24, 1.36, greys[1], x, 0.28, 1.62);
    st.rotation.x = 0.49;
    porch.add(st);
  });
  // An icebox stands guard at one end; two chairs of dubious value at the other.
  const enamel = mat('#e8e4d8', { roughness: 0.35 });
  const icebox = new THREE.Group();
  icebox.position.set(-2.55, 0.7, -0.45);
  icebox.add(box(0.8, 1.35, 0.6, enamel, 0, 0.675, 0, 0.06));
  icebox.add(box(0.74, 0.5, 0.03, enamel, 0, 1.02, 0.31, 0.012));
  icebox.add(box(0.74, 0.62, 0.03, enamel, 0, 0.42, 0.31, 0.012));
  const chrome = mat('#b9bcc0', { metalness: 0.9, roughness: 0.25 });
  icebox.add(box(0.05, 0.2, 0.05, chrome, 0.28, 1.02, 0.34, 0.012));
  icebox.add(box(0.05, 0.2, 0.05, chrome, 0.28, 0.5, 0.34, 0.012));
  porch.add(icebox);
  const chairWood = wood('#7b5236', 0.7);
  const chair = (x, z, ry) => {
    const g = new THREE.Group();
    g.add(board(0.44, 0.04, 0.42, chairWood, 0, 0.46, 0));
    [
      [-0.19, -0.18],
      [0.19, -0.18],
      [-0.19, 0.18],
      [0.19, 0.18],
    ].forEach(([lx, lz]) => g.add(board(0.04, lz < 0 ? 0.98 : 0.46, 0.04, chairWood, lx, lz < 0 ? 0.49 : 0.23, lz)));
    g.add(board(0.42, 0.09, 0.03, chairWood, 0, 0.9, -0.18));
    g.add(board(0.42, 0.06, 0.03, chairWood, 0, 0.7, -0.18));
    g.position.set(x, 0.7, z);
    g.rotation.y = ry;
    return g;
  };
  porch.add(chair(2.3, -0.35, -0.5));
  porch.add(chair(2.9, 0.25, -1.3));
  group.add(porch);

  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 10), new THREE.MeshBasicMaterial({ color: '#ffe2a8' }));
  bulb.position.set(0.65, 2.98, -3.4);
  group.add(bulb);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.26, 5), mat('#15100d'));
  cord.position.set(0.65, 3.14, -3.4);
  group.add(cord);
  animated.bulb = bulb;

  // ---------------------------------------------------------------- tree, rag ball, bat
  const bark = mat('#ffffff', { map: assets.bark.map, bumpMap: assets.bark.bump, bumpScale: 3, roughness: 1 });
  assets.bark.map.repeat.set(2, 3);
  assets.bark.bump.repeat.set(2, 3);
  const tree = new THREE.Group();
  tree.position.set(-5.9, 0, -2.2);
  const up = new THREE.Vector3(0, 1, 0);
  const limbTo = (r0, r1, from, to) => {
    const a = new THREE.Vector3(...from);
    const c = new THREE.Vector3(...to);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, a.distanceTo(c), 9), bark);
    m.position.copy(a).lerp(c, 0.5);
    m.quaternion.setFromUnitVectors(up, c.clone().sub(a).normalize());
    m.castShadow = true;
    m.receiveShadow = true;
    tree.add(m);
  };
  const flare = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.72, 0.5, 9), bark);
  flare.position.y = 0.2;
  flare.castShadow = true;
  tree.add(flare);
  limbTo(0.42, 0.27, [0, 0.3, 0], [0.12, 3.0, 0.05]);
  limbTo(0.27, 0.17, [0.12, 3.0, 0.05], [-0.25, 4.6, -0.15]);
  limbTo(0.17, 0.07, [0.1, 2.75, 0.05], [1.95, 3.55, 1.05]);
  limbTo(0.15, 0.06, [0.05, 3.1, 0], [-1.5, 4.1, -0.5]);
  limbTo(0.13, 0.05, [0.0, 3.5, 0], [0.9, 4.9, -1.0]);
  limbTo(0.11, 0.05, [-0.1, 3.9, -0.1], [-0.6, 5.2, 0.9]);
  // Foliage: lumpy clumps, like the lichen on a model railway.
  const canopy = new THREE.Group();
  const leaves = ['#3f6b45', '#4f7d49', '#5c8a4c', '#476f3f'].map((c) => mat(c, { roughness: 0.95, flatShading: true }));
  const clumps = [
    [0, 5.1, 0, 1.75],
    [1.4, 4.5, 0.6, 1.25],
    [-1.4, 4.7, -0.3, 1.3],
    [0.4, 5.9, -0.6, 1.2],
    [-0.4, 4.5, 1.1, 1.1],
    [1.0, 5.4, -1.0, 1.0],
    [-1.0, 5.7, 0.5, 0.95],
    [2.0, 4.0, 1.1, 0.8],
    [-2.0, 4.3, -0.7, 0.8],
    [0.2, 4.1, -1.3, 0.9],
    [1.2, 6.2, 0.2, 0.75],
    [-0.5, 6.4, -0.3, 0.8],
  ];
  const v = new THREE.Vector3();
  clumps.forEach(([x, y, z, r], i) => {
    const geo = new THREE.IcosahedronGeometry(r, 2);
    const pos = geo.attributes.position;
    for (let k = 0; k < pos.count; k++) {
      v.fromBufferAttribute(pos, k);
      const n = Math.sin(v.x * 4.1 + i) * Math.cos(v.y * 3.7 + i * 2) * Math.sin(v.z * 4.3 - i);
      v.multiplyScalar(1 + n * 0.16);
      pos.setXYZ(k, v.x, v.y * 0.86, v.z);
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, leaves[i % 4]);
    m.position.set(x, y, z);
    m.rotation.set(rand() * 3, rand() * 3, rand() * 3);
    m.castShadow = true;
    m.receiveShadow = true;
    canopy.add(m);
  });
  tree.add(canopy);
  animated.canopy = canopy;

  // The rag ball hangs from the limb on a length of rope.
  const swing = new THREE.Group();
  swing.position.set(1.75, 3.42, 0.95);
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.9, 5), mat('#c9b48a', { roughness: 1 }));
  rope.position.y = -0.95;
  swing.add(rope);
  const ballGeo = new THREE.IcosahedronGeometry(0.15, 2);
  const bp = ballGeo.attributes.position;
  for (let k = 0; k < bp.count; k++) {
    const n = 1 + Math.sin(bp.getX(k) * 31) * Math.cos(bp.getY(k) * 27) * 0.05;
    bp.setXYZ(k, bp.getX(k) * n, bp.getY(k) * n, bp.getZ(k) * n);
  }
  ballGeo.computeVertexNormals();
  const ball = new THREE.Mesh(ballGeo, mat('#e4d9c2', { roughness: 1 }));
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
  const bat = new THREE.Mesh(new THREE.LatheGeometry(batProfile, 16), mat('#c79a5b', { roughness: 0.45 }));
  bat.position.set(0.86, 0.02, 0.42);
  bat.rotation.set(-0.14, 0, 0.33);
  bat.castShadow = true;
  tree.add(bat);
  animated.bat = bat;
  group.add(tree);

  // ---------------------------------------------------------------- the wash line
  const wash = new THREE.Group();
  const lineA = new THREE.Vector3(-6.45, 2.05, 0.9);
  const lineB = new THREE.Vector3(-6.2, 2.05, 4.5);
  const postMat = wood('#8c8577', 0.95);
  [lineA, lineB].forEach((p) => {
    wash.add(board(0.1, 2.1, 0.1, postMat, p.x, 1.05, p.z));
    wash.add(board(0.9, 0.07, 0.07, postMat, p.x, 2.06, p.z));
  });
  const sag = (t) => new THREE.Vector3().lerpVectors(lineA, lineB, t).add(new THREE.Vector3(0, -Math.sin(t * Math.PI) * 0.22, 0));
  const lineMat = mat('#d9d2c4');
  [-0.32, 0.32].forEach((dx) => {
    const pts = [];
    for (let i = 0; i <= 14; i++) pts.push(sag(i / 14).add(new THREE.Vector3(dx, 0, 0)));
    wash.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.008, 5), lineMat));
  });
  const cloths = [];
  [
    [0.16, 1.05, 1.1, '#f1ece0', 0.32],
    [0.42, 0.7, 0.75, '#b9c6cf', -0.32],
    [0.56, 0.55, 0.95, '#c7696f', 0.32],
    [0.74, 0.9, 0.8, '#efe6cf', -0.32],
    [0.86, 0.5, 0.6, '#d7c59b', 0.32],
  ].forEach(([t, w, h, c, dx], i) => {
    const geo = new THREE.PlaneGeometry(w, h, 8, 6);
    const pos = geo.attributes.position;
    for (let k = 0; k < pos.count; k++) pos.setZ(k, Math.sin(pos.getX(k) * 9 + i) * 0.035 * (0.5 - pos.getY(k) / h));
    geo.translate(0, -h / 2, 0);
    geo.computeVertexNormals();
    const cloth = new THREE.Mesh(geo, mat(c, { side: THREE.DoubleSide, roughness: 0.95 }));
    const at = sag(t);
    cloth.position.set(at.x + dx, at.y, at.z);
    cloth.rotation.y = Math.PI / 2 + 0.07;
    cloth.castShadow = true;
    cloth.receiveShadow = true;
    cloth.userData.phase = i * 1.3;
    wash.add(cloth);
    cloths.push(cloth);
  });
  group.add(wash);
  animated.cloths = cloths;

  // ---------------------------------------------------------------- the work site
  const pine = [wood('#fff3da', 0.9), wood('#f3dfba', 0.9), wood('#e9d2a6', 0.9)];
  const works = new THREE.Group();
  group.add(works);
  const sawhorse = (x, z, ry) => {
    const g = new THREE.Group();
    g.add(board(1.5, 0.1, 0.14, pine[2], 0, 0.82, 0));
    [
      [-0.6, 0.22],
      [-0.6, -0.22],
      [0.6, 0.22],
      [0.6, -0.22],
    ].forEach(([lx, lz]) => {
      const leg = board(0.07, 0.9, 0.07, pine[2], lx, 0.4, lz * 1.2);
      leg.rotation.x = lz > 0 ? -0.28 : 0.28;
      g.add(leg);
    });
    g.position.set(x, 0, z);
    g.rotation.y = ry;
    return g;
  };
  works.add(sawhorse(3.4, 2.5, 1.45));
  works.add(sawhorse(5.0, 2.7, 1.5));
  for (let i = 0; i < 3; i++) {
    const bd = board(2.5, 0.04, 0.2, pine[i % 3], 4.2, 0.9 + i * 0.001, 2.35 + i * 0.24);
    bd.rotation.y = 0.08 + (rand() - 0.5) * 0.08;
    works.add(bd);
  }
  const pile = new THREE.Group();
  pile.position.set(5.6, 0, 4.2);
  pile.rotation.y = -0.2;
  for (let l = 0; l < 4; l++) {
    for (let i = 0; i < 5 - (l > 2 ? 2 : 0); i++) {
      const bd = board(2.3, 0.045, 0.2, pine[Math.floor(rand() * 3)], (rand() - 0.5) * 0.15, 0.03 + l * 0.05, -0.45 + i * 0.22 + (l > 2 ? 0.2 : 0));
      bd.rotation.y = (rand() - 0.5) * 0.06;
      pile.add(bd);
    }
  }
  works.add(pile);
  // A bucket of nails and a hammer left on the lumber.
  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.3, 14, 1, true), mat('#8d9499', { metalness: 0.75, roughness: 0.4, side: THREE.DoubleSide }));
  bucket.position.set(4.1, 0.15, 3.6);
  bucket.castShadow = true;
  works.add(bucket);
  const hammer = new THREE.Group();
  hammer.add(board(0.34, 0.03, 0.035, wood('#b4835a', 0.6), 0, 0, 0));
  hammer.add(box(0.05, 0.05, 0.14, mat('#3b3d42', { metalness: 0.85, roughness: 0.35 }), 0.17, 0, 0, 0.01));
  hammer.position.set(4.9, 0.955, 2.5);
  hammer.rotation.y = 0.7;
  works.add(hammer);
  animated.works = works;

  // Raynell's garden, planted after the lumber is gone.
  const garden = new THREE.Group();
  garden.position.set(4.6, 0, 2.9);
  garden.rotation.y = 0.12;
  const bed = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 1.5), mat('#4a3324', { roughness: 1 }));
  bed.position.y = 0.04;
  bed.receiveShadow = true;
  garden.add(bed);
  const sproutMats = [mat('#6f9a55'), mat('#8fb062')];
  for (let i = 0; i < 12; i++) {
    const sprout = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22 + rand() * 0.16, 6), sproutMats[i % 2]);
    sprout.position.set(-1.0 + (i % 4) * 0.66, 0.2, -0.45 + Math.floor(i / 4) * 0.45);
    sprout.castShadow = true;
    garden.add(sprout);
  }
  garden.visible = false;
  group.add(garden);
  animated.garden = garden;

  // Two oil drums serve as garbage cans beside the house.
  const rimMat = mat('#22262a', { metalness: 0.7, roughness: 0.4 });
  [
    [5.75, -7.4, '#3f5d63'],
    [6.35, -6.8, '#6b3a2c'],
  ].forEach(([x, z, c]) => {
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.95, 20), mat(c, { metalness: 0.55, roughness: 0.55 }));
    drum.position.set(x, 0.475, z);
    drum.castShadow = true;
    drum.receiveShadow = true;
    group.add(drum);
    [0.3, 0.64, 0.95].forEach((y) => {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.325, 0.016, 6, 22), rimMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.set(x, y, z);
      group.add(rim);
    });
  });

  // ---------------------------------------------------------------- chalk diamond (drawn during the Craft inning)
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
  seg(-S / 2, S / 2, 0);
  seg(S / 2, S / 2, Math.PI / 2);
  seg(S / 2, -S / 2, Math.PI);
  seg(-S / 2, -S / 2, -Math.PI / 2);
  const bases = [];
  [
    [-S / 2, S / 2],
    [S / 2, S / 2],
    [S / 2, -S / 2],
    [-S / 2, -S / 2],
  ].forEach(([x, z]) => {
    const base = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), chalkMat);
    base.rotation.x = -Math.PI / 2;
    base.position.set(x, 0.002, z);
    base.scale.setScalar(0.0001);
    chalk.add(base);
    bases.push(base);
  });
  group.add(chalk);
  animated.chalk = { lines, bases, mat: chalkMat };

  return { group, animated };
}
