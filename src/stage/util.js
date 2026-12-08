import * as THREE from 'three';
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import sunsetExr from '@pmndrs/assets/hdri/sunset.exr.js';

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => t * t * t * (t * (t * 6 - 15) + 10);
export const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
export const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOutBack = (t, s = 1.5) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
export function easeOutBounce(t) {
  const n = 7.5625;
  const d = 2.75;
  if (t < 1 / d) return n * t * t;
  if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
  if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
  return n * (t -= 2.625 / d) * t + 0.984375;
}

// Small seeded generator so the yard is identical on every visit.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const col = (hex) => new THREE.Color(hex);

// Blend two state trees (numbers, colours, arrays, nested objects) into `out`.
export function mix(a, b, t, out = {}) {
  for (const k in a) {
    const va = a[k];
    const vb = b[k] === undefined ? va : b[k];
    if (typeof va === 'number') out[k] = lerp(va, vb, t);
    else if (va && va.isColor) out[k] = (out[k] && out[k].isColor ? out[k] : new THREE.Color()).copy(va).lerp(vb, t);
    else if (Array.isArray(va)) out[k] = va.map((x, i) => lerp(x, vb[i], t));
    else if (va && typeof va === 'object') out[k] = mix(va, vb, t, out[k] || {});
    else out[k] = t < 0.5 ? va : vb;
  }
  return out;
}

export function canvasTexture(w, h, draw, srgb = true) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// ---------------------------------------------------------------------------
// Assets: photographed pine and brick, plus an HDRI sky for image-based light.
// ---------------------------------------------------------------------------
export const assets = {};

export async function loadAssets(renderer, onProgress = () => {}) {
  const loader = new THREE.TextureLoader();
  const files = {
    brick: ['brick_diffuse.jpg', true],
    brickBump: ['brick_bump.jpg', false],
    brickRough: ['brick_roughness.jpg', false],
    wood: ['hardwood2_diffuse.jpg', true],
    woodBump: ['hardwood2_bump.jpg', false],
    woodRough: ['hardwood2_roughness.jpg', false],
  };
  const names = Object.keys(files);
  let done = 0;
  const tick = () => onProgress(++done / (names.length + 1));
  await Promise.all(
    names.map(async (k) => {
      const [file, srgb] = files[k];
      const t = await loader.loadAsync(`/textures/${file}`);
      if (srgb) t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = 8;
      assets[k] = t;
      tick();
    })
  );
  const exr = await new EXRLoader().loadAsync(sunsetExr);
  exr.mapping = THREE.EquirectangularReflectionMapping;
  const pmrem = new THREE.PMREMGenerator(renderer);
  assets.env = pmrem.fromEquirectangular(exr).texture;
  exr.dispose();
  pmrem.dispose();
  tick();
  assets.dirt = dirtTextures();
  assets.bark = barkTextures();
}

// Value noise, for surfaces nobody photographed.
function noiseField(size, seed, octaves = 5) {
  const rand = rng(seed);
  const out = new Float32Array(size * size);
  let amp = 1;
  let total = 0;
  for (let o = 0; o < octaves; o++) {
    const cells = 4 << o;
    const grid = new Float32Array(cells * cells);
    for (let i = 0; i < grid.length; i++) grid[i] = rand();
    for (let y = 0; y < size; y++) {
      const gy = (y / size) * cells;
      const y0 = Math.floor(gy) % cells;
      const y1 = (y0 + 1) % cells;
      const fy = smooth(gy - Math.floor(gy));
      for (let x = 0; x < size; x++) {
        const gx = (x / size) * cells;
        const x0 = Math.floor(gx) % cells;
        const x1 = (x0 + 1) % cells;
        const fx = smooth(gx - Math.floor(gx));
        const a = lerp(grid[y0 * cells + x0], grid[y0 * cells + x1], fx);
        const b = lerp(grid[y1 * cells + x0], grid[y1 * cells + x1], fx);
        out[y * size + x] += lerp(a, b, fy) * amp;
      }
    }
    total += amp;
    amp *= 0.55;
  }
  for (let i = 0; i < out.length; i++) out[i] /= total;
  return out;
}

