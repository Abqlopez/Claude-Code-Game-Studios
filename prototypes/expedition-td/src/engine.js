// PROTOTYPE - NOT FOR PRODUCTION
// ---- Built to be checked ----------------------------------------------------------------
const params = new URLSearchParams(location.search);
const tune = new Proxy({}, { get: (_, k) => CONFIG[k].value }); // live: tune.speed is CONFIG.speed.value
const STEP = 1 / 60;
const W = 1280, H = 720;
const PIXEL = false;
const FONT = 'Georgia, "Times New Roman", serif';
const clock = window.GAME_CLOCK || { now: () => performance.now() / 1000 };
const CHEAP = params.get('render') === 'cheap';
let seed;
function rng() {
  seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), seed | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
rng.view = (() => { let v = 99; return () => (v = (v * 16807) % 2147483647) / 2147483647; })(); // shake only
const events = [];

// ---- Screen ---------------------------------------------------------------------------
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
function fit() {
  const k = Math.min(innerWidth / W, innerHeight / H);
  const s = PIXEL ? Math.max(1, Math.floor(k)) : k;
  const r = PIXEL ? 1 : s * (devicePixelRatio || 1);
  canvas.width = Math.round(W * r); canvas.height = Math.round(H * r);
  canvas.style.width = Math.round(W * s) + 'px'; canvas.style.height = Math.round(H * s) + 'px';
  canvas.style.marginTop = Math.max(0, Math.floor((innerHeight - H * s) / 2)) + 'px';
  canvas.style.imageRendering = PIXEL ? 'pixelated' : 'auto';
  ctx.setTransform(r, 0, 0, r, 0, 0); ctx.imageSmoothingEnabled = !PIXEL;
}
addEventListener('resize', fit); fit();
function clear(c) { ctx.fillStyle = c; ctx.fillRect(0, 0, W, H); }
function text(s, x, y, size, c, align = 'center', bold = false) {
  ctx.fillStyle = c; ctx.font = `${bold ? 'bold ' : ''}${size}px ${FONT}`; ctx.textAlign = align;
  ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}

// ---- Input ------------------------------------------------------------------------------
const down = new Set(), hit = new Set();
const pressed = code => hit.has(code);
addEventListener('keydown', e => {
  startAudio();
  if (!e.repeat) { down.add(e.code); hit.add(e.code); }
  if (e.code === 'Space' || e.code.startsWith('Arrow') || e.code === 'Tab') e.preventDefault();
});
addEventListener('keyup', e => down.delete(e.code));
addEventListener('blur', () => down.clear());
const mouse = { x: 780, y: 330 };
const clicks = []; // processed on the step, so a run replays the same
function toLogical(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
}
canvas.addEventListener('pointermove', e => { const p = toLogical(e); mouse.x = p.x; mouse.y = p.y; });
canvas.addEventListener('pointerdown', e => {
  startAudio();
  const p = toLogical(e); mouse.x = p.x; mouse.y = p.y;
  clicks.push({ x: p.x, y: p.y, right: e.button === 2 });
});
canvas.addEventListener('contextmenu', e => e.preventDefault());

// ---- Audio ------------------------------------------------------------------------------
let audio = null, muted = false;
function startAudio() {
  if (!audio) {
    const ac = window.GAME_AUDIO || new (window.AudioContext || window.webkitAudioContext)();
    const out = ac.createGain(); out.gain.value = muted ? 0 : tune.volume;
    out.connect(ac.destination); audio = { ac, out };
  }
  if (audio.ac.state === 'suspended') audio.ac.resume();
}
function setMuted(m) { muted = m; if (audio) audio.out.gain.value = m ? 0 : tune.volume; }
addEventListener('tune', () => setMuted(muted));
function tone(freq, dur, type = 'square', vol = 0.3, slide = 0) {
  if (!audio || muted) return;
  const t = audio.ac.currentTime, o = audio.ac.createOscillator(), g = audio.ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(audio.out); o.start(t); o.stop(t + dur);
}
const sfx = {
  shot: () => tone(880, 0.05, 'triangle', 0.08, 0.6),
  hit: () => tone(220, 0.05, 'square', 0.05, 0.5),
  place: () => { tone(330, 0.08, 'triangle', 0.2); tone(495, 0.12, 'triangle', 0.15); },
  wave: () => { tone(196, 0.3, 'sawtooth', 0.12); tone(294, 0.4, 'sawtooth', 0.1); },
  rumble: () => tone(55, 0.6, 'sawtooth', 0.25, 0.7),
  howl: () => { tone(320, 0.9, 'sine', 0.16, 1.9); tone(260, 1.1, 'sine', 0.1, 1.8); },
  whoosh: () => tone(500, 0.5, 'sine', 0.12, 0.4),
  tide: () => { tone(180, 0.8, 'sine', 0.2, 0.6); tone(240, 0.9, 'sine', 0.12, 0.7); },
  slam: () => tone(70, 0.5, 'square', 0.35, 0.3),
  tink: () => tone(1500, 0.05, "square", 0.08, 0.5),
  crack: () => tone(320, 0.12, "sawtooth", 0.18, 0.4),
  windup: () => tone(110, 0.5, 'sawtooth', 0.12, 2.2),
  gate: () => tone(140, 0.15, 'square', 0.2, 0.5),
  down: () => tone(300, 0.4, 'triangle', 0.2, 0.3),
  up: () => tone(400, 0.25, 'triangle', 0.18, 1.6),
  strike: () => { tone(160, 0.3, 'square', 0.25, 0.4); tone(640, 0.2, 'triangle', 0.15, 0.5); },
  frost: () => tone(1200, 0.4, 'sine', 0.15, 0.5),
  gold: () => tone(1046, 0.08, 'triangle', 0.1),
  level: () => { tone(523, 0.1, 'triangle', 0.15); tone(784, 0.18, 'triangle', 0.15); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3 + i * 0.1, 'triangle', 0.18)),
  lose: () => tone(200, 1.2, 'sawtooth', 0.2, 0.25),
  deny: () => tone(120, 0.12, 'square', 0.12),
};
