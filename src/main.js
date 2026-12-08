import '@fontsource-variable/big-shoulders-display';
import '@fontsource-variable/fraunces/opsz.css';
import '@fontsource-variable/fraunces/opsz-italic.css';
import './styles/main.css';

import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

import * as C from './content.js';
import { render, renderProgram } from './render.js';
import { createStage } from './stage/stage.js';
import { createAudio } from './audio.js';
import { clamp, easeInOutCubic } from './stage/util.js';

gsap.registerPlugin(SplitText);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const query = new URLSearchParams(location.search);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const body = document.body;
document.documentElement.classList.add('js');
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

// ---------------------------------------------------------------------------
// Build the page from the content file
// ---------------------------------------------------------------------------
render($('#script'));
renderProgram($('.program__body'));
$$('.scene').forEach((scene) => $$('.r', scene).forEach((el, i) => el.style.setProperty('--i', Math.min(i, 9))));
$$('.program__list li').forEach((li, i) => li.style.setProperty('--i', i));
$('.walk__hint').textContent = C.finale.walkHint;
$('[data-action="leave-walk"]').textContent = C.finale.leaveWalk;

const sections = $$('.scene');
const keys = sections.map((s) => s.dataset.key);
const at = (key) => keys.indexOf(key);

// ---------------------------------------------------------------------------
// The stage
// ---------------------------------------------------------------------------
const audio = createAudio();
const countEl = $('.board__count b');
let stage;
const tallyEl = $('.curtain__count b');
try {
  stage = await createStage($('#stage'), {
    labelRoot: $('#labels'),
    calm,
    quality: query.get('q') || undefined,
    onProgress: (p) => (tallyEl.textContent = String(Math.round(p * 100)).padStart(3, '0')),
    onBoards(hung, total, up) {
      countEl.textContent = String(hung).padStart(3, '0');
      if (up && body.classList.contains('is-live')) audio.hammer(0.7 + Math.random() * 0.5);
    },
  });
} catch (err) {
  console.warn('WebGL is unavailable; showing the text without the yard.', err);
  document.documentElement.classList.add('no-webgl');
  stage = {
    params: { intro: 1, lights: [1, 1, 1], side: 0, gate: 0, walk: 0 },
    state: { index: 0, dim: 0.3, side: 0, glory: 0 },
    count: 0,
    start() {},
    setIndex() {},
    jump() {},
    nudge() {},
    enterWalk() {},
    speak() {},
  };
}
window.__stage = stage;
const P = stage.params;
$('.board__of').textContent = stage.count ? `/ ${stage.count}` : '';

// ---------------------------------------------------------------------------
// Scroll: smoothing, and the mapping from scroll position to shot number
// ---------------------------------------------------------------------------
const lenis = calm ? null : new Lenis({ lerp: 0.11, wheelMultiplier: 0.9 });
if (lenis) {
  lenis.stop();
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const scrollTo = (y, duration = 1.8) => (lenis ? lenis.scrollTo(y, { duration, easing: easeInOutCubic, force: true }) : window.scrollTo(0, y));

let vh = window.innerHeight;
let bounds = [];
function measure() {
  vh = window.innerHeight;
  bounds = sections.slice(1).map((s) => s.offsetTop - vh * 0.5);
}
function indexAt(y) {
  const w = vh * 0.9;
  let n = 0;
  for (const b of bounds) n += easeInOutCubic(clamp((y - b + w / 2) / w));
  return n;
}
function sectionY(el) {
  if (el === sections[0]) return 0;
  const inner = el.firstElementChild;
  return el.offsetTop + inner.offsetTop - vh * 0.2;
}
measure();
window.addEventListener('resize', measure);
new ResizeObserver(measure).observe($('#script'));

// ---------------------------------------------------------------------------
// Scoreboard
// ---------------------------------------------------------------------------
const inningList = $('.board__innings');
inningList.innerHTML = C.innings
  .map((i) => `<li><button type="button" data-inning="${i.n}" aria-label="Inning ${i.n}: ${i.name}">${i.n}</button></li>`)
  .join('');
const inningBtns = $$('button', inningList);
const nowEl = $('.board__now');
const lamps = $$('.lamps i');
const lampsEl = $('.lamps');
const strikeAt = ['ev-strike1', 'ev-strike2', 'ev-strike3'].map(at);
const finaleAt = at('finale');
const bothAt = at('fence-both');
let shownInning = -1;
let shownStrikes = -1;

function goInning(n) {
  const el = sections.find((s) => Number(s.dataset.inning) === n);
  if (el) scrollTo(sectionY(el), 2.2);
}
inningList.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b) goInning(Number(b.dataset.inning));
});

