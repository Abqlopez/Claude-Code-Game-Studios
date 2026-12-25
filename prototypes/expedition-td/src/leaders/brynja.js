// PROTOTYPE - NOT FOR PRODUCTION
// ---- v15: Brynja, Berserker, Axe Thrower --------------------------------------------------
function areaHit(x, y, r, dmg, skip, color) { // a ground blast around a point (not flyers)
  for (const o of state.enemies) if (o !== skip && hittable(o) && Math.hypot(o.x - x, (o.y - y) / PERSP) <= r) hurtEnemy(o, dmg, false, 'might');
  fx({ type: 'ring', x, y, r, t: 0.35, c: color, fill: true });
}
function pushBack(e, d) { if (d > 0 && e.hp > 0 && e.kind !== 'greyback' && e.mode === 'walk') { e.d = Math.max(0, e.d - d); e.blockedBy = null; } }
function brynjaAttack(u, st, foes) {
  const a = u.a, b = u.b, c = u.c || 0, len = a >= 5 ? NUM.brynjaAttack.len_a5 : a >= 4 ? NUM.brynjaAttack.len_a4 : a >= 2 ? NUM.brynjaAttack.len_a2 : a >= 1 ? NUM.brynjaAttack.len_a1 : 1;
  if (!(u.comboT > 0)) u.combo = 0; u.comboT = NUM.brynjaAttack.comboT; // the chain breaks if she stops
  u.combo = (u.combo % len) + 1; const fin = len > 1 && u.combo === len;
  let d = st.dmg * (fin ? tune.brynja_finisher : 1) * (a >= 5 ? 1 + NUM.brynjaAttack.d_a5 * (u.combo - 1) : 1);
  const e = foes.find(o => ELITE[o.kind]) || foes[0]; if (ELITE[e.kind]) d *= tune.brynja_boss; // she goes for the big one
  if (c >= 3) { // the hammer: a direct hit and shockwaves
    hurtEnemy(e, d, false, 'might'); if (c >= 2) pushBack(e, st.knock);
    const R = c >= 5 ? NUM.brynjaAttack.R_c5 : c >= 4 ? NUM.brynjaAttack.R_c4 : NUM.brynjaAttack.R;
    areaHit(e.x, e.y, R, st.dmg * NUM.brynjaAttack.areaHit, e, '#d8b47a');
    if (c >= 4) areaHit(e.x, e.y, R * NUM.brynjaAttack.areaHit_2, st.dmg * NUM.brynjaAttack.areaHit_3, e, '#c8a46a');
    if (c >= 5) areaHit(e.x, e.y, R * NUM.brynjaAttack.areaHit_4, st.dmg * NUM.brynjaAttack.areaHit_5, e, '#b8945a');
    for (const o of state.enemies) if (o !== e && hittable(o) && o.kind !== 'greyback' && Math.hypot(o.x - e.x, o.y - e.y) < R) { o.staggerT = Math.max(o.staggerT, NUM.brynjaAttack.staggerT); if (c >= 5) pushBack(o, st.knock * NUM.brynjaAttack.pushBack); }
    sfx.slam();
  } else {
    const wide = b >= 4 ? (b >= 5 ? NUM.brynjaAttack.wide_b5 : NUM.brynjaAttack.wide_b4) : NUM.brynjaAttack.wide;
    const hit = foes.slice(0, wide); for (const o of foes) if (o.blockedBy === u && !hit.includes(o)) hit.push(o);
    for (const o of hit) {
      hurtEnemy(o, o === e ? d : st.dmg * NUM.brynjaAttack.hurtEnemy, false, 'might'); if (o.hp <= 0) continue;
      if (b >= 2) { addBleed(o); if (b >= 5 && o.bleed >= tune.bleed_max) { o.bleed = 0; hurtEnemy(o, tune.brynja_burst, false, 'might'); fx({ type: 'text', x: o.x, y: o.y - 40, s: T.burst, c: '#ff6a6a', t: 0.7 }); } }
    }
    if (c >= 2) pushBack(e, st.knock);
    if (b >= 3) u.lust = Math.min(NUM.brynjaAttack.lust, (u.lust || 0) + NUM.brynjaAttack.lust_2);
    sfx.hit();
  }
  if (a >= 2 && fin && e.hp > 0 && e.kind !== 'greyback') { e.staggerT = Math.max(e.staggerT, tune.stagger_time); tipOnce('stagger'); }
  if (a >= 3 && fin) { // Brynja's Grasp: throw one into the others
    const t = foes.find(o => o.hp > 0 && o.kind !== 'greyback' && o.mode === 'walk') || e;
    areaHit(t.x, t.y, a >= 4 ? NUM.brynjaAttack.areaHit_a4 : NUM.brynjaAttack.areaHit_6, st.dmg * (a >= 4 ? NUM.brynjaAttack.areaHit_a4_2 : NUM.brynjaAttack.areaHit_7), null, '#ffb060'); pushBack(t, NUM.brynjaAttack.pushBack_2);
    fx({ type: 'text', x: t.x, y: t.y - 44, s: T.throw, c: '#ffcf8a', t: 0.7 });
  }
  fx({ type: 'swing', x: u.x, y: u.y, face: u.face, t: 0.2 });
}
function berserkerAttack(u, st, foes) {
  u.frenzy = Math.min(1, (u.frenzy || 0) + (u.a >= 2 ? NUM.berserkerAttack.frenzy_a2 : NUM.berserkerAttack.frenzy)); u.frenzyT = NUM.berserkerAttack.frenzyT;
  const mist = u.a >= 4 && u.frenzy >= 1, hit = mist ? foes.slice() : foes.slice(0, st.targets);
  for (const o of foes) if (o.blockedBy === u && !hit.includes(o)) hit.push(o);
  for (const o of hit) {
    hurtEnemy(o, st.dmg, false, 'might');
    if (o.hp > 0 && u.b >= 2) addBleed(o);
    if (o.hp <= 0 && u.b >= 4) { u.frenzyT = NUM.berserkerAttack.frenzyT_2; u.hp = Math.min(st.maxhp, u.hp + NUM.berserkerAttack.hp); } // Bloodbath
  }
  fx({ type: mist ? 'ring' : 'swing', x: u.x, y: u.y, face: u.face, r: st.range, t: 0.2, c: '#ff7a5a' }); sfx.hit();
}
function axeAttack(u, st, foes) {
  u.shotN = (u.shotN || 0) + 1; const e = foes[0];
  if (u.a >= 4 && u.shotN % 4 === 0) { // Great Axe: out and back through a line
    const line = thrust(u, e, st.range, NUM.axeAttack.thrust); for (let i = 0; i < NUM.axeAttack.i_limit; i++) for (const o of line) hurtEnemy(o, st.dmg * NUM.axeAttack.hurtEnemy, false, 'might', true);
    fx({ type: 'spear', x: u.x, y: u.y, x2: e.x, y2: e.y, t: 0.25 }); sfx.strike(); return;
  }
  shoot(u, e, 'star', st.dmg, { punct: st.punct });
  if (u.a >= 3) for (const o of foes.filter(o => o !== e && Math.hypot(o.x - e.x, o.y - e.y) < NUM.axeAttack.hypot_limit).slice(0, NUM.axeAttack.slice)) shoot(u, o, 'star', st.dmg * NUM.axeAttack.shoot, { punct: st.punct }); // Ricochet
  if (u.b >= 3 && isAir(e)) { e.groundT = NUM.axeAttack.groundT; tipOnce('ground'); } // Wing Clipper
  sfx.shot();
}
function specials(u, st, foes, dt) {
  if (u.kind === 'brynja') { u.comboT = (u.comboT || 0) - dt; u.rematchT = Math.max(0, (u.rematchT || 0) - dt); u.lust = Math.max(0, (u.lust || 0) - dt * NUM.specials.lust); }
  if (u.kind === 'berserker') { u.frenzyT = (u.frenzyT || 0) - dt; if (u.frenzyT <= 0) u.frenzy = Math.max(0, (u.frenzy || 0) - dt * NUM.specials.frenzy); }
  if (u.kind === 'axethrower' && u.b >= 4 && (u.rainCd = (u.rainCd === undefined ? NUM.specials.rainCd : u.rainCd) - dt) <= 0 && foes.length) { // Axe Rain
    u.rainCd = NUM.specials.rainCd_2; const t = foes[0]; areaHit(t.x, t.y, NUM.specials.areaHit, st.dmg * NUM.specials.areaHit_2, null, '#d8dde6'); sfx.slam();
  } // abilities on their own timers (they fire on their own for now)
  if (u.kind === 'ryo') {
    u.manifT = Math.max(0, (u.manifT || 0) - dt); u.manifCd = (u.manifCd || 0) - dt; u.armyCd = (u.armyCd || 0) - dt; u.armyT = Math.max(0, (u.armyT || 0) - dt);
    if (u.armyT > 0) for (const e of state.enemies) if (e.hp > 0 && !hidden(e) && !camo(e) && e.mode !== 'gather') hurtEnemy(e, tune.army_dps * dt, false, 'finesse');
  }
  if (u.kind === 'ninja') {
    u.smokeCd = (u.smokeCd || NUM.specials.smokeCd) - dt; u.blinkCd = (u.blinkCd || NUM.specials.blinkCd) - dt; u.stormCd = (u.stormCd || NUM.specials.stormCd) - dt;
    if (u.a >= 3 && u.smokeCd <= 0 && foes.length) { // Smoke Bomb: staggered, and they let go of their target
      u.smokeCd = NUM.specials.smokeCd_2; const t = foes[0];
      for (const e of state.enemies) if (e.hp > 0 && Math.hypot(e.x - t.x, e.y - t.y) < NUM.specials.hypot_limit) { e.staggerT = Math.max(e.staggerT, NUM.specials.staggerT); e.blockedBy = null; e.target = null; }
      fx({ type: 'puff', x: t.x, y: t.y, t: 0.9, r: 60 }); tipOnce('stagger');
    }
    if (u.a >= 4 && u.blinkCd <= 0 && foes.length) { // Shadow Strike
      u.blinkCd = NUM.specials.blinkCd_2; const t = [...foes].sort((p, q) => q.hp - p.hp)[0];
      hurtEnemy(t, st.dmg * NUM.specials.hurtEnemy, false, 'finesse'); fx({ type: 'text', x: t.x, y: t.y - 40, s: T.shadow_strike, c: '#c89cff', t: 1 }); sfx.strike();
    }
    if (u.b >= 4 && u.stormCd <= 0 && foes.length) { // Storm of Steel
      u.stormCd = NUM.specials.stormCd_2; for (const e of foes) hurtEnemy(e, st.dmg * NUM.specials.hurtEnemy_2, false, 'finesse');
      fx({ type: 'ring', x: u.x, y: u.y, r: st.range, t: 0.4, c: '#d8d8d8' }); sfx.shot();
    }
  }
  if (u.kind === 'monk') {
    u.palmCd = (u.palmCd || NUM.specials.palmCd) - dt; u.hundredCd = (u.hundredCd || NUM.specials.hundredCd) - dt;
    if (u.b >= 2 && u.palmCd <= 0) { // Spirit Palm: a short-range chi blast
      const t = enemiesInRange(u, NUM.specials.enemiesInRange, false)[0];
      if (t) { u.palmCd = NUM.specials.palmCd_2; hurtEnemy(t, st.dmg * NUM.specials.hurtEnemy_3, false, 'might'); fx({ type: 'text', x: t.x, y: t.y - 30, s: '*', c: '#ffcf8a', t: 0.4 }); }
    }
    if (u.b >= 4 && u.hundredCd <= 0) { // Hundred Palms
      const all = enemiesInRange(u, NUM.specials.enemiesInRange_2, false);
      if (all.length) { u.hundredCd = NUM.specials.hundredCd_2; for (const e of all) hurtEnemy(e, st.dmg * NUM.specials.hurtEnemy_4, false, 'might'); fx({ type: 'ring', x: u.x, y: u.y, r: 130, t: 0.5, c: '#ffcf8a', fill: true }); sfx.slam(); }
    }
  }
}
