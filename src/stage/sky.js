import * as THREE from 'three';
import { rng, canvasTexture } from './util.js';
import { GATE } from './fence.js';

// Everything beyond the model: a painted sky, the Hill District as stage flats,
// the dark theatre floor, dust in the light, and the glow that waits behind the gate.
export function buildSky() {
  const group = new THREE.Group();
  const rand = rng(1965);

  // ---- cyclorama ----
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      top: { value: new THREE.Color('#1b1836') },
      bottom: { value: new THREE.Color('#c8643c') },
      glow: { value: new THREE.Color('#f39a4b') },
      glowDir: { value: new THREE.Vector3(-0.35, 0.02, -1).normalize() },
      glowAmt: { value: 0.8 },
      floor: { value: new THREE.Color('#06050b') },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 top; uniform vec3 bottom; uniform vec3 glow; uniform vec3 floor;
      uniform vec3 glowDir; uniform float glowAmt;
      varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        float h = smoothstep(-0.02, 0.62, d.y);
        vec3 c = mix(bottom, top, pow(h, 0.75));
        float g = pow(max(dot(normalize(vec3(d.x, 0.0, d.z)), normalize(vec3(glowDir.x, 0.0, glowDir.z))), 0.0), 5.0);
        c += glow * g * glowAmt * (1.0 - smoothstep(0.0, 0.5, d.y));
        c = mix(floor, c, smoothstep(-0.16, 0.02, d.y));
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(180, 32, 20), skyMat);
  group.add(dome);

  // ---- stars ----
  const starCount = 520;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const u = rand() * Math.PI * 2;
    const v = Math.acos(0.06 + rand() * 0.94);
    const r = 160;
    starPos[i * 3] = r * Math.sin(v) * Math.cos(u);
    starPos[i * 3 + 1] = r * Math.cos(v);
    starPos[i * 3 + 2] = r * Math.sin(v) * Math.sin(u);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({ color: '#fff4dc', size: 1.5, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false });
  group.add(new THREE.Points(starGeo, starMat));

  // ---- the neighbourhood, as two rings of stage flats ----
  const skyline = (seed, mill) =>
    canvasTexture(2048, 256, (g, w, h) => {
      const r = rng(seed);
      g.clearRect(0, 0, w, h);
      g.fillStyle = '#fff';
      let x = 0;
      while (x < w) {
        const bw = 46 + r() * 70;
        const bh = 60 + r() * 70;
        g.fillRect(x, h - bh, bw + 1, bh);
        if (r() > 0.45) g.fillRect(x + bw * 0.2, h - bh - 16 - r() * 12, 10, 30); // chimney
        if (r() > 0.8) {
          // gable
          g.beginPath();
          g.moveTo(x, h - bh);
          g.lineTo(x + bw / 2, h - bh - 26);
          g.lineTo(x + bw, h - bh);
          g.fill();
        }
        if (mill && r() > 0.82) {
          // smokestacks
          const sx = x + bw * 0.5;
          g.fillRect(sx, h - bh - 90 - r() * 40, 12, 140);
          g.fillRect(sx + 26, h - bh - 60 - r() * 40, 10, 110);
        }
        if (!mill && r() > 0.93) {
          // steeple
          g.beginPath();
          g.moveTo(x + bw * 0.4, h - bh);
          g.lineTo(x + bw * 0.5, h - bh - 80);
          g.lineTo(x + bw * 0.6, h - bh);
          g.fill();
        }
        x += bw;
      }
    });
  const lights = (seed) =>
    canvasTexture(2048, 256, (g, w, h) => {
      const r = rng(seed);
      g.clearRect(0, 0, w, h);
      for (let i = 0; i < 150; i++) {
        g.fillStyle = r() > 0.3 ? 'rgba(255,205,120,0.9)' : 'rgba(255,236,190,0.9)';
        g.fillRect(r() * w, h - 12 - r() * 84, 2 + r() * 2, 3 + r() * 3);
      }
    });
  const flats = [];
  [
    { r: 46, h: 9.5, y: 2.6, seed: 3, mill: false },
    { r: 62, h: 15, y: 5.2, seed: 9, mill: true },
  ].forEach((f) => {
    const tex = skyline(f.seed, f.mill);
    tex.wrapS = THREE.RepeatWrapping;
    tex.repeat.x = 3;
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.5, side: THREE.BackSide, fog: false, color: '#1a1530' });
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(f.r, f.r, f.h, 64, 1, true), mat);
    ring.position.y = f.y;
    group.add(ring);
    const ltex = lights(f.seed + 40);
    ltex.wrapS = THREE.RepeatWrapping;
    ltex.repeat.x = 3;
    const lmat = new THREE.MeshBasicMaterial({ map: ltex, transparent: true, side: THREE.BackSide, fog: false, depthWrite: false, opacity: 0.5, blending: THREE.AdditiveBlending });
    const lring = new THREE.Mesh(new THREE.CylinderGeometry(f.r - 0.2, f.r - 0.2, f.h, 64, 1, true), lmat);
    lring.position.y = f.y;
    group.add(lring);
    flats.push({ mat, lmat });
  });

  // ---- theatre floor with a pool of light under the model ----
  const pool = canvasTexture(512, 512, (g, w, h) => {
    const grd = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    grd.addColorStop(0, 'rgba(255,255,255,1)');
    grd.addColorStop(0.35, 'rgba(255,255,255,0.42)');
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);
  });
  const floorBase = new THREE.Mesh(new THREE.CircleGeometry(170, 48), new THREE.MeshBasicMaterial({ color: '#06050b', fog: false }));
  floorBase.rotation.x = -Math.PI / 2;
  floorBase.position.y = -1.3;
  group.add(floorBase);
  const poolMat = new THREE.MeshBasicMaterial({ map: pool, transparent: true, depthWrite: false, color: '#3a2e4a', fog: false, opacity: 0.9 });
  const floorPool = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), poolMat);
  floorPool.rotation.x = -Math.PI / 2;
  floorPool.position.y = -1.27;
  group.add(floorPool);

  // ---- dust in the porch light ----
  const dot = canvasTexture(64, 64, (g) => {
    const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, 'rgba(255,255,255,1)');
    grd.addColorStop(0.3, 'rgba(255,255,255,0.5)');
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, 64, 64);
  });
  const moteCount = 140;
  const motePos = new Float32Array(moteCount * 3);
  const moteSeed = new Float32Array(moteCount);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = -8 + rand() * 16;
    motePos[i * 3 + 1] = 0.3 + rand() * 4.6;
    motePos[i * 3 + 2] = -5 + rand() * 12;
    moteSeed[i] = rand() * 100;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  moteGeo.setAttribute('seed', new THREE.BufferAttribute(moteSeed, 1));
  const moteMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { time: { value: 0 }, map: { value: dot }, color: { value: new THREE.Color('#ffd9a0') }, opacity: { value: 0.6 }, scale: { value: 1 } },
    vertexShader: /* glsl */ `
      attribute float seed; uniform float time; uniform float scale; varying float vA;
      void main() {
        vec3 p = position;
        p.x += sin(time * 0.21 + seed) * 0.5;
        p.y += sin(time * 0.33 + seed * 1.7) * 0.32;
        p.z += cos(time * 0.17 + seed * 0.6) * 0.5;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = scale * (26.0 + 22.0 * fract(seed)) / -mv.z;
        vA = 0.35 + 0.65 * abs(sin(time * 0.8 + seed * 3.0));
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D map; uniform vec3 color; uniform float opacity; varying float vA;
      void main() {
        float a = texture2D(map, gl_PointCoord).a * vA * opacity;
        gl_FragColor = vec4(color * a, a);
      }`,
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  motes.frustumCulled = false;
  group.add(motes);

  // ---- what is on the other side of the gate ----
  const glowMat = new THREE.MeshBasicMaterial({ map: dot, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: '#ffe9bd', opacity: 0, fog: false });
  const gx = (GATE.x0 + GATE.x1) / 2;
  const glowA = new THREE.Mesh(new THREE.PlaneGeometry(13, 13), glowMat);
  glowA.position.set(gx, 2.2, GATE.z + 4.5);
  group.add(glowA);
  const rayMat = new THREE.MeshBasicMaterial({ map: dot, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: '#fff3d6', opacity: 0, fog: false, side: THREE.DoubleSide });
  const rays = new THREE.Group();
  for (let i = 0; i < 7; i++) {
    const ray = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 12.5), rayMat);
    ray.position.set(gx + (i - 3) * 0.42, 0.06, GATE.z - 4.6);
    ray.rotation.set(-Math.PI / 2, 0, (i - 3) * 0.13);
    rays.add(ray);
  }
  group.add(rays);

  return { group, skyMat, starMat, flats, poolMat, moteMat, glowMat, glowA, rayMat, rays };
}
