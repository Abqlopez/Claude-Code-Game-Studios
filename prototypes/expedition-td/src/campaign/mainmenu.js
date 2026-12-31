// PROTOTYPE - NOT FOR PRODUCTION
// ---- The main menu, three save slots that save themselves, and a warmer look --------------
const SLOT_COUNT = [1, 2, 3];
let slotMode = 'load', slotAsk = null;
const stored = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const keep = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { /* private window */ } };
// the campaign being played is copied into its slot every time anything is saved
function syncSlot() {
  if (!camp || !camp.slot || practice || freeLeaders) return;
  keep(SLOT_KEY(camp.slot), JSON.stringify({ camp, hero, battle: stored(BATTLE_KEY), saved: Date.now() }));
}
saveCamp = (orig => () => { orig(); syncSlot(); })(saveCamp);
saveHero = (orig => () => { orig(); syncSlot(); })(saveHero);
saveBattle = (orig => (...a) => { const r = orig(...a); syncSlot(); return r; })(saveBattle);
clearBattle = (orig => () => { orig(); syncSlot(); })(clearBattle);
const latestSlot = () => SLOT_COUNT.filter(n => readSlot(n)).sort((a, b) => (readSlot(b).saved || 0) - (readSlot(a).saved || 0))[0];
// a campaign saved before there were slots moves into the first free one
function adoptOldSave() {
  const c = readCamp(); if (!c || c.slot) return;
  const n = SLOT_COUNT.find(n => !readSlot(n)); if (!n) return;
  c.slot = n; keep(CAMP_KEY, JSON.stringify(c));
  keep(SLOT_KEY(n), JSON.stringify({ camp: c, hero: loadHero(), battle: stored(BATTLE_KEY), saved: Date.now() }));
}
function loadGame(n) {
  const s = readSlot(n); if (!s || !s.camp) return;
  camp = null; s.camp.slot = n;
  keep(CAMP_KEY, JSON.stringify(s.camp)); keep(HERO_KEY, s.hero ? JSON.stringify(s.hero) : null); keep(BATTLE_KEY, s.battle || null);
  practice = false; hero = loadHero(); enterCamp(false);
  // straight back into the battle you were in
  const b = savedBattle();
  if (scene === 'route' && b && b.body.includes('"campRun":true') && resumeBattle()) introScene();
}
// while you are building, the battle keeps itself: every couple of seconds and when the page closes
function keepBattle() { if (camp && scene === 'play' && state.phase === 'build' && !state.won && state.campRun && heroUnit()) saveBattle(); }
let keptAt = 0;
companyTick = (orig => dt => { orig(dt); if ((keptAt += dt) > 2) { keptAt = 0; keepBattle(); } })(companyTick);
addEventListener('pagehide', () => { keepBattle(); saveCamp(); });
const canSave = (() => { try { localStorage.setItem('xtd-try', '1'); return localStorage.getItem('xtd-try') === '1'; } catch (e) { return false; } })();
// a save file carries your slots to a newer version of the game
const exportSlots = () => exportSave(JSON.stringify({ xtd: 1, slots: SLOT_COUNT.map(n => stored(SLOT_KEY(n))) }));
function takeSlots(s) {
  let d; try { d = JSON.parse(s); } catch (e) { return false; }
  if (!d || d.xtd !== 1 || !Array.isArray(d.slots)) return false;
  SLOT_COUNT.forEach((n, i) => { if (d.slots[i]) keep(SLOT_KEY(n), d.slots[i]); }); return true;
}
let fileNote = '';
function importSlots() {
  const i = document.createElement('input'); i.type = 'file'; i.accept = '.json';
  i.onchange = () => i.files[0].text().then(s => { fileNote = takeSlots(s) ? 'Saves loaded. Press Back, then Load game.' : 'That is not a save file.'; }); i.click();
}
function newGame(n) {
  keep(SLOT_KEY(n), null); keep(BATTLE_KEY, null); keep(HERO_KEY, null);
  camp = null; practice = false; hero = loadHero(); enterCamp(true);
  camp.slot = n; camp.flags.prologue = 'new'; saveCamp(); openCreate();
}
enterCamp = (orig => fresh => { orig(fresh); if (!fresh && camp.flags.prologue === 'new') openCreate(); })(enterCamp);
titleItems = () => {
  adoptOldSave();
  const any = latestSlot(), out = [];
  if (any) out.push({ id: 'continue', label: 'Continue' });
  out.push({ id: 'new', label: 'New game' });
  if (any) out.push({ id: 'load', label: 'Load game' });
  return out.concat({ id: 'settings', label: 'Settings' });
};
titleAction = (orig => id => {
  if (id === 'continue') { stopFreePlay(); return loadGame(latestSlot()); }
  if (id === 'new') {
    stopFreePlay();
    const free = SLOT_COUNT.find(n => !readSlot(n));
    if (free) return newGame(free);
    slotMode = 'new'; slotAsk = null; scene = 'slots'; return;
  }
  if (id === 'load') { slotMode = 'load'; slotAsk = null; scene = 'slots'; return; }
  return orig(id);
})(titleAction);
titleRect = i => ({ x: 90, y: 300 + i * 68, w: 340, h: 54 });
// ---- the look -----------------------------------------------------------------------------
function softRect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r); ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath(); }
const shade = (y0, y1, a, b) => { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
panelBox = (r, on, hot) => {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; softRect(r.x + 2, r.y + 4, r.w, r.h, 8); ctx.fill();
  ctx.fillStyle = shade(r.y, r.y + r.h, !on ? '#2e2820' : hot ? '#80602f' : '#4d3d2a', !on ? '#221d16' : hot ? '#4d381c' : '#2f2519'); softRect(r.x, r.y, r.w, r.h, 8); ctx.fill();
  ctx.strokeStyle = !on ? '#5a4a36' : hot ? '#ffd98a' : '#b8945a'; ctx.lineWidth = hot ? 2.5 : 1.5; softRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2, 7); ctx.stroke();
  ctx.restore();
};
function duskSky() {
  const t = clock.now(), hill = (c, base, amp, step, off) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W + step; x += step) ctx.lineTo(x, base + Math.sin(x * 0.011 + off) * amp + Math.sin(x * 0.027 + off * 3) * amp * 0.4); ctx.lineTo(W, H); ctx.fill(); };
  ctx.fillStyle = shade(0, 520, '#2a2248', '#e8935a'); ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) { ctx.globalAlpha = 0.3 + 0.3 * Math.sin(t * 1.5 + i); ctx.fillStyle = '#fff4d8'; ctx.fillRect((i * 211) % W, (i * 97 + i * i * 13) % 200, 2, 2); } ctx.globalAlpha = 1;
  disc('rgba(255,214,140,0.25)', 900, 400, 110); disc('#ffd28a', 900, 400, 56);
  hill('#6a4a6a', 390, 56, 40, 1.2); hill('#4a4458', 450, 34, 50, 4); hill('#34442e', 520, 26, 60, 2.2); hill('#22301e', 610, 16, 80, 5);
}
function campfireArt(h) {
  const t = clock.now();
  disc('rgba(255,150,60,0.16)', 900, 610, 210, 66);
  line(870, 618, 930, 596, '#3a2414', 9); line(870, 596, 930, 618, '#3a2414', 9);
  disc('#ff7a2a', 900, 588 - Math.sin(t * 7) * 3, 20, 32 + Math.sin(t * 9) * 5); disc('#ffd75a', 900, 596, 11, 18);
  for (let i = 0; i < 8; i++) { const p = (t * 0.35 + i / 8) % 1; ctx.globalAlpha = 1 - p; disc('#ffb060', 900 + Math.sin(i * 3 + t * 2) * 22 * p, 570 - p * 130, 2.5); } ctx.globalAlpha = 1;
  drawPerson('mc', 800, 626, 1, t, { scale: 2, hero: Object.assign({}, h, { plain: true }) }); // village clothes on the cover
}
scenes.title.draw = () => {
  const n = latestSlot(), s = n && readSlot(n);
  duskSky(); campfireArt(s && s.hero ? s.hero : hero);
  text(TITLE, 92, 118, 70, 'rgba(0,0,0,0.45)', 'left', true); text(TITLE, 88, 114, 70, '#ffe2a0', 'left', true);
  ctx.fillStyle = '#c9a46a'; ctx.fillRect(92, 158, 340, 2);
  text('The world did not stop. Go and see it.', 92, 184, 19, '#f2ead2', 'left');
  titleItems().forEach((it, i) => { const R = titleRect(i), on = i === titleSel; panelBox(R, true, on); text(it.label, R.x + R.w / 2, R.y + 28, 22, on ? '#ffe2a0' : '#f2ead2', 'center', true); });
  if (!canSave) text('This viewer cannot save. Open the file in Chrome, Edge or Safari.', 92, 280, 16, '#ffb0a0', 'left', true);
  text(BUILD, W - 16, H - 16, 13, '#c9b48a', 'right');
};
// ---- the save slots -----------------------------------------------------------------------
function slotLine(s) {
  const next = STOPS.find(m => !m.side && !s.camp.done[m.id]);
  return `${s.hero ? s.hero.name : 'New hero'}  ·  ${s.camp.flags.prologue === 'new' ? 'not started' : next ? 'Next: ' + next.name : 'The road is done'}`;
}
const ago = ms => { const m = Math.floor((Date.now() - ms) / 60000); return !ms ? '' : m < 1 ? 'saved just now' : m < 60 ? `saved ${m} min ago` : m < 1440 ? `saved ${Math.floor(m / 60)} h ago` : `saved ${Math.floor(m / 1440)} days ago`; };
function pickSlot(n) {
  if (slotMode === 'load') return loadGame(n);
  if (slotAsk !== 'new' + n) { slotAsk = 'new' + n; return; }
  newGame(n);
}
let askedAt = 0; // a double tap is not a yes
function drawSlots() {
  buttons = []; duskSky(); ctx.fillStyle = 'rgba(20,14,8,0.55)'; ctx.fillRect(0, 0, W, H);
  text(slotMode === 'load' ? 'Load game' : 'Every slot is full. Which one do you replace?', W / 2, 80, 32, '#ffe2a0', 'center', true);
  SLOT_COUNT.forEach((n, i) => {
    const s = readSlot(n), y = 140 + i * 144;
    panelBox({ x: 260, y, w: 760, h: 128 }, !!s, false);
    if (!s) return text(`Slot ${n}: empty`, W / 2, y + 70, 20, '#8a7a62', 'center');
    if (s.hero) drawPerson('mc', 330, y + 104, 1, clock.now(), { scale: 1.3, hero: s.hero });
    text(`Slot ${n}  ·  ${slotLine(s)}`, 400, y + 32, 20, '#fff4d8', 'left', true);
    if (s.hero) text(`Level ${s.hero.level} ${CLASSES[s.hero.cls].name}  ·  ${Object.keys(s.camp.done).length} of ${STOPS.length} places  ·  ${s.camp.crowns} Crowns`, 400, y + 66, 16, '#c9b48a', 'left');
    text(ago(s.saved), 400, y + 96, 14, '#9a8a6a', 'left');
    btn(850, y + 18, 150, 46, slotMode === 'load' ? 'Load' : slotAsk === 'new' + n ? 'Sure? Erases it' : 'Replace', () => { if (slotMode !== 'load') { if (slotAsk !== 'new' + n) askedAt = Date.now(); else if (Date.now() - askedAt < 700) return; } pickSlot(n); }, { hot: true });
    btn(850, y + 76, 150, 36, slotAsk === 'del' + n ? 'Sure? Delete' : 'Delete', () => { if (slotAsk !== 'del' + n) { slotAsk = 'del' + n; askedAt = Date.now(); return; } if (Date.now() - askedAt < 700) return; slotAsk = null; const c = readCamp(); if (c && c.slot === n) keep(CAMP_KEY, null); keep(SLOT_KEY(n), null); });
  });
  btn(1060, 640, 180, 46, 'Back', () => { scene = 'title'; });
}
scenes.slots = { update() { clickButtons(); if (pressed('Escape')) scene = 'title'; }, draw() { drawSlots(); } };
drawSettings = () => {
  buttons = []; duskSky(); ctx.fillStyle = 'rgba(20,14,8,0.6)'; ctx.fillRect(0, 0, W, H);
  text('Settings', W / 2, 70, 32, '#ffe2a0', 'center', true);
  btn(340, 120, 600, 46, T.set_volume(Math.round(prefs.volume * 100)), () => { prefs.volume = prefs.volume >= 1 ? 0 : Math.min(1, +(prefs.volume + 0.25).toFixed(2)); savePrefs(); sfx.gold(); });
  btn(340, 178, 600, 46, T.set_speed(prefs.speed), () => { prefs.speed = prefs.speed % 3 + 1; savePrefs(); });
  btn(340, 236, 600, 46, T.set_auto(prefs.auto), () => { prefs.auto = !prefs.auto; savePrefs(); });
  btn(340, 294, 600, 46, T.skirmish_any_map_any_people, () => titleAction('skirmish'));
  text('The game saves itself into your slot as you play.', W / 2, 386, 16, '#9ee7ff', 'center');
  btn(340, 410, 295, 46, 'Export saves', exportSlots);
  btn(645, 410, 295, 46, 'Import saves', importSlots);
  text(fileNote, W / 2, 478, 15, '#ffd75a', 'center');
  CONTROLS.forEach((c, i) => text(c, W / 2, 516 + i * 30, 15, '#d8c8a8'));
  btn(1060, 640, 180, 46, T.back, () => { scene = 'title'; });
};