function updateBoard(idx) {
  const inning = Number(sections[Math.round(idx)].dataset.inning);
  if (inning !== shownInning) {
    shownInning = inning;
    inningBtns.forEach((b) => {
      const n = Number(b.dataset.inning);
      b.classList.toggle('is-now', n === inning);
      b.classList.toggle('is-past', n < inning);
      if (n === inning) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
    });
    nowEl.textContent = inning === 0 ? '–' : inning > 9 ? 'X' : `${inning}/9`;
  }
  let strikes = 0;
  if (idx < finaleAt - 0.45) strikeAt.forEach((s) => (strikes += idx >= s - 0.3 ? 1 : 0));
  if (strikes !== shownStrikes) {
    if (strikes > shownStrikes && shownStrikes >= 0) audio.lamp();
    shownStrikes = strikes;
    lamps.forEach((l, i) => l.classList.toggle('is-on', i < strikes));
    lampsEl.setAttribute('aria-label', strikes === 0 ? 'No strikes' : `${strikes} ${strikes === 1 ? 'strike' : 'strikes'}`);
  }
}

// ---------------------------------------------------------------------------
// Reveals
// ---------------------------------------------------------------------------
const narrated = new Set(['question', 'thesis', 'ev-pitch', 'ev-strike1', 'ev-strike2', 'ev-strike3', 'cory', 'gabriel', 'rose', 'troy', 'craft-language', 'craft-directions', 'craft-setting', 'fence-inside', 'world', 'frq', 'reflection', 'finale']);
const splits = new Map();
function revealHeading(h) {
  if (calm) return;
  let split = splits.get(h);
  if (!split) {
    split = SplitText.create(h, { type: 'lines', mask: 'lines', linesClass: 'line', autoSplit: true });
    splits.set(h, split);
  }
  gsap.fromTo(split.lines, { yPercent: 108 }, { yPercent: 0, duration: 1.05, ease: 'power4.out', stagger: 0.09, overwrite: true });
}
function watchScenes() {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        const el = e.target;
        if (e.isIntersecting && !el.classList.contains('is-in')) {
          el.classList.add('is-in', 'was-in');
          $$('.h', el).forEach(revealHeading);
          // With sound on, the narrator reads the stage direction as the scene arrives.
          if (narrated.has(el.dataset.key) && body.classList.contains('is-live')) audio.say(`dir-${el.dataset.key}`, { delay: 500, volume: 0.9 });
        } else if (!e.isIntersecting) {
          el.classList.remove('is-in');
          if (playing && el.contains(playing.btn)) stopExchange();
        }
      });
    },
    { rootMargin: '-38% 0px -38% 0px' }
  );
  sections.slice(1).forEach((s) => io.observe(s));
}

// ---------------------------------------------------------------------------
// The frame loop for everything that is not WebGL
// ---------------------------------------------------------------------------
const root = document.documentElement.style;
let portrait = window.innerWidth < 821;
window.addEventListener('resize', () => (portrait = window.innerWidth < 821));
let sideReset = false;

gsap.ticker.add(() => {
  const idx = indexAt(window.scrollY);
  stage.setIndex(idx);
  const s = stage.state;
  const lit = P.intro;
  if (portrait) {
    root.setProperty('--scrim-l', (Math.abs(s.side) * lit).toFixed(3));
    root.setProperty('--scrim-r', '0');
  } else {
    root.setProperty('--scrim-l', (clamp(-s.side) * lit).toFixed(3));
    root.setProperty('--scrim-r', (clamp(s.side) * lit).toFixed(3));
  }
  root.setProperty('--scrim-c', (s.dim * lit).toFixed(3));
  updateBoard(clamp(idx, 0, sections.length - 1));

  // Step off the fence line when the visitor leaves that scene.
  if (Math.abs(idx - bothAt) > 0.6 && P.side !== 0 && !sideReset) {
    sideReset = true;
    setSide(0, 0.8);
  }
  // Scrolling back above the finale shuts the gate again.
  if (gateOpen && idx < finaleAt - 0.9) closeGate();
});

