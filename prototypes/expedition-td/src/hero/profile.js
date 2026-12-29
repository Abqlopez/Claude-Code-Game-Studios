// PROTOTYPE - NOT FOR PRODUCTION
// ---- The hero you made: what is kept between battles. ------------------------------------
const HERO_KEY = 'expedition-td-hero';
let hero = null, practice = false;
// Skirmish has its own hero with everything unlocked, so trying builds never touches the journey's.
const PRACTICE_KEY = 'expedition-td-practice';
function unlockAll(h) { for (const k of [...Object.keys(HWEAPONS), ...Object.keys(HARMOR), ...Object.keys(HACC), ...Object.keys(KEEPSAKES)]) h.owned[k] = true; for (const k in ECHOES) h.echoes[k] = true; return h; }
function enterPractice() { J = null; practice = true; hero = loadHero(PRACTICE_KEY) || unlockAll(newHero()); }
function leavePractice() { if (practice) { practice = false; hero = loadHero(); } }
function newHero(cls = 'ranger', wid = 'roadwarden', name = 'Traveler') {
  const C = CLASSES[cls];
  return { name, cls, look: { body: 0, skin: 1, face: 0, eyes: 0, hair: 0, hairColor: 1, beard: 0, mark: 0, color: 0, helmet: 0 },
    stats: Object.fromEntries(STATS.map((s, i) => [s, C.stats[i]])), level: 1, points: 0, xp: 0, resets: 0,
    weapon: wid, start: wid, armor: C.armor, acc: [null, null], owned: { [wid]: true, [C.armor]: true },
    wlv: {}, fill: {}, echo: {}, echoes: { [wid]: true }, outfits: {} };
}
function loadHero(key = HERO_KEY) { try { const s = JSON.parse(localStorage.getItem(key)); if (s && HWEAPONS[s.weapon]) { if (s.name === 'Wren') s.name = 'Traveler'; return s; } } catch (e) { /* no storage */ } return key === HERO_KEY ? newHero() : null; }
function saveHero() { try { localStorage.setItem(practice ? PRACTICE_KEY : HERO_KEY, JSON.stringify(hero)); } catch (e) { /* no storage */ } if (J) { J.hero = hero; saveJ(); } }
const missing = item => Object.entries(item.needs || {}).filter(([s, n]) => hero.stats[s] < n).map(([s, n]) => `${DTYPES[s].name} ${n}`);
const weaponType = () => Object.keys(HWEAPONS[hero.weapon].needs)[0];
const weaponLevel = (id = hero.weapon) => hero.wlv[id] || 0;
const typeRow = (id = hero.weapon) => HERO.types[HWEAPONS[id].type];
const groupOf = id => typeRow(id)[8];
function softSum(value, from, col) { // total bonus for a stat, counted above its starting low
  let total = 0, low = 0;
  for (const cap of HERO.caps) { total += Math.max(0, Math.min(value, cap[0]) - Math.max(low, from)) * cap[col]; low = cap[0]; }
  return total;
}
function statBonus(id = hero.weapon) {
  const ss = Object.keys(HWEAPONS[id].needs), col = ss.length > 1 ? 2 : 1;
  return 1 + ss.reduce((sum, s) => sum + softSum(hero.stats[s], HERO.base, col), 0);
}
const gritBonus = () => 1 + softSum(hero.stats.grit, HERO.gritBase, 3);
const levelCost = lv => Math.round(HERO.levelCost * Math.pow(HERO.levelGrow, lv - 1));
function gainPoints(n) { // earned at the end of a battle: each level is one stat point
  hero.xp += n; let up = 0;
  while (hero.xp >= levelCost(hero.level)) { hero.xp -= levelCost(hero.level); hero.level++; hero.points++; up++; }
  return up;
}
function spendPoint(s) { if (hero.points <= 0 || hero.stats[s] >= HERO.statMax) return false; hero.points--; hero.stats[s]++; saveHero(); return true; }
function resetStats(gold) { // returns the price paid, or 0 if it could not be
  const price = HERO.resetCost * (hero.resets + 1); if (gold < price) return 0;
  const base = CLASSES[hero.cls].stats; let back = 0;
  STATS.forEach((s, i) => { back += hero.stats[s] - base[i]; hero.stats[s] = base[i]; });
  hero.points += back; hero.resets++;
  if (hero.weapon !== hero.start && missing(HWEAPONS[hero.weapon]).length) hero.weapon = hero.start;
  if (missing(HARMOR[hero.armor]).length) hero.armor = CLASSES[hero.cls].armor;
  saveHero(); return price;
}
function fillWeapon(kills) { hero.fill[hero.weapon] = (hero.fill[hero.weapon] || 0) + kills / HERO.killsPerBattle; }
const barFull = id => weaponLevel(id) < HERO.wlvMax && (hero.fill[id] || 0) >= HERO.wlvBattles[weaponLevel(id)];
function smithUp(id) { if (!barFull(id)) return false; hero.fill[id] = 0; hero.wlv[id] = weaponLevel(id) + 1; saveHero(); return true; }
function accessoryFits(id, slot) { // never two of the same, and only one keepsake
  const other = hero.acc[1 - slot];
  return other !== id && !(KEEPSAKES[id] && KEEPSAKES[other]);
}
const wears = id => hero.acc.includes(id);
// An Echo sits in one weapon at a time; the two ending weapons keep their own.
const ownEcho = id => hero.echo[id] === undefined ? id : hero.echo[id];
function echoFits(eid, wid) {
  const E = ECHOES[eid]; if (HWEAPONS[wid].tier === 3 || E.ending) return eid === wid;
  if (wid === 'thorn' && E.heals) return false;
  return E.fits === 'any' || E.fits === groupOf(wid);
}
function setEcho(eid) {
  if (!echoFits(eid, hero.weapon)) return false;
  for (const w of Object.keys(HWEAPONS)) if (w !== hero.weapon && ownEcho(w) === eid) hero.echo[w] = null;
  hero.echo[hero.weapon] = eid; saveHero(); return true;
}
