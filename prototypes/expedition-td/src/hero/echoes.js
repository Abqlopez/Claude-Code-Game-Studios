// PROTOTYPE - NOT FOR PRODUCTION
// ---- Echoes: the hero's skill. p = the hero's damage per second, k = echo level bonus, up = better version.
// Each returns true when it did something (only those uses level it).
const hf = (id, r = 1e9, air = true) => state.enemies.filter(e => e.hp > 0 && !hidden(e) && e.mode !== 'gather' && (air || !isAir(e)) && rdist(e, id) <= r);
const strongest = list => list.sort((a, b) => b.hp - a.hp)[0];
const allies = (at, r) => state.units.filter(u => u.down <= 0 && u !== at && rdist(u, at) <= r);
function hhit(e, dmg, punct = false) { hurtEnemy(e, dmg, false, weaponType(), punct); }
function hitAll(list, dmg, then) { for (const e of list) { hhit(e, dmg); if (then && e.hp > 0) then(e); } return list.length > 0; }
function ring(at, r, c) { fx({ type: 'ring', x: at.x, y: at.y, r, t: 0.45, c, fill: true }); }
function zone(x, y, r, t, o) { state.hz.push(Object.assign({ x, y, r, t }, o)); return true; }
function aimed() { // the cursor; a click on the button itself aims at the strongest enemy
  const t = inR(SKILL_RECT, mouse.x, mouse.y) && strongest(state.enemies.filter(e => e.hp > 0 && !hidden(e))), at = t || mouse;
  return { x: at.x, y: Math.min(BOTTOM - 10, Math.max(TOP + 10, at.y)) };
}
function roadSpots(at, r, n) { // n spots on the road near a point
  const out = [];
  for (const p of M.roadPaths) for (let d = 40; d < p.total; d += 45) { const q = posAt(p, d); if (rdist(q, at) <= r) out.push(q); }
  out.sort((a, b) => rdist(a, at) - rdist(b, at)); const step = Math.max(1, Math.floor(out.length / n));
  return out.filter((_, i) => i % step === 0).slice(0, n);
}
function inLine(h, len, width) {
  const a = Math.atan2(mouse.y - (h.y - 30), mouse.x - h.x), x2 = h.x + Math.cos(a) * len, y2 = h.y - 30 + Math.sin(a) * len;
  fx({ type: 'beam', x: h.x, y: h.y - 30, x2, y2, t: 0.35 });
  return hf(h).filter(e => segDist(h.x, h.y - 30, x2, y2, e.x, e.y - (isAir(e) ? ALT : 10)) < width);
}
const buff = (name, t) => { state.hb[name] = t; return true; };
const slow = (e, k, t) => { e.slowK = e.slowT > 0 ? Math.max(e.slowK, k) : k; e.slowT = Math.max(e.slowT, t); }; // never weakens a slow
const snare = (e, t) => { e.snareT = Math.max(e.snareT, t); };
const stagger = e => { e.staggerT = tune.stagger_time; };
const echo = (name, fits, cd, cast, o = {}) => Object.assign({ name, fits, cd, cast }, o);
const ECHOES = {
  // the ten basic weapons
  wayfarer: echo('Flurry', 'close', 12, ({ h, p, up, r }) => { const e = strongest(hf(h, r * 1.3, false)); if (!e) return false; for (let i = 0; i < (up ? 12 : 8) && e.hp > 0; i++) hhit(e, p * 0.45); return true; }),
  gatekeeper: echo('Guard', 'close', 18, ({ h, up, k }) => { state.guardT = 6 * k; state.guardBlock = up ? 6 : 4; ring(h, 60, '#ffe28a'); return true; }),
  longbow: echo('Volley', 'ranged', 14, ({ p, up, k }) => { const a = aimed(); return zone(a.x, a.y, 80, (up ? 5 : 3) * k, { dps: p * 1.1, c: '#d8c8a0' }); }),
  roadwarden: echo('Heavy Bolt', 'ranged', 12, ({ h, p, up, r }) => hitAll(inLine(h, r * 2, 24), p * 5, up ? stagger : null)),
  staff: echo('Frost', 'magic', 16, ({ up, k }) => { const a = aimed(); return zone(a.x, a.y, 95, (up ? 7 : 5) * k, { slow: 0.6, c: '#bfe6ff' }); }),
  grimoire: echo('Open Pages', 'magic', 16, ({ up, k }) => buff('pages', (up ? 8 : 5) * k)),
  seal: echo('Small Mercy', 'magic', 18, ({ h, up, k, r }) => {
    const hurt = [h, ...allies(h, r)].filter(u => u.hp < stats(u).maxhp).sort((a, b) => a.hp / stats(a).maxhp - b.hp / stats(b).maxhp).slice(0, up ? 2 : 1);
    for (const u of hurt) { healUnit(u, stats(u).maxhp * 0.4 * k); fx({ type: 'heal', x: u.x, y: u.y - 20, t: 0.6 }); if (weaponLevel() >= 5 && hero.weapon === 'seal') u.mercyT = 4; }
    return hurt.length > 0; }, { heals: true }),
  claws: echo('Frenzy', 'close', 16, ({ up, k }) => buff('frenzy', (up ? 8 : 5) * k)),
  satchel: echo('Scatter', 'ranged', 14, ({ h, p, up, r }) => { const spots = roadSpots(h, r * 1.3, up ? 5 : 3); for (const s of spots) { ring(s, 46, '#ffb060'); hitAll(hf(s, 46, false), p * 2.5); } return spots.length > 0; }),
  thunder: echo('Big Shot', 'ranged', 16, ({ h, p, up, r }) => { const e = strongest(hf(h, r)); if (!e) return false; ring(e, 80, '#ff9a4a'); state.shake = 0.3; return hitAll(hf(e, 80), p * 5, o => pushBack(o, up ? 120 : 60)); }),
  // the ten rare weapons
  emberwake: echo('Wake', 'close', 16, ({ h, p, up }) => { const spots = roadSpots(h, 220, 8); for (const s of spots) zone(s.x, s.y, 32, up ? 3 : 0.6, { burn: true, dps: p * 0.4, c: '#ff8a3a' }); return spots.length > 0; }),
  comet: echo('Impact', 'close', 18, ({ h, p, up }) => { const R = up ? 210 : 140; ring(h, R, '#8fb4ff'); sfx.slam(); return hitAll(hf(h, R, false), p * 4, stagger); }),
  harp: echo('Last Note', 'ranged', 16, ({ h, up, r }) => { const t = hf(h, r).find(e => e.poisonT > 0) || strongest(hf(h, r)); if (!t) return false; const R = up ? 150 : 100; ring(t, R, '#9ee07a'); for (const e of hf(t, R)) addPoison(e, t.poisonDps || tune.poison_dps * 2); return true; }),
  ironmaw: echo('Nail Down', 'ranged', 18, ({ h, p, up, r }) => { const list = hf(h, r).sort((a, b) => b.hp - a.hp).slice(0, up ? 2 : 1); for (const e of list) { snare(e, 3); e.pinned = 3; hhit(e, p * 2, true); } return list.length > 0; }),
  scepter: echo('Undertow', 'magic', 20, ({ p, up, k }) => { const a = aimed(); ring(a, 110, '#6ab0e0'); return hitAll(hf(a, 110, false), p * 2, e => { pushBack(e, (up ? 180 : 90) * k); if (weaponLevel() >= 5 && hero.weapon === 'scepter') slow(e, 0.4, 3); }); }),
  signet: echo('Release', 'magic', 18, ({ h, p, up, r }) => { const n = state.sparks; if (!n) return false; let t = strongest(hf(h, r * 1.4)); if (!t) return false; state.sparks = 0;
    for (let i = 0; i < n && t; i++) { fx({ type: 'beam', x: h.x, y: h.y - 40, x2: t.x, y2: t.y - 10, t: 0.25 }); hhit(t, p * (up ? 1.25 : 1)); if (t.hp <= 0) t = hero.weapon === 'signet' && weaponLevel() >= 5 ? strongest(hf(h, r * 1.4)) : null; } return true; }),
  thorn: echo('Bramble Oath', 'magic', 18, ({ up, k }) => buff('bramble', (up ? 9 : 6) * k)),
  talons: echo('Rend', 'close', 14, ({ h, p, up, r }) => hitAll(hf(h, r * 1.2, false), p * 1.5, e => { for (let i = 0; i < (up ? 6 : 3); i++) addBleed(e); })),
  stormjar: echo('Live Wire', 'ranged', 20, ({ h, p, up, k, r }) => { const spots = roadSpots(h, r * 1.3, 7); for (const s of spots) zone(s.x, s.y, 36, (up ? 8 : 5) * k, { dps: p * 0.8, c: '#c8e8ff' }); return spots.length > 0; }),
  argument: echo('Point Blank', 'ranged', 18, ({ h, p, up }) => { ring(h, 130, '#d8d8d8'); return hitAll(inLine(h, 150, 60), p * 4, e => { e.sunderT = tune.sunder_time * (up ? 2 : 1); }); }),
  // the ten legendary weapons
  cinders: echo('Rear Up', 'close', 18, ({ h, p, up }) => { const R = up ? 190 : 125; ring(h, R, '#ff6a2a'); const l = hf(h, R, false); for (const e of l) hhit(e, p * 4 * (e.burnT > 0 ? 2 : 1)); return l.length > 0; }),
  roar: echo('Last Roar', 'ranged', 18, ({ h, p, up }) => hitAll(inLine(h, 240, 80), p * 4, e => { stagger(e); if (up) addBurn(e); })),
  fangs: echo('Turn of the Year', 'close', 16, ({ up, k }) => buff('seasons', (up ? 9 : 6) * k)),
  night: echo('First Snow', 'ranged', 18, ({ p, up, k }) => { const a = aimed(); return zone(a.x, a.y, 100, (up ? 8 : 5) * k, { slow: 0.4, frost: true, dps: p * 0.3, c: '#e8f4ff' }); }),
  lying: echo('Come Closer', 'magic', 20, ({ h, p, up, r }) => { const a = aimed(); ring(a, 60, '#ffe98a'); const d = nearestRoad(a.x, a.y).d; const l = hf(h, r);
    for (const e of l) { if (e.mode === 'walk' && e.d > d) pushBack(e, Math.min(e.d - d, 200)); snare(e, 1); } return hitAll(l, p * (up ? 4.5 : 3)); }),
  fathom: echo('Haul In', 'ranged', 18, ({ h, p, up, r }) => hitAll(hf(h, r).sort((a, b) => progress(b) - progress(a)).slice(0, up ? 8 : 5), p * 2, e => { if (isAir(e)) groundFlyer(e, true); else pushBack(e, 140); })),
  lastword: echo('Testimony', 'close', 18, ({ h, p, up, r }) => { const list = up ? inLine(h, r * 2.5, 30) : [strongest(hf(h, r * 1.3, false))].filter(Boolean); for (const e of list) hhit(e, p * 5 * (1 + (e.chip || 0)), true); return list.length > 0; }),
  faultline: echo('Open Ground', 'ranged', 18, ({ p, up }) => { const cracks = state.hz.filter(z => z.crack); for (const z of cracks) { ring(z, z.r + 10, '#c89050'); hitAll(hf(z, z.r + 10, false), p * 3, up ? stagger : null); } return cracks.length > 0; }),
  unanswered: echo('Rise Again', 'magic', 18, ({ up }) => { if (state.rose === state.wave) return false; const u = state.units.find(v => v.down > 0 && v.kind !== 'mc' && !v.pet); if (!u) return false; state.rose = state.wave; u.down = 0; u.hp = stats(u).maxhp * (up ? 1 : 0.4); fx({ type: 'ring', x: u.x, y: u.y, r: 40, t: 0.6, c: '#ffe27a', fill: true }); return true; }, { heals: true }),
  skull: echo('Final Verse', 'magic', 18, ({ h, p, up, r }) => hitAll(hf(h, r), p * (2.5 + 0.5 * state.voices.length), up ? e => addHush(e) : null)),
  // the twelve memories found in the world
  homeward: echo('Homeward', 'any', 24, ({ h, up, k }) => { ring(h, 130, '#ffe2a0'); return buff('homeward', (up ? 8 : 5) * k); }, { world: 1 }),
  barnfire: echo('Barnfire', 'close', 18, ({ h, p, up, k }) => { const s = roadSpots(h, 150, 1)[0]; return !!s && zone(s.x, s.y, 60, (up ? 6 : 4) * k, { burn: true, dps: p * 0.6, c: '#ff7a2a' }); }, { world: 1 }),
  packhowl: echo('Pack Howl', 'close', 20, ({ h, up, k }) => { const l = hf(h, 160, false); if (!l.length) return false; buff('howl', 4 * k); for (const e of l) { if (!ENEMY[e.kind].boss) { e.mode = 'attack'; e.target = h; e.t = 4 * k; e.called = false; e.blockedBy = null; } if (up) slow(e, 0.4, 4); } return true; }, { world: 2 }),
  firstfrost: echo('First Frost', 'ranged', 16, ({ up }) => { state.frostShots = up ? 8 : 5; return true; }, { world: 2 }),
  keeper: echo("Keeper's Light", 'magic', 18, ({ h, up, r }) => hitAll(inLine(h, r * 1.6, up ? 80 : 40), 1, e => { e.weak = Math.min(tune.weak_max, e.weak + 2); e.weakT = tune.weak_fade; }), { world: 3 }),
  harpooner: echo("Harpooner's Promise", 'ranged', 18, ({ h, up, k, r }) => { const l = hf(h, r).filter(isAir); for (const e of l) { groundFlyer(e, true); e.groundT = (up ? 5 : 3) * k; } return l.length > 0; }, { world: 3 }),
  sandglass: echo('Sandglass', 'any', 22, ({ up, k }) => buff('sandglass', (up ? 6 : 4) * k), { world: 4 }),
  thunderwave: echo('Buried Thunder', 'close', 20, ({ h, up }) => { const R = up ? 300 : 150; ring(h, R, '#c8a060'); const l = state.enemies.filter(e => e.hp > 0 && !isAir(e) && rdist(e, h) <= R); l.forEach(stagger); return l.length > 0; }, { world: 4 }),
  explorer: echo("Explorer's Signal", 'any', 24, ({ up, k }) => buff('explorer', (up ? 15 : 10) * k), { world: 4 }),
  choirsrest: echo("Choir's Rest", 'magic', 22, ({ h, up, k, r }) => { const l = hf(h, r); for (const e of l) addHush(e, (up ? 5 : 3) * k); ring(h, r, '#8fb4ff'); return l.length > 0; }, { world: 5 }),
  kneel: echo('Kneel', 'close', 26, ({ h, up, k }) => { const l = hf(h, 150, false); for (const e of l) snare(e, (up ? 3 : 2) * k); ring(h, 150, '#c8a0ff'); return l.length > 0; }, { world: 5 }),
  unmoved: echo('Unmoved', 'any', 30, ({ up, k }) => buff('unmoved', (up ? 5 : 3) * k), { world: 'the climb' }),
  // the two ending weapons: these never move
  worldeater: echo('Devour', 'close', 18, ({ h }) => { const l = hf(h, 150, false).filter(e => !ENEMY[e.kind].boss && !ENEMY[e.kind].elite).sort((a, b) => a.hp - b.hp).slice(0, 3); for (const e of l) { e.hp = 0; e.risen = true; killEnemy(e); healUnit(h, stats(h).maxhp * 0.15); state.devoured++; } return l.length > 0; }, { ending: true }),
  godless: echo('No Gods Here', 'close', 24, ({ h, r }) => { const l = hf(h, Math.max(200, r)); for (const e of l) { e.sunderT = 6; e.hushT = Math.max(e.hushT || 0, 6); e.windup = 0; } ring(h, 200, '#ffffff'); return l.length > 0; }, { ending: true }),
};
const echoId = () => hero.weapon in hero.echo ? hero.echo[hero.weapon] : hero.weapon;
const echoLevel = () => Math.min(HERO.echoMax, 1 + Math.floor((state.echoUse || 0) / HERO.echoUses));
function castEcho() {
  const h = heroUnit(); if (!h) return;
  if (h.down > 0) { say(T.the_hero_is_down); sfx.deny(); return; }
  const id = echoId(), E = ECHOES[id]; if (!E) { say(T.no_echo); sfx.deny(); return; }
  const lv = echoLevel(), max = lv >= HERO.echoMax ? 2 : 1;
  if (state.echoSpare <= 0 && state.skillCd > 0) { sfx.deny(); return; }
  const st = stats(h); SRC = h;
  const did = E.cast({ h, p: st.dmg * st.rate * (1 + HERO.echoPer * (lv - 1)), r: st.range, k: 1 + HERO.echoPer * (lv - 1), up: weaponLevel() >= 3 });
  SRC = null;
  if (did) state.echoUse++;
  if (!did) { sfx.deny(); return; }
  const cd = E.cd * cdMul() * (hero.armor === 'robes' ? 0.88 : 1);
  if (wears('hourglass') && state.glass !== state.wave) state.glass = state.wave;
  else if (state.skillCd <= 0) { state.skillCd = cd; state.echoSpare = max - 1; }
  else state.echoSpare--;
  if (hero.armor === 'starfall') buff('starfall', 4);
  sfx.strike(); events.push({ type: 'skill', weapon: hero.weapon });
}
