// PROTOTYPE - NOT FOR PRODUCTION
// ---- The hero in battle: stats, attacks, and what gear does. -----------------------------
function heroStats(u) {
  const W0 = HWEAPONS[hero.weapon], R = typeRow(), lv = weaponLevel(), b = state.mcLevel, hb = state.hb || {}, hurt = u.hp !== undefined && u.maxSeen ? 1 - Math.max(0, u.hp) / u.maxSeen : 0;
  const grows = k => (W0.grows[k] || 0) * lv;
  // bonuses from armor, accessories and keepsakes are added together first
  let dmg = 0, rate = 0, range = 0, hp = 0;
  if (u.high) range += tune.high_ground_range;
  if (wears('fang')) dmg += 0.08; if (wears('quickstep')) rate += 0.07; if (wears('falconer')) range += 0.06; if (wears('heartwood')) hp += 0.15;
  if (hero.armor === 'leathers') range += 0.08;
  if (['gatewarden', 'oathbreaker', 'burningking'].includes(hero.armor)) rate -= 0.1;
  if (hero.armor === 'oathbreaker') dmg += 0.3 * hurt;
  if (hero.armor === 'twowinters' && hurt < 0.5) rate += 0.15;
  if (hero.armor === 'drowned' && !(u.hurtAt > state.t - 5)) dmg += 0.2;
  if (hb.bell > 0) dmg += 0.3; if (hb.bead > 0) dmg += 0.3;
  if (wears('spyglass')) dmg += Math.min(0.2, 0.03 * (u.seen || 0));
  if (hb.starfall > 0) rate += 0.25;
  const lvDmg = 1 + HERO.lvDmg * (b - 1) + (b >= 10 ? HERO.lv10Dmg : 0) + (b >= 20 ? HERO.lv20Dmg : 0);
  let speed = R[1];
  if (W0.type === 'claws') speed += (HERO.clawTop - R[1]) * (hb.frenzy > 0 ? 1 : Math.min(1, (u.ramp || 0) * (1 + grows('ramp')) / HERO.rampTime));
  speed *= (1 + HERO.lvRate * (b - 1)) * (1 + rate) * (1 + grows('rate'));
  if (hb.sandglass > 0) speed *= 2; if (hb.pages > 0) speed *= 2;
  const block = state.guardT > 0 ? state.guardBlock : R[9];
  return {
    range: R[0] * (1 + grows('range')) * (1 + range + (b >= 5 ? HERO.lv5Range : 0)),
    dmg: R[2 + Math.min(2, W0.tier)] * (W0.tier === 3 ? 1.15 : 1) * (1 + HERO.wlvDmg * lv) * statBonus() * lvDmg * (1 + dmg) * (1 + 0.05 * (state.devoured || 0)) * (1 + tune.bond_sworn * bondMul(u, 'Sworn shields')),
    rate: speed, maxhp: HERO.hp * gritBonus() * HARMOR[hero.armor].hp * (1 + hp) * (1 + grows('hp')) * (b >= 15 ? 1 + HERO.lv15Hp : 1),
    air: R[7], block,
  };
}
const areaMul = () => (hero.armor === 'apron' ? 1.1 : 1) * (1 + (HWEAPONS[hero.weapon].grows.blast || HWEAPONS[hero.weapon].grows.area || 0) * weaponLevel());
function burstAt(at, r, dmg, air, c = '#ffb060') { ring(at, r, c); for (const e of hf(at, r, air)) hhit(e, dmg); }
// One enemy struck by the hero's own weapon.
function strike(h, e, dmg, punct = false, extra = false) {
  const w = hero.weapon, lv = weaponLevel(), L5 = lv >= 5, first = !e.heroHit; e.heroHit = true;
  if (wears('knuckle')) dmg *= ENEMY[e.kind].boss || ENEMY[e.kind].elite ? 1.25 : 0.9;
  if (hero.armor === 'duskrunner' && first) dmg *= 1.4;
  if (wears('lens')) { h.streakN = h.lensE === e ? Math.min(10, (h.streakN || 0) + 1) : 0; h.lensE = e; dmg *= 1 + 0.02 * h.streakN; }
  if (w === 'roar') { h.roarN = h.roarE === e ? Math.min(5, (h.roarN || 0) + 1) : (L5 && h.roarE && h.roarE.hp <= 0 ? h.roarN : 0); h.roarE = e; dmg *= 1 + 0.15 * h.roarN; }
  if (w === 'gatekeeper' && L5 && e.blockedBy === h) dmg *= 1.2;
  if (w === 'staff' && L5 && e.slowT > 0) dmg *= 1.2;
  if (w === 'ironmaw' && L5 && e.pinned > 0) dmg *= 1.3;
  if (w === 'fathom' && isAir(e)) dmg *= 1 + 0.08 * lv;
  if (w === 'lastword') { e.chip = Math.min(0.6, (e.chip || 0) + 0.08 + 0.05 * lv); dmg *= 1 + e.chip * (L5 && e.chip >= 0.6 ? 1.6 : 1); punct = true; }
  if (w === 'ironmaw') { punct = true; dmg *= 1 + (e.res.includes('finesse') ? 0.08 * lv : 0); }
  if (e.cracked > 0) dmg *= 1.15;
  if (wears('swordcord') && first) addWeak(e);
  if (w === 'emberwake') { addBurn(e); e.burnFor += 0.1 * lv; if (L5) for (const o of hf(e, 50)) if (o !== e) addBurn(o); }
  if (w === 'harp') addPoison(e, tune.poison_dps * (1 + 0.1 * lv));
  if (w === 'talons') { addBleed(e); }
  if (w === 'night') { e.frost = (e.frost || 0) + 0.2 * (1 + 0.08 * lv); if (e.frost >= 1) { e.frost = 0; snare(e, 2); e.shatter = L5; } }
  if (w === 'fathom' && isAir(e) && rng() < 0.3) groundFlyer(e, false);
  if (w === 'fathom' && L5 && e.groundT > 0) addWeak(e);
  if (w === 'fangs') { if (state.seasons || state.hb.seasons > 0) slow(e, 0.3 + 0.05 * lv, 1); }
  if (w === 'argument' && L5 && e.sunderT > 0) stagger(e);
  hhit(e, dmg, punct);
  if (state.boom) { state.boom = false; burstAt(e, 55 * areaMul(), dmg * 1.5, true); }
  if (wears('thread') && !extra) { const o = hf(e, 90).find(x => x !== e); if (o) hhit(o, dmg * 0.15); }
}
const bombAt = (h, t, st) => { // gadget bombs and cannon shells
  const W0 = HWEAPONS[hero.weapon], cannon = W0.type === 'cannon', r = (cannon ? 55 : 62) * areaMul() * (hero.weapon === 'argument' ? 1.3 : 1), lv = weaponLevel();
  fx({ type: 'beam', x: h.x, y: h.y - 30, x2: t.x, y2: t.y - 8, t: 0.15 }); ring(t, r, '#ffb060');
  for (const e of hf(t, r, cannon)) strike(h, e, st.dmg);
  if (W0.type === 'gadget' && lv >= 5 && hero.weapon === 'satchel') burstAt({ x: t.x + 20, y: t.y + 10 }, r * 0.6, st.dmg * 0.4, false);
  if (hero.weapon === 'stormjar') { let from = t; for (const e of hf(t, 150).filter(x => x !== t).slice(0, lv >= 5 ? 5 : 3)) { fx({ type: 'beam', x: from.x, y: from.y - 8, x2: e.x, y2: e.y - 8, t: 0.2 }); strike(h, e, st.dmg * 0.5 * (1 + 0.1 * lv), false, true); from = e; } }
  if (hero.weapon === 'faultline') { const near = nearestRoad(t.x, t.y), p = posAt(M.roadPaths[near.ri], near.d); zone(p.x, p.y, 34 * (1 + 0.08 * lv), lv >= 5 ? 90 : 8, { crack: true, slow: 0.25, c: '#a87840' }); }
};
function healWith(h, st) { // the Seal mends a hurt friend instead of striking
  if (!['seal', 'unanswered'].includes(hero.weapon)) return false;
  const u = [h, ...allies(h, st.range)].filter(v => v.hp < stats(v).maxhp * 0.6 && !(v.noHealT > 0)).sort((a, b) => a.hp / stats(a).maxhp - b.hp / stats(b).maxhp)[0];
  if (!u) return false;
  healUnit(u, st.dmg * 2 * (1 + 0.1 * weaponLevel()) * (1 + softSum(hero.stats.devotion, HERO.base, 1) * 0.5)); fx({ type: 'heal', x: u.x, y: u.y - 20, t: 0.6 });
  if (hero.weapon === 'unanswered') { burstAt(u, 70, st.dmg, true, '#ffe27a'); if (weaponLevel() >= 5) u.unbreakT = Math.max(u.unbreakT, 2); }
  return true;
}
function heroAttack(h, st, foes) {
  const w = hero.weapon, W0 = HWEAPONS[w], type = W0.type, lv = weaponLevel(), L5 = lv >= 5, t = foes[0];
  h.swings = (h.swings || 0) + 1; h.atkT = 0.8;
  SRC = h;
  if (type === 'seal' && healWith(h, st)) { sfx.shot(); SRC = null; return; }
  if (type === 'gadget' || type === 'cannon') {
    bombAt(h, t, st);
    if (w === 'thunder' && L5 && h.swings % 4 === 0) { burstAt(t, 75, st.dmg * 1.5, true, '#ff9a4a'); for (const e of hf(t, 75)) pushBack(e, 40); }
  } else if (type === 'greatsword') {
    const R = 50 * (w === 'comet' ? areaMul() : 1);
    for (const e of foes.filter(e => Math.hypot(e.x - t.x, e.y - t.y) <= R)) { strike(h, e, st.dmg); if (w === 'comet' && h.swings % 4 === 0) stagger(e); }
    if (w === 'comet' && L5 && h.swings % 4 === 0) burstAt(t, 40, st.dmg, false, '#8fb4ff');
    if (w === 'cinders') zone(h.x + h.face * 40, h.y + 8, 45, 2, { burn: true, dps: st.dmg * 0.25 * (1 + 0.1 * lv), c: '#ff7a2a' });
    fx({ type: 'swing', x: h.x, y: h.y, face: h.face, t: 0.25 });
  } else if (type === 'sword' || type === 'claws') {
    for (const e of state.enemies) if (e !== t && e.blockedBy === h && e.hp > 0) strike(h, e, st.dmg, false, true);
    strike(h, t, st.dmg);
    if (w === 'wayfarer' && L5 && h.swings % 5 === 0 && t.hp > 0) strike(h, t, st.dmg);
    fx({ type: 'swing', x: h.x, y: h.y, face: h.face, t: 0.2 });
  } else if (type === 'relic') { // its magic keeps hitting whatever is closest
    const n = foes.slice().sort((a, b) => rdist(a, h) - rdist(b, h))[0];
    const mul = (w === 'grimoire' && L5 && h.swings % 10 === 0 ? 3 : 1) * (w === 'skull' ? 1 + 0.08 * state.voices.length : 1);
    fx({ type: 'beam', x: h.x, y: h.y - 40, x2: n.x, y2: n.y - (isAir(n) ? ALT : 10), t: 0.1 }); strike(h, n, st.dmg * mul);
  } else {
    const shots = w === 'longbow' && L5 ? 2 : 1, kind = type === 'staff' || type === 'seal' ? 'orb' : type === 'bow' ? 'arrow' : 'bolt';
    for (const e of foes.slice(0, shots)) shoot(h, e, kind, st.dmg, { mc: true, through: type === 'crossbow' ? 1 + (w === 'roadwarden' ? lv : 0) : 0, frost: state.frostShots > 0 });
    if (state.frostShots > 0) state.frostShots--;
  }
  SRC = null; sfx.hit();
}
function heroShot(s, e) { // a hero arrow, bolt or spell lands
  const h = s.src, w = hero.weapon, lv = weaponLevel();
  strike(h, e, s.dmg);
  if (s.frost && e.hp > 0) slow(e, 0.4, 2);
  const type = HWEAPONS[w].type;
  if (type === 'staff' && e.hp > 0) slow(e, 0.3 + (w === 'staff' ? 0.03 * lv : 0), 1);
  if (w === 'scepter') for (const o of hf(e, 45 * areaMul())) if (o !== e) strike(h, o, s.dmg * 0.6, false, true);
  if (w === 'lying') zone(e.x, e.y, 30, 0.8 + 0.5 * lv, { lure: true, burst: lv >= 5 ? s.dmg : 0, c: '#ffe98a' });
  if (s.through && !isAir(e)) state.enemies.filter(o => o !== e && o.hp > 0 && !hidden(o) && !camo(o) && !isAir(o) && Math.hypot(o.x - e.x, o.y - e.y) < 60).slice(0, s.through)
    .forEach((o, i) => strike(h, o, s.dmg * 0.7 * (w === 'roadwarden' && lv >= 5 ? 1 + 0.15 * (i + 1) : 1), false, true));
}
function heroKill(e) { // any enemy dying: sparks, voices, gold and chain effects
  const h = heroUnit(); if (!h) return;
  const mine = SRC === h, w = hero.weapon, lv = weaponLevel();
  if (mine && wears('coin')) state.gold += ENEMY[e.kind].bounty * 0.1;
  if (rdist(e, h) <= 160) {
    if (w === 'signet') state.sparks = Math.min(10 + 2 * lv, state.sparks + 1);
    if (w === 'skull') state.voices.push(6 + 0.5 * lv);
  }
  if (w === 'talons' && lv >= 5 && e.bleed > 0) healUnit(h, 8, false);
  if (w === 'harp' && lv >= 5 && e.poisonT > 0) { const o = hf(e, 150)[0]; if (o) addPoison(o, e.poisonDps); }
  if (w === 'cinders' && lv >= 5 && e.burnT > 0) for (const o of hf(e, 60)) addBurn(o);
  if (e.shatter) burstAt(e, 55, 20, true, '#e8f4ff');
  if (mine && wears('fuse') && rng() < 0.2) { const s = SRC; SRC = null; burstAt(e, 55, stats(h).dmg, true); SRC = s; }
  if (mine && hero.armor === 'furnace' && (state.furnaceN = (state.furnaceN || 0) + 1) % 10 === 0) state.boom = true;
  if (wears('poster') && state.posted !== state.wave && ENEMY[e.kind].hp >= 60) { state.posted = state.wave; const g = Math.min(tune.bounty_cap - state.bountyPaid, tune.bounty_gold * 2); if (g > 0) { state.gold += g; state.bountyPaid += g; } }
}
// Damage on its way to someone: returns what is left of it.
function heroDefend(u, dmg) {
  const hb = state.hb;
  if (u.kind !== 'mc') {
    if (hb.homeward > 0 && u.nearHero) dmg *= 0.75;
    if (wears('insignia') && u.nearHero) dmg *= 0.92;
    if (u.mercyT > 0) dmg *= 0.8;
    if (hb.bramble > 0 && u.nearHero) thorns(u, dmg);
    else if (hero.weapon === 'thorn' && weaponLevel() >= 5 && u.nearHero) thorns(u, dmg * 0.25);
    return dmg;
  }
  u.hurtAt = state.t;
  if (hb.unmoved > 0) return 0;
  if (hb.howl > 0) dmg *= 0.6;
  if (hero.armor === 'gatewarden') dmg *= 0.85;
  if (hero.armor === 'twowinters' && u.hp < (u.maxSeen || u.hp) / 2) dmg *= 0.7;
  if (hero.armor === 'burningking') for (const e of hf(u, 60, false)) addBurn(e);
  if (hero.armor === 'wardenstone' && !(state.shellT > 0)) { state.shellT = 20; burstAt(u, 90, stats(u).dmg * 2, true, '#d8d8d8'); return 0; }
  if (dmg >= u.hp) {
    if (hero.armor === 'lastchoir' && !state.sang) { state.sang = true; u.hp = stats(u).maxhp / 2; state.skillCd = 0; return 0; }
    if (wears('tag') && !state.tagged) { state.tagged = true; u.hp = stats(u).maxhp / 4; return 0; }
  }
  return dmg;
}
function thorns(u, dmg) { const lv = hero.weapon === 'thorn' ? weaponLevel() : 0; for (const e of state.enemies) if (e.hp > 0 && !hidden(e) && (e.blockedBy === u || e.target === u) && rdist(e, u) < 50) { hurtEnemy(e, dmg * (1.5 + 0.15 * lv), false, weaponType()); } }
function heroDowned(u) { if (u.kind === 'mc') { if (hero.armor === 'rootbound') { u.down /= 2; u.downMax = u.down; for (const v of allies(u, 130)) healUnit(v, stats(v).maxhp * 0.25); } } else if (wears('bell') && u.nearHero) state.hb.bell = 8; }
function tickHero(dt) {
  const h = heroUnit(), hb = state.hb;
  for (const k in hb) if (hb[k] > 0) { hb[k] -= dt; }
  state.shellT = Math.max(0, (state.shellT || 0) - dt);
  state.voices = state.voices.map(t => t - dt).filter(t => t > 0); if (hero.weapon === 'skull' && weaponLevel() >= 5 && !state.voices.length) state.voices = [9];
  for (const z of state.hz) { // hero fields on the ground
    z.t -= dt; SRC = h || null;
    for (const e of state.enemies) if (e.hp > 0 && !hidden(e) && !isAir(e) && rdist(e, z) <= z.r) {
      if (z.dps) hurtEnemy(e, z.dps * dt, false, weaponType());
      if (z.burn) addBurn(e);
      if (z.slow) slow(e, Math.max(z.slow, e.slowT > 0 ? e.slowK : 0), 0.2);
      if (z.crack) e.cracked = 0.2;
      if (z.frost) e.frost = Math.min(1, (e.frost || 0) + dt * 0.3);
      if (z.lure && !ENEMY[e.kind].boss) e.snareT = Math.max(e.snareT, 0.1);
    }
    if (z.t <= 0 && z.burst) burstAt(z, 55, z.burst, false, '#ffe98a');
    SRC = null;
  }
  state.hz = state.hz.filter(z => z.t > 0);
  for (const e of state.enemies) { if (e.pinned > 0) e.pinned -= dt; if (e.cracked > 0) e.cracked -= dt; }
  if (state.skillCd <= 0 && echoLevel() >= HERO.echoMax) state.echoSpare = Math.max(state.echoSpare, 1);
  for (const u of state.units) { u.nearHero = !!h && u !== h && h.down <= 0 && rdist(u, h) <= 130; if (u.mercyT > 0) u.mercyT -= dt; }
  if (!h) return;
  if (h.down > 0) { h.wasDown = true; h.ramp = 0; return; }
  const st = stats(h); h.maxSeen = st.maxhp;
  if (h.wasDown) { h.wasDown = false; if (wears('warbead')) hb.bead = 10; }
  h.atkT = (h.atkT || 0) - dt;
  if (h.atkT > 0) h.ramp = (h.ramp || 0) + dt; else if (!(hero.weapon === 'claws' && weaponLevel() >= 5 && h.atkT > -3)) h.ramp = 0;
  h.seen = state.enemies.filter(e => e.hp > 0 && rdist(e, h) <= st.range).length;
  if (state.phase !== 'wave') return;
  if (hero.armor === 'mantle') healUnit(h, st.maxhp * 0.01 * dt, false);
  if (wears('honey')) for (const u of state.units) if (u.nearHero) healUnit(u, 2 * dt, false);
  if (hero.weapon === 'fangs') { state.seasonT = (state.seasonT || 0) + dt; const winter = Math.floor(state.seasonT / 8) % 2 === 1;
    if (winter !== state.seasons) { state.seasons = winter; if (weaponLevel() >= 5) burstAt(h, 80, st.dmg * 2, false, winter ? '#bfe6ff' : '#ffd75a'); }
    if (!winter || hb.seasons > 0) h.cd -= dt * (0.25 + 0.05 * weaponLevel()); }
  if (hb.explorer > 0 && (state.ghostT = (state.ghostT || 0) - dt) <= 0) { state.ghostT = 1; const e = strongest(hf(h, 190)); if (e) { SRC = h; fx({ type: 'beam', x: h.x + 26, y: h.y - 30, x2: e.x, y2: e.y - 10, t: 0.2 }); hhit(e, st.dmg * st.rate); SRC = null; } }
  const tick = (key, every, can, act) => { state[key] = (state[key] || 0) - dt; if (state[key] <= 0 && can()) { state[key] = every; act(); } };
  if (wears('bracelet')) tick('flameT', 6, () => hf(h, st.range).length, () => addBurn(hf(h, st.range)[0]));
  if (wears('chainlink')) tick('chainT', 5, () => hf(h, st.range).some(isAir), () => { const e = hf(h, st.range).find(isAir); groundFlyer(e, false); e.groundT = 3; });
}
function waveHero() { // once at the start of every wave
  const h = heroUnit(); if (!h) return;
  if (wears('soldier')) state.toy = true;
  if (wears('acorn')) { const s = roadSpots(h, 220, 1)[0]; if (s) zone(s.x, s.y, 45, 25, { slow: 0.35, c: '#7a9a3a' }); }
  if (wears('soldier')) { const s = roadSpots(h, 250, 1)[0]; if (s) zone(s.x, s.y, 20, 4, { lure: true, c: '#d9b54a' }); }
}
function newBattleHero() { // everything that resets every battle
  Object.assign(state, { hb: {}, hz: [], voices: [], sparks: 0, devoured: 0, echoUse: 0, echoSpare: 0, guardBlock: 4, frostShots: 0, mcLevel: 1 + (wears('medal') ? 2 : 0) });
}