// ---------------------------------------------------------------------------
// Inning 6: which side of the fence
// ---------------------------------------------------------------------------
const sideBtns = $$('.sides .btn');
const sideNow = $('.sides__now');
const sideText = {
  '-1': `You are inside the yard. The fence is ${C.fence.sides[0].name.toLowerCase()}.`,
  1: `You are outside it. The fence is a ${C.fence.sides[1].name.toLowerCase()}.`,
  0: sideNow.dataset.default,
};
function setSide(v, duration = 1.9) {
  gsap.to(P, { side: v, duration: calm ? 0.01 : duration, ease: 'power2.inOut', overwrite: true });
  sideBtns.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.side) === v)));
  sideNow.textContent = `(${sideText[v]})`;
}
sideBtns.forEach((b) =>
  b.addEventListener('click', () => {
    const v = Number(b.dataset.side);
    sideReset = false;
    setSide(b.getAttribute('aria-pressed') === 'true' ? 0 : v);
  })
);

// ---------------------------------------------------------------------------
// Extra innings: hold to open the gate
// ---------------------------------------------------------------------------
const finaleEl = $('#finale');
const hold = $('.hold');
const holdLabel = $('.hold__label');
const flash = $('.flash');
const holdState = { p: 0 };
let gateOpen = false;
let holdTween = null;
const paintHold = () => hold.style.setProperty('--p', holdState.p.toFixed(3));

function openGate() {
  if (gateOpen) return;
  gateOpen = true;
  holdState.p = 1;
  paintHold();
  finaleEl.classList.add('is-open');
  holdLabel.textContent = hold.dataset.done;
  hold.setAttribute('aria-disabled', 'true');
  flash.classList.remove('is-on');
  void flash.offsetWidth;
  if (!calm) flash.classList.add('is-on');
  gsap.to(P, { gate: 1, duration: calm ? 0.01 : 3.6, ease: 'power2.inOut', overwrite: true });
  audio.gates();
  audio.say('closing', { delay: 2600 });
}
function closeGate() {
  gateOpen = false;
  finaleEl.classList.remove('is-open');
  holdLabel.textContent = C.finale.hold;
  hold.removeAttribute('aria-disabled');
  flash.classList.remove('is-on');
  gsap.to(P, { gate: 0, duration: 0.8, overwrite: true });
  gsap.to(holdState, { p: 0, duration: 0.3, onUpdate: paintHold });
}
hold.addEventListener('pointerdown', (e) => {
  if (gateOpen) return;
  hold.setPointerCapture(e.pointerId);
  holdTween = gsap.to(holdState, { p: 1, duration: 1.3 * (1 - holdState.p), ease: 'none', onUpdate: paintHold, onComplete: openGate, overwrite: true });
});
const letGo = () => {
  if (gateOpen || !holdTween) return;
  holdTween = gsap.to(holdState, { p: 0, duration: 0.35, ease: 'power2.out', onUpdate: paintHold, overwrite: true });
};
hold.addEventListener('pointerup', letGo);
hold.addEventListener('pointercancel', letGo);
hold.addEventListener('click', (e) => {
  // Keyboard and assistive tech send a click with no pointer: open at once.
  if (e.detail === 0) openGate();
});
hold.addEventListener('contextmenu', (e) => e.preventDefault());

