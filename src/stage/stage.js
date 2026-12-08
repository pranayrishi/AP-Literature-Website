import * as THREE from 'three';
import { EffectComposer, RenderPass, EffectPass, DepthOfFieldEffect, BloomEffect, ToneMappingEffect, ToneMappingMode, SMAAEffect, SMAAPreset } from 'postprocessing';
import { N8AOPostPass } from 'n8ao';
import { clamp, lerp, mix, easeInOutCubic, loadAssets, assets } from './util.js';
import { buildYard } from './yard.js';
import { buildFence, GATE } from './fence.js';
import { buildFigures } from './figures.js';
import { buildSky } from './sky.js';
import { shots, overture } from './shots.js';

const pick = (s) => ({
  cam: s.cam,
  L: s.L,
  side: s.side,
  build: s.build,
  spot: s.spot,
  chalk: s.chalk,
  dim: s.dim,
  lift: s.lift || 0,
  pan: s.pan === undefined ? s.side : s.pan,
});

export async function createStage(canvas, { labelRoot, calm = false, quality, onBoards = () => {}, onProgress = () => {} } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false, depth: false });
  const coarse = matchMedia('(pointer: coarse)').matches;
  let tier = quality || (coarse ? 'low' : 'high');
  const maxRatio = () => (tier === 'high' ? 1.5 : 1.25);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxRatio()));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  await loadAssets(renderer, onProgress);

  const scene = new THREE.Scene();
  scene.environment = assets.env;
  scene.environmentRotation.y = 2.4;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 600);

  const yard = buildYard();
  const fence = buildFence();
  const cast = buildFigures();
  const sky = buildSky();
  scene.add(sky.group, yard.group, fence.group, cast.group);

  // ---- lighting rig ----
  const hemi = new THREE.HemisphereLight('#ffffff', '#000000', 1);
  const key = new THREE.DirectionalLight('#ffffff', 1);
  key.castShadow = true;
  const shadowSize = tier === 'high' ? 4096 : 2048;
  key.shadow.mapSize.set(shadowSize, shadowSize);
  Object.assign(key.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 90 });
  key.shadow.bias = -0.0003;
  key.shadow.normalBias = 0.035;
  key.shadow.radius = 4;
  const porch = new THREE.PointLight('#ffb35c', 0, 16, 1.7);
  porch.position.set(0.65, 2.9, -3.3);
  const spot = new THREE.SpotLight('#fff0d2', 0, 40, 0.3, 0.55, 1.3);
  const gateLight = new THREE.SpotLight('#ffe7b8', 0, 60, 0.62, 0.9, 1.1);
  gateLight.position.set((GATE.x0 + GATE.x1) / 2, 3.4, GATE.z + 9);
  gateLight.target.position.set(1.2, 0.4, -1);
  scene.add(hemi, key, key.target, porch, spot, spot.target, gateLight, gateLight.target);

  // The follow spot's beam, visible in the dust.
  const beamMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: { strength: { value: 0 }, color: { value: new THREE.Color('#fff0d2') } },
    vertexShader: /* glsl */ `
      varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float strength; uniform vec3 color;
      varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main() {
        float y = clamp(vUv.y, 0.0, 1.0);
        float edge = pow(clamp(abs(dot(normalize(vN), normalize(vV))), 0.0001, 1.0), 1.6);
        float along = pow(y + 0.0001, 1.4) * smoothstep(0.0, 0.12, y);
        float a = clamp(edge * along * strength, 0.0, 1.0);
        gl_FragColor = vec4(color * a, a);
      }`,
  });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 2.3, 1, 40, 1, true), beamMat);
  beam.geometry.translate(0, -0.5, 0);
  scene.add(beam);

  // ---- post-processing: occlusion, focus, bloom, grade ----
  const composer = new EffectComposer(renderer, { frameBufferType: THREE.HalfFloatType, multisampling: 0 });
  composer.addPass(new RenderPass(scene, camera));
  const ao = new N8AOPostPass(scene, camera, 1, 1);
  Object.assign(ao.configuration, { aoRadius: 1.1, distanceFalloff: 1, intensity: 2.6, halfRes: true, aoSamples: 12, denoiseSamples: 6, denoiseRadius: 10, gammaCorrection: false });
  ao.configuration.color = new THREE.Color('#150d16');
  composer.addPass(ao);
  const dof = new DepthOfFieldEffect(camera, { focusDistance: 12, focusRange: 6, bokehScale: 3.6, resolutionScale: 0.5 });
  dof.target = new THREE.Vector3();
  const dofPass = new EffectPass(camera, dof);
  composer.addPass(dofPass);
  const bloom = new BloomEffect({ luminanceThreshold: 0.92, luminanceSmoothing: 0.25, intensity: 0.75, mipmapBlur: true, radius: 0.72 });
  composer.addPass(new EffectPass(camera, bloom, new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC })));
  composer.addPass(new EffectPass(camera, new SMAAEffect({ preset: SMAAPreset.MEDIUM })));
  function applyTier() {
    ao.enabled = tier === 'high';
    dofPass.enabled = tier === 'high';
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxRatio()));
  }
  applyTier();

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

  // One caption that follows whoever is speaking.
  const speech = { who: null };
  let bubble = null;
  if (labelRoot) {
    bubble = document.createElement('p');
    bubble.className = 'bubble';
    bubble.innerHTML = '<span class="bubble__who"></span><span class="bubble__text"></span>';
    labelRoot.appendChild(bubble);
  }
  function speak(who, text) {
    speech.who = who || null;
    cast.setSpeaker(speech.who);
    if (bubble && who) {
      bubble.firstChild.textContent = cast.names[who];
      bubble.lastChild.textContent = text;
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

  const state = { index: 0, target: 0, hung: 0, dim: 0, side: 0, time: 0, glory: 0, trauma: 0 };
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  const finaleIndex = shots.findIndex((s) => s.key === 'finale');
  const numeric = shots.map(pick);
  const scratchA = {};
  const scratchB = {};
  const blended = {};
  const camState = {};
  const v = new THREE.Vector3();
  const up = new THREE.Vector3(0, -1, 0);
  const out = { x: 0, y: 0 };
  const glass = new THREE.Color('#ffd9a0');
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
    composer.setSize(w, h, false);
    ao.setSize(w * renderer.getPixelRatio(), h * renderer.getPixelRatio());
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
      const upward = hung > state.hung;
      onBoards(hung, fence.count, upward);
      if (upward && !calm) state.trauma = Math.min(0.5, state.trauma + 0.16);
      state.hung = hung;
    }
    state.trauma = Math.max(0, state.trauma - dt * 1.2);
    fence.swing(easeInOutCubic(clamp(glory * 1.25)));

    // By 1965 the lumber is gone and something is growing where it lay.
    const cleared = easeInOutCubic(clamp((S.build - 0.955) / 0.035));
    yard.animated.works.position.y = -cleared * 1.5;
    yard.animated.works.visible = cleared < 0.999;
    yard.animated.garden.visible = cleared > 0.5;
    yard.animated.garden.scale.y = Math.max(0.001, clamp((cleared - 0.5) * 2));

    // ---- cast ----
    const dance = clamp((glory - 0.25) * 2) * (idx > finaleIndex - 0.5 ? 1 : 0);
    cast.update(shots[i].cast, shots[i + 1].cast, easeInOutCubic(f), t, dt, dance, calm);
    yard.animated.door.rotation.y = lerp(yard.animated.door.rotation.y, -cast.doorOpen * 1.5, 1 - Math.exp(-dt * 8));
    yard.animated.bat.visible = !cast.batInHand;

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
    sky.flats[0].lmat.opacity = Lt.city * 0.9 * fOn;
    sky.flats[1].lmat.opacity = Lt.city * 0.7 * fOn;
    sky.poolMat.color.copy(Lt.pool).multiplyScalar(kOn);
    sky.moteMat.uniforms.opacity.value = Lt.motes * 0.6 * kOn;
    sky.moteMat.uniforms.time.value = t;
    scene.environmentIntensity = Lt.env * fOn;
    hemi.color.copy(Lt.hemiSky);
    hemi.groundColor.copy(Lt.hemiGround);
    hemi.intensity = Lt.hemi * fOn;
    key.color.copy(Lt.key);
    key.intensity = Lt.keyI * kOn;
    const ce = Math.cos(Lt.keyEl);
    key.position.set(Math.sin(Lt.keyAz) * ce * 45, Math.sin(Lt.keyEl) * 45, Math.cos(Lt.keyAz) * ce * 45);
    porch.intensity = Lt.porch * pOn;
    yard.animated.glass.color.copy(glass).multiplyScalar(Lt.window * pOn * 1.9);
    yard.animated.bulb.material.color.setScalar((0.25 + 0.75 * pOn * clamp(Lt.porch / 9)) * 3);
    const sI = S.spot[2];
    spot.intensity = sI;
    spot.position.set(S.spot[0] + 1.6, 12, S.spot[1] + 4.5);
    spot.target.position.set(S.spot[0], 0.9, S.spot[1]);
    beam.visible = sI > 1;
    if (beam.visible) {
      beam.position.copy(spot.position);
      v.set(S.spot[0], 0, S.spot[1]).sub(spot.position);
      beam.scale.set(1, v.length(), 1);
      beam.quaternion.setFromUnitVectors(up, v.normalize());
      beamMat.uniforms.strength.value = clamp(sI / 260) * 0.2;
    }
    gateLight.intensity = glory * 60;
    sky.glowMat.opacity = glory * 0.06;
    sky.rayMat.opacity = glory * 0.3;
    renderer.toneMappingExposure = Lt.exposure;

    // ---- small living things ----
    if (!calm) {
      yard.animated.swing.rotation.z = Math.sin(t * 1.25) * 0.16;
      yard.animated.swing.rotation.x = Math.cos(t * 0.9) * 0.07;
      yard.animated.canopy.rotation.z = Math.sin(t * 0.5) * 0.012;
      yard.animated.canopy.rotation.x = Math.cos(t * 0.37) * 0.01;
      yard.animated.cloths.forEach((c) => (c.rotation.x = Math.sin(t * 1.1 + c.userData.phase) * 0.09 + 0.03));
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
    // A dropped board gives the camera the smallest knock.
    const shake = state.trauma * state.trauma;
    const az = cam.az + (pointer.sx * 0.045 + Math.sin(t * 0.21) * 0.012 * drift) * free + Math.sin(t * 47) * shake * 0.012;
    const el = clamp(cam.el + (-pointer.sy * 0.022 + Math.sin(t * 0.17) * 0.006 * drift) * free + Math.sin(t * 61 + 1) * shake * 0.01, 0.03, 1.45);
    const d = cam.d * (size.portrait ? 1.32 : 1);
    const cel = Math.cos(el);
    camera.position.set(cam.t[0] + Math.sin(az) * cel * d, cam.t[1] + Math.sin(el) * d, cam.t[2] + Math.cos(az) * cel * d);
    v.set(cam.t[0], cam.t[1], cam.t[2]);
    camera.lookAt(v);
    const shiftX = size.portrait ? 0 : -S.pan * 0.19 * free * params.intro;
    const shiftY = (size.portrait ? 0.17 * Math.abs(S.side) + S.lift * 0.6 : S.lift) * free * params.intro;
    camera.setViewOffset(size.w, size.h, -shiftX * size.w, shiftY * size.h, size.w, size.h);
    sky.glowA.lookAt(camera.position);

    // Focus sits on the subject; the further the camera, the more it reads as a miniature.
    dof.target.copy(v);
    dof.cocMaterial.focusRange = d * 0.3 + 1.2;
    dof.bokehScale = lerp(3.8, 2.2, params.walk);

    composer.render(dt);

    // ---- labels and the speech caption ----
    const near = Math.round(idx);
    const showLabels = !speech.who && shots[near].labels && Math.abs(idx - near) < 0.32 && params.walk < 0.01;
    if (bubble) {
      const on = speech.who && cast.labelPosition(speech.who, camera, out, 0.3);
      if (on) {
        const bx = clamp(((out.x + 1) / 2) * size.w, 170, size.w - 170);
        const by = Math.max(150, ((1 - out.y) / 2) * size.h);
        bubble.style.transform = `translate3d(${bx}px, ${by}px, 0) translate(-50%, -100%)`;
        bubble.classList.add('is-on');
      } else bubble.classList.remove('is-on');
    }
    for (const k in labels) {
      const el2 = labels[k];
      const on = showLabels && cast.labelPosition(k, camera, out);
      if (on) {
        el2.style.transform = `translate3d(${((out.x + 1) / 2) * size.w}px, ${((1 - out.y) / 2) * size.h}px, 0) translate(-50%, -100%)`;
        el2.classList.add('is-on');
      } else el2.classList.remove('is-on');
    }
  }

  // ---- loop, with a quality step-down for machines that struggle ----
  let raf = 0;
  let last = performance.now();
  let sampled = 0;
  let slow = 0;
  function loop(now) {
    const raw = (now - last) / 1000;
    const dt = Math.min(0.05, raw);
    last = now;
    frame(dt);
    if (!quality && tier === 'high' && params.intro >= 1 && sampled < 150) {
      sampled++;
      if (raw > 0.034) slow++;
      if (sampled === 150 && slow > 70) {
        tier = 'low';
        applyTier();
        resize();
      }
    }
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
    walkCam.az = 0.1;
    walkCam.el = 0.17;
    walkCam.d = 13;
    walkTarget.az = 0.6;
    walkTarget.el = 0.32;
    walkTarget.d = 24;
  }

  resize();
  window.addEventListener('resize', resize);

  // Compile every shader behind the curtain so nothing stalls mid-scroll.
  const hidden = [];
  cast.group.traverse((o) => {
    if (o !== cast.group && !o.visible) {
      hidden.push(o);
      o.visible = true;
    }
  });
  yard.animated.garden.visible = true;
  try {
    await renderer.compileAsync(scene, camera);
  } catch (err) {
    renderer.compile(scene, camera);
  }
  hidden.forEach((o) => (o.visible = false));
  yard.animated.garden.visible = false;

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
    speak,
    debug: { ao, dofPass, dof, bloom, composer, renderer, scene, camera, spot, beam },
  };
}
