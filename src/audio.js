// All sound is synthesized in the browser. Nothing is downloaded, and nothing plays until asked.
export function createAudio() {
  let ctx = null;
  let master = null;
  let on = false;
  let lastHit = 0;
  let night = null;

  function ensure() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
  }

  function noise(seconds) {
    const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  // Night air: low filtered noise and a cricket somewhere past the alley.
  function startNight() {
    if (night || !ctx) return;
    const src = ctx.createBufferSource();
    src.buffer = noise(4);
    src.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 320;
    const g = ctx.createGain();
    g.gain.value = 0.05;
    src.connect(lp).connect(g).connect(master);
    src.start();

    const cricket = ctx.createOscillator();
    cricket.type = 'sine';
    cricket.frequency.value = 4300;
    const trem = ctx.createOscillator();
    trem.type = 'square';
    trem.frequency.value = 38;
    const tremGain = ctx.createGain();
    tremGain.gain.value = 0.5;
    const cg = ctx.createGain();
    cg.gain.value = 0;
    const gate = ctx.createGain();
    gate.gain.value = 0;
    trem.connect(tremGain).connect(cg.gain);
    cricket.connect(cg).connect(gate).connect(master);
    cricket.start();
    trem.start();
    const chirp = () => {
      if (!ctx) return;
      const t = ctx.currentTime;
      for (let i = 0; i < 3; i++) {
        gate.gain.setValueAtTime(0.012, t + i * 0.42);
        gate.gain.setValueAtTime(0, t + i * 0.42 + 0.24);
      }
    };
    night = setInterval(chirp, 2600);
  }

  function hammer(strength = 1) {
    if (!on || !ctx) return;
    const now = performance.now();
    if (now - lastHit < 55) return;
    lastHit = now;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noise(0.08);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1500 + Math.random() * 900;
    bp.Q.value = 2.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.2 * strength, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.07);
    src.connect(bp).connect(g).connect(master);
    src.start(t);
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(190 + Math.random() * 40, t);
    o.frequency.exponentialRampToValueAtTime(70, t + 0.09);
    const og = ctx.createGain();
    og.gain.setValueAtTime(0.22 * strength, t);
    og.gain.exponentialRampToValueAtTime(0.0008, t + 0.11);
    o.connect(og).connect(master);
    o.start(t);
    o.stop(t + 0.14);
  }

  function lamp() {
    if (!on || !ctx) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(110, t);
    o.frequency.exponentialRampToValueAtTime(52, t + 0.3);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.25, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + 0.4);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + 0.45);
  }

  // The gate: a chord that opens upward. No trumpet. The trumpet makes no sound.
  function gates() {
    if (!on || !ctx) return;
    const t = ctx.currentTime;
    [146.83, 220, 277.18, 369.99, 440, 554.37].forEach((f, i) => {
      const o = ctx.createOscillator();
      o.type = i < 2 ? 'sine' : 'triangle';
      o.frequency.value = f;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.05 / (1 + i * 0.25), t + 2.2 + i * 0.35);
      g.gain.linearRampToValueAtTime(0, t + 9);
      o.connect(g).connect(master);
      o.start(t);
      o.stop(t + 9.2);
    });
  }

  // Spoken clips: the narrator's stage directions and the characters' lines.
  let speaking = null;
  let sayTimer = 0;
  // Lines without a recording are read by the device's own voice, pitched by speaker.
  const pitch = { troy: [0.6, 0.9], cory: [1, 1], lyons: [0.85, 0.95], bono: [0.7, 0.9], rose: [1.4, 1] };
  function readAloud(text, who, onStart, onEnd) {
    const synth = window.speechSynthesis;
    if (!synth || !text) return onEnd && onEnd();
    const u = new SpeechSynthesisUtterance(text);
    const voices = synth.getVoices().filter((v) => v.lang && v.lang.startsWith('en'));
    u.voice = voices.find((v) => v.lang === 'en-US') || voices[0] || null;
    [u.pitch, u.rate] = pitch[who] || [1, 1];
    u.onstart = () => onStart && onStart();
    u.onend = u.onerror = () => onEnd && onEnd();
    synth.speak(u);
  }
  function hush() {
    clearTimeout(sayTimer);
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    if (speaking) {
      const clip = speaking;
      speaking = null;
      clip.pause();
      clip.dispatchEvent(new Event('ended'));
    }
  }
  function say(file, { force = false, delay = 0, volume = 1, onStart, onEnd, text, who } = {}) {
    if (!on && !force) return;
    hush();
    sayTimer = setTimeout(() => {
      const clip = new Audio(`/voice/${file}.mp3`);
      clip.volume = volume;
      clip.addEventListener('ended', () => {
        if (speaking === clip) speaking = null;
        onEnd && onEnd();
      });
      speaking = clip;
      clip.play().then(
        () => onStart && onStart(),
        () => {
          if (speaking === clip) speaking = null;
          readAloud(text, who, onStart, onEnd);
        }
      );
    }, delay);
  }

  function set(value) {
    on = value;
    if (on) {
      ensure();
      if (!ctx) return;
      ctx.resume();
      startNight();
    }
    if (master) master.gain.linearRampToValueAtTime(on ? 0.9 : 0, ctx.currentTime + 0.4);
    if (!on) hush();
  }

  return { set, hammer, lamp, gates, say, hush, isOn: () => on };
}