// ---------------------------------------------------------------------------
// Walk the yard
// ---------------------------------------------------------------------------
const walkEl = $('.walk');
function setWalk(on) {
  body.classList.toggle('is-walking', on);
  walkEl.hidden = !on;
  if (on) {
    lenis?.stop();
    stage.enterWalk();
    $('[data-action="leave-walk"]').focus({ preventScroll: true });
  } else {
    lenis?.start();
    $('[data-action="walk"]').focus({ preventScroll: true });
  }
  if (!lenis) body.style.overflow = on ? 'hidden' : '';
  gsap.to(P, { walk: on ? 1 : 0, duration: calm ? 0.01 : 1.8, ease: 'power2.inOut', overwrite: true });
}
window.addEventListener('keydown', (e) => {
  if (!body.classList.contains('is-walking')) return;
  const step = { ArrowLeft: [-0.18, 0, 1], ArrowRight: [0.18, 0, 1], ArrowUp: [0, 0, 0.88], ArrowDown: [0, 0, 1.14] }[e.key];
  if (step) {
    e.preventDefault();
    stage.nudge(...step);
  }
  if (e.key === 'Escape') setWalk(false);
});

// ---------------------------------------------------------------------------
// Program, sound, and the small actions
// ---------------------------------------------------------------------------
const program = $('.program');
const programBtn = $('.bar [data-action="program"]');
function setProgram(open) {
  programBtn.setAttribute('aria-expanded', String(open));
  if (open) {
    program.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => program.classList.add('is-open')));
    lenis?.stop();
    setTimeout(() => $('.program__list button').focus({ preventScroll: true }), 350);
  } else {
    program.classList.remove('is-open');
    lenis?.start();
    setTimeout(() => (program.hidden = true), calm ? 0 : 720);
    programBtn.focus({ preventScroll: true });
  }
}
$('.program__body').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  setProgram(false);
  goInning(Number(b.dataset.inning));
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && program.classList.contains('is-open')) setProgram(false);
});

// The staged exchanges: each line is spoken, captioned over the speaker, and acted.
let playing = null;
function stopExchange() {
  if (!playing) return;
  const p = playing;
  clearTimeout(p.timer);
  audio.hush();
  stage.speak(null);
  p.btn.classList.remove('is-playing');
  p.btn.textContent = C.exchangeUi.play;
  p.items.forEach((li) => li.classList.remove('is-now'));
  clearTimeout(p.timer);
  playing = null;
}
function playExchange(btn) {
  if (playing && playing.btn === btn) return stopExchange();
  stopExchange();
  const key = btn.dataset.exchange;
  const lines = C.exchanges[key];
  const run = { btn, timer: 0, items: $$('li', btn.closest('.exchange')) };
  playing = run;
  btn.classList.add('is-playing');
  btn.textContent = C.exchangeUi.stop;
  const step = (i) => {
    if (playing !== run) return;
    run.items.forEach((li, n) => li.classList.toggle('is-now', n === i));
    if (i >= lines.length) return stopExchange();
    const [who, text] = lines[i];
    stage.speak(who, text);
    let done = false;
    const next = () => {
      if (done || playing !== run) return;
      done = true;
      clearTimeout(run.timer);
      run.timer = setTimeout(() => step(i + 1), 500);
    };
    audio.say(`ex-${key}-${i + 1}`, { force: true, onEnd: next });
    // If the audio cannot play, the caption still holds for a readable beat.
    run.timer = setTimeout(next, 2200 + text.length * 80);
  };
  step(0);
}
$$('.exchange__btn').forEach((btn) => btn.addEventListener('click', () => playExchange(btn)));

// A character's line plays when asked for, whether or not ambient sound is on.
$$('.say__btn').forEach((btn) =>
  btn.addEventListener('click', () => {
    if (btn.classList.contains('is-playing')) return audio.hush();
    audio.say(`line-${btn.dataset.say}`, {
      force: true,
      onStart: () => btn.classList.add('is-playing'),
      onEnd: () => btn.classList.remove('is-playing'),
    });
  })
);

const soundBtn = $('[data-action="sound"]');
function setSound(on) {
  audio.set(on);
  soundBtn.setAttribute('aria-pressed', String(on));
  soundBtn.textContent = on ? 'Sound on' : 'Sound off';
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  if (action === 'sound') setSound(!audio.isOn());
  if (action === 'program') setProgram(!program.classList.contains('is-open'));
  if (action === 'walk') setWalk(true);
  if (action === 'leave-walk') setWalk(false);
  if (action === 'restart') {
    e.preventDefault();
    scrollTo(0, 3);
  }
});