function fieldTextures(size, field, shade, bumpGain = 1) {
  const map = canvasTexture(size, size, (g) => {
    const img = g.createImageData(size, size);
    for (let i = 0; i < field.length; i++) {
      const [r, gg, b] = shade(field[i], i);
      img.data[i * 4] = r;
      img.data[i * 4 + 1] = gg;
      img.data[i * 4 + 2] = b;
      img.data[i * 4 + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  });
  const bump = canvasTexture(
    size,
    size,
    (g) => {
      const img = g.createImageData(size, size);
      for (let i = 0; i < field.length; i++) {
        const v = clamp((field[i] - 0.5) * bumpGain + 0.5) * 255;
        img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v;
        img.data[i * 4 + 3] = 255;
      }
      g.putImageData(img, 0, 0);
    },
    false
  );
  map.wrapS = map.wrapT = bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  return { map, bump };
}

function dirtTextures() {
  const size = 512;
  const coarse = noiseField(size, 21, 5);
  const fine = noiseField(size, 77, 7);
  const rand = rng(5);
  const speck = new Float32Array(size * size).map(() => rand());
  const field = coarse.map((v, i) => v * 0.6 + fine[i] * 0.4);
  return fieldTextures(
    size,
    field,
    (v, i) => {
      const s = speck[i] > 0.985 ? 1.25 : speck[i] < 0.02 ? 0.72 : 1;
      const k = (0.62 + v * 0.7) * s;
      return [Math.min(255, 150 * k), Math.min(255, 112 * k), Math.min(255, 84 * k)];
    },
    2.2
  );
}

function barkTextures() {
  const size = 256;
  const n = noiseField(size, 9, 5);
  const field = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const warp = n[y * size + x] * 5;
      field[y * size + x] = 0.5 + 0.5 * Math.sin(x * 0.42 + warp * 6) * (0.6 + 0.4 * n[((y * 3) % size) * size + x]);
    }
  }
  return fieldTextures(size, field, (v) => {
    const k = 0.55 + v * 0.6;
    return [92 * k, 66 * k, 48 * k];
  });
}

// ---------------------------------------------------------------------------
// Materials and primitives
// ---------------------------------------------------------------------------
export function mat(color, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0, ...extra });
}

// Painted or raw timber. `tint` multiplies the pine photograph.
const woodCache = new Map();
export function wood(tint = '#ffffff', rough = 1) {
  const key = `${tint}|${rough}`;
  if (!woodCache.has(key)) {
    woodCache.set(
      key,
      new THREE.MeshStandardMaterial({
        color: tint,
        map: assets.wood,
        bumpMap: assets.woodBump,
        bumpScale: 0.6,
        roughnessMap: assets.woodRough,
        roughness: rough,
      })
    );
  }
  return woodCache.get(key);
}

// A box with softened edges, for anything that is not a sawn board.
export function box(w, h, d, material, x = 0, y = 0, z = 0, radius) {
  const r = radius === undefined ? Math.min(0.02, Math.min(w, h, d) * 0.22) : radius;
  const geo = r > 0.001 ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

// A sawn board. Each face is mapped onto a single plank of the pine photograph,
// with the grain running along the board's longest side.
const ROWS = 8;
const GRAIN = 0.2; // texture widths per metre
let boardSeed = rng(404);
export function board(w, h, d, material, x = 0, y = 0, z = 0) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const uv = geo.attributes.uv;
  const dims = [
    [d, h],
    [d, h],
    [w, d],
    [w, d],
    [w, h],
    [w, h],
  ];
  const row = Math.floor(boardSeed() * ROWS);
  const off = boardSeed();
  for (let f = 0; f < 6; f++) {
    const [a, b] = dims[f];
    const along = a >= b;
    const length = along ? a : b;
    for (let v = 0; v < 4; v++) {
      const i = f * 4 + v;
      const s = uv.getX(i);
      const t = uv.getY(i);
      const u = (along ? s : t) * length * GRAIN + off;
      const band = (along ? t : s) * 0.84 + 0.08;
      uv.setXY(i, u, (row + band) / ROWS);
    }
  }
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
