import * as THREE from 'three';
import { clamp, lerp, mix, easeInOutCubic } from './util.js';
import { buildYard } from './yard.js';
import { buildFence, GATE } from './fence.js';
import { buildFigures } from './figures.js';
import { buildSky } from './sky.js';
import { shots, overture } from './shots.js';

const pick = (s) => ({ cam: s.cam, L: s.L, side: s.side, build: s.build, spot: s.spot, chalk: s.chalk, dim: s.dim, lift: s.lift || 0, pan: s.pan === undefined ? s.side : s.pan });

export function createStage(canvas, { labelRoot, calm = false, onBoards = () => {} } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const coarse = matchMedia('(pointer: coarse)').matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.75 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 600);

  const yard = buildYard();
  const fence = buildFence();
  const cast = buildFigures();
  const sky = buildSky();
  scene.add(sky.group, yard.group, fence.group, cast.group);

  // ---- lighting rig ----
  const hemi = new THREE.HemisphereLight('#ffffff', '#000000', 1);
  const ambient = new THREE.AmbientLight('#8a80a8', 0.1);
  const key = new THREE.DirectionalLight('#ffffff', 1);
  key.castShadow = true;
  key.shadow.mapSize.set(coarse ? 1024 : 2048, coarse ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 90 });
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.04;
  key.shadow.radius = 5;
  const porch = new THREE.PointLight('#ffb35c', 0, 16, 1.7);
  porch.position.set(0.65, 2.9, -3.3);
  const spot = new THREE.SpotLight('#fff0d2', 0, 40, 0.3, 0.55, 1.3);
  const gateLight = new THREE.SpotLight('#ffe7b8', 0, 60, 0.62, 0.9, 1.1);
  gateLight.position.set((GATE.x0 + GATE.x1) / 2, 3.4, GATE.z + 9);
  gateLight.target.position.set(1.2, 0.4, -1);
  scene.add(hemi, ambient, key, key.target, porch, spot, spot.target, gateLight, gateLight.target);

  // ---- name labels that follow the pegs ----
  const labels = {};
  if (labelRoot) {
    for (const k in cast.names) {
      const el = document.createElement('span');
      el.className = 'peg-label';
      el.textContent = cast.names[k];
      labelRoot.appendChild(el);
      labels[k] = el;
    }
  }

  const params = {
    intro: calm ? 1 : 0, // 0 = overture, 1 = scripted
    lights: calm ? [1, 1, 1] : [0, 0, 0], // key, fill, porch
    side: 0, // fence chapter: -1 inside, 0 on the line, 1 outside
    gate: 0, // finale: 0 shut, 1 open
    walk: 0, // 0 scripted camera, 1 free camera
  };
  const walkCam = { t: [0.6, 1.3, 0.6], az: 0.6, el: 0.32, d: 24 };
  const walkTarget = { az: 0.6, el: 0.32, d: 24 };

  const state = { index: 0, target: 0, hung: 0, dim: 0, side: 0, time: 0 };
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  const finaleIndex = shots.findIndex((s) => s.key === 'finale');
  const numeric = shots.map(pick);
  const scratchA = {};
  const scratchB = {};
  const blended = {};
  const camState = {};
  const v = new THREE.Vector3();
  const out = { x: 0, y: 0 };
  const glass = new THREE.Color('#ffc46b');
  let size = { w: 1, h: 1, portrait: false };

  function resolve(i, scratch, glory) {
    const s = shots[i];
    let alt = s.alt;
    let k = glory;
    if (s.alts) {
      k = Math.abs(params.side);
      alt = params.side < 0 ? s.alts.in : s.alts.out;
    }
    if (!alt || k <= 0.0001) return numeric[i];
    mix(numeric[i], { ...numeric[i], ...alt }, easeInOutCubic(clamp(k)), scratch);
    return scratch;
  }

  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    size = { w, h, portrait: w / h < 0.95 };
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = size.portrait ? 40 : 30;
    camera.updateProjectionMatrix();
    sky.moteMat.uniforms.scale.value = (h / 900) * renderer.getPixelRatio() * 26;
  }

  function frame(dt) {
    state.time += dt;
    const t = state.time;
    state.index = lerp(state.index, state.target, 1 - Math.exp(-dt * (calm ? 14 : 5)));
    const idx = clamp(state.index, 0, shots.length - 1);
    const i = Math.min(Math.floor(idx), shots.length - 2);
    const f = idx - i;

    // Past the finale the gate opens whether or not it was held.
    const glory = Math.max(params.gate, clamp(idx - finaleIndex));
    const A = resolve(i, scratchA, glory);
    const B = resolve(i + 1, scratchB, glory);
    const S = mix(A, B, f, blended);
    state.dim = S.dim;
    state.side = S.side;
    state.glory = glory;

    // ---- fence ----
    const hung = fence.update(S.build, calm);
    if (hung !== state.hung) {
      onBoards(hung, fence.count, hung > state.hung);
      state.hung = hung;
    }
    fence.swing(easeInOutCubic(clamp(glory * 1.25)));

    // ---- cast ----
    const dance = clamp((glory - 0.25) * 2) * (idx > finaleIndex - 0.5 ? 1 : 0);
    cast.update(shots[i].cast, shots[i + 1].cast, easeInOutCubic(f), t, dance, calm);

    // ---- light ----
    const Lt = S.L;
    const [kOn, fOn, pOn] = params.lights;
    sky.skyMat.uniforms.top.value.copy(Lt.skyTop).multiplyScalar(0.25 + 0.75 * fOn);
    sky.skyMat.uniforms.bottom.value.copy(Lt.skyBot).multiplyScalar(fOn);
    sky.skyMat.uniforms.glow.value.copy(Lt.glow);
    sky.skyMat.uniforms.glowAmt.value = Lt.glowAmt * fOn;
    sky.starMat.opacity = Lt.stars * 0.9;
    sky.flats[0].mat.color.copy(Lt.flat);
    sky.flats[1].mat.color.copy(Lt.flatFar).multiplyScalar(0.2 + 0.8 * fOn);
    sky.flats[0].lmat.opacity = Lt.city * 0.75 * fOn;
    sky.flats[1].lmat.opacity = Lt.city * 0.55 * fOn;
    sky.poolMat.color.copy(Lt.pool).multiplyScalar(kOn);
    sky.moteMat.uniforms.opacity.value = Lt.motes * 0.6 * kOn;
    sky.moteMat.uniforms.time.value = t;
    hemi.color.copy(Lt.hemiSky);
    hemi.groundColor.copy(Lt.hemiGround);
    hemi.intensity = Lt.hemi * fOn;
    key.color.copy(Lt.key);
    key.intensity = Lt.keyI * kOn;
    const ce = Math.cos(Lt.keyEl);
    key.position.set(Math.sin(Lt.keyAz) * ce * 45, Math.sin(Lt.keyEl) * 45, Math.cos(Lt.keyAz) * ce * 45);
    porch.intensity = Lt.porch * pOn;
    yard.animated.glass.color.copy(glass).multiplyScalar(Lt.window * pOn);
    yard.animated.bulb.material.color.setScalar(0.25 + 0.75 * pOn * clamp(Lt.porch / 9));
    spot.intensity = S.spot[2];
    spot.position.set(S.spot[0] + 1.6, 12, S.spot[1] + 4.5);
    spot.target.position.set(S.spot[0], 0.9, S.spot[1]);
    gateLight.intensity = glory * 360;
    sky.glowMat.opacity = glory * 0.85;
    sky.rayMat.opacity = glory * 0.22;
    renderer.toneMappingExposure = Lt.exposure;

    // ---- small living things ----
    if (!calm) {
      yard.animated.swing.rotation.z = Math.sin(t * 1.25) * 0.16;
      yard.animated.swing.rotation.x = Math.cos(t * 0.9) * 0.07;
      yard.animated.canopy.rotation.z = Math.sin(t * 0.5) * 0.012;
      yard.animated.canopy.rotation.x = Math.cos(t * 0.37) * 0.01;
    }
    const c = S.chalk;
    yard.animated.chalk.lines.forEach((l, n) => (l.scale.x = Math.max(0.0001, clamp(c * 4.6 - n))));
    yard.animated.chalk.bases.forEach((b, n) => b.scale.setScalar(Math.max(0.0001, clamp((c * 4.6 - n - 0.2) * 3))));

    // ---- camera ----
    pointer.sx = lerp(pointer.sx, pointer.x, 1 - Math.exp(-dt * 3));
    pointer.sy = lerp(pointer.sy, pointer.y, 1 - Math.exp(-dt * 3));
    let cam = S.cam;
    if (params.intro < 1) cam = mix(overture, cam, easeInOutCubic(params.intro), camState);
    if (params.walk > 0) {
      const k = 1 - Math.exp(-dt * 7);
      walkCam.az = lerp(walkCam.az, walkTarget.az, k);
      walkCam.el = lerp(walkCam.el, walkTarget.el, k);
      walkCam.d = lerp(walkCam.d, walkTarget.d, k);
      cam = mix(cam, walkCam, easeInOutCubic(params.walk), camState);
    }
    const free = 1 - params.walk;
    const drift = calm ? 0 : 1;
    const az = cam.az + (pointer.sx * 0.045 + Math.sin(t * 0.21) * 0.012 * drift) * free;
    const el = clamp(cam.el + (-pointer.sy * 0.022 + Math.sin(t * 0.17) * 0.006 * drift) * free, 0.03, 1.45);
    const d = cam.d * (size.portrait ? 1.32 : 1);
    const cel = Math.cos(el);
    camera.position.set(cam.t[0] + Math.sin(az) * cel * d, cam.t[1] + Math.sin(el) * d, cam.t[2] + Math.cos(az) * cel * d);
    v.set(cam.t[0], cam.t[1], cam.t[2]);
    camera.lookAt(v);
    const shiftX = size.portrait ? 0 : -S.pan * 0.19 * free * params.intro;
    const shiftY = (size.portrait ? 0.17 * Math.abs(S.side) + S.lift * 0.6 : S.lift) * free * params.intro;
    camera.setViewOffset(size.w, size.h, -shiftX * size.w, shiftY * size.h, size.w, size.h);
    sky.glowA.lookAt(camera.position);

    renderer.render(scene, camera);

    // ---- labels ----
    const near = Math.round(idx);
    const showLabels = shots[near].labels && Math.abs(idx - near) < 0.32 && params.walk < 0.01;
    for (const k in labels) {
      const el2 = labels[k];
      const on = showLabels && cast.labelPosition(k, camera, out);
      if (on) {
        el2.style.transform = `translate3d(${((out.x + 1) / 2) * size.w}px, ${((1 - out.y) / 2) * size.h}px, 0) translate(-50%, -100%)`;
        el2.classList.add('is-on');
      } else el2.classList.remove('is-on');
    }
  }

  let raf = 0;
  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    frame(dt);
    raf = requestAnimationFrame(loop);
  }
  function start() {
    cancelAnimationFrame(raf);
    last = performance.now();
    raf = requestAnimationFrame(loop);
  }
  document.addEventListener('visibilitychange', () => (document.hidden ? cancelAnimationFrame(raf) : start()));
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  });

  // ---- free camera for "Walk the yard" ----
  let drag = null;
  canvas.addEventListener('pointerdown', (e) => {
    if (params.walk < 0.5) return;
    drag = { x: e.clientX, y: e.clientY, az: walkTarget.az, el: walkTarget.el };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    walkTarget.az = drag.az - (e.clientX - drag.x) * 0.006;
    walkTarget.el = clamp(drag.el + (e.clientY - drag.y) * 0.004, 0.06, 1.3);
  });
  const release = () => (drag = null);
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (params.walk < 0.5) return;
      e.preventDefault();
      walkTarget.d = clamp(walkTarget.d * (1 + e.deltaY * 0.001), 7, 40);
    },
    { passive: false }
  );
  function nudge(daz, del, dd) {
    walkTarget.az += daz;
    walkTarget.el = clamp(walkTarget.el + del, 0.06, 1.3);
    walkTarget.d = clamp(walkTarget.d * dd, 7, 40);
  }
  function enterWalk() {
    walkTarget.az = walkCam.az = 2.9;
    walkTarget.el = walkCam.el = 0.2;
    walkTarget.d = walkCam.d = 15;
    walkTarget.az = 0.6;
    walkTarget.el = 0.32;
    walkTarget.d = 24;
  }

  resize();
  window.addEventListener('resize', resize);

  return {
    params,
    state,
    shots,
    count: fence.count,
    start,
    resize,
    nudge,
    enterWalk,
    setIndex: (n) => (state.target = n),
    jump: (n) => (state.target = state.index = n),
    renderOnce: () => frame(0.016),
  };
}