// ---------------------------------------------------------------------------
// Curtain up
// ---------------------------------------------------------------------------
const curtain = $('.curtain');
const heroTitle = $('.hero__title');
const heroBits = $$('.hero__direction, .hero__sub, .hero__topic, .hero__by');

function live() {
  body.classList.remove('is-loading');
  body.classList.add('is-live');
  lenis?.start();
}

function enter(withSound, instant = false) {
  setSound(withSound);
  if (calm || instant) {
    curtain.remove();
    P.intro = 1;
    P.lights = [1, 1, 1];
    gsap.set(heroBits, { opacity: 1 });
    live();
    return;
  }
  const chars = SplitText.create(heroTitle, { type: 'chars', charsClass: 'char' }).chars;
  const rig = { key: 0, fill: 0, porch: 0 };
  const paint = () => (P.lights = [rig.key, rig.fill, rig.porch]);
  gsap.set(chars, { yPercent: -125, rotation: (i) => [-9, 7, -5, 8, -7, 6][i % 6] });

  const tl = gsap.timeline({ onUpdate: paint });
  window.__intro = tl;
  tl.to(curtain, { autoAlpha: 0, duration: 1.6, ease: 'power2.out', onComplete: () => curtain.remove() }, 0)
    // Three cues: key, fill, porch bulb.
    .to(rig, { key: 0.75, duration: 0.07 }, 0.45)
    .to(rig, { key: 0.25, duration: 0.07 })
    .to(rig, { key: 1, duration: 0.7, ease: 'power2.out' })
    .to(rig, { fill: 1, duration: 1.6, ease: 'power2.inOut' }, 1.15)
    .to(rig, { porch: 0.9, duration: 0.05 }, 2.3)
    .to(rig, { porch: 0.15, duration: 0.06 })
    .to(rig, { porch: 1, duration: 0.35, ease: 'power2.out' })
    // The crane down into the yard.
    .to(P, { intro: 1, duration: 4.4, ease: 'power3.inOut' }, 0.25)
    // The title lands like dropped lumber.
    .to(chars, { yPercent: 0, rotation: 0, duration: 1.05, ease: 'bounce.out', stagger: 0.09 }, 2.6)
    .add(() => audio.say('dir-hero', { volume: 0.9 }), 0.9)
    .add(() => audio.hammer(1), 2.98)
    .add(() => audio.hammer(0.9), 3.07)
    .add(() => audio.hammer(1), 3.16)
    .to(heroBits, { opacity: 1, duration: 1, ease: 'power2.out', stagger: 0.12 }, 3.5)
    .add(live, 3.7);
}

async function boot() {
  await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]);
  measure();
  watchScenes();
  stage.start();

  const jumpTo = query.get('at');
  if (query.has('skip') || jumpTo) {
    enter(false, true);
    if (jumpTo && at(jumpTo) > 0) {
      const y = sectionY(sections[at(jumpTo)]) + Number(query.get('dy') || 0) * vh;
      window.scrollTo(0, y);
      lenis?.scrollTo(y, { immediate: true, force: true });
      stage.jump(indexAt(y));
    }
    if (query.has('side')) setSide(Number(query.get('side')), 0.01);
    if (query.has('gate')) openGate();
    if (query.has('walk')) setWalk(true);
    return;
  }

  // Count the lumber, then offer the two ways in.
  const tally = { n: 100 };
  const choices = $('.curtain__choices');
  const total = stage.count || 113;
  gsap.to(tally, {
    n: total,
    duration: calm ? 0.01 : 1.5,
    ease: 'power2.inOut',
    onUpdate: () => (tallyEl.textContent = String(Math.round(tally.n)).padStart(3, '0')),
    onComplete() {
      choices.hidden = false;
      gsap.from(choices.children, { opacity: 0, y: 10, duration: 0.6, ease: 'power2.out', stagger: 0.08 });
      choices.firstElementChild.focus({ preventScroll: true });
    },
  });
  choices.addEventListener('click', (e) => {
    const b = e.target.closest('[data-enter]');
    if (b) enter(b.dataset.enter === 'sound');
  });
}
boot();
