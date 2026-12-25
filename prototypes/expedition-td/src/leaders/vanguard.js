// PROTOTYPE - NOT FOR PRODUCTION
// ---- v11: The Vanguard, Knight and Spearman ----------------------------------------------
const hittable = e => e.hp > 0 && !hidden(e) && !camo(e) && !isAir(e) && e.mode !== 'gather';
function thrust(u, e, R, n) { // a spear thrust: the target, then whoever is lined up with it
  const dd = Math.max(1, dist(u, e)), x2 = u.x + (e.x - u.x) / dd * R, y2 = u.y + (e.y - u.y) / dd * R;
  return [e, ...state.enemies.filter(o => o !== e && hittable(o) && rdist(o, u) <= R + NUM.thrust.rdist_limit && segDist(u.x, u.y, x2, y2, o.x, o.y) < NUM.thrust.segDist_limit).sort((p, q) => dist(p, u) - dist(q, u))].slice(0, n);
}
function vanguardSpecials(u, st, dt) {
  u.callCd = (u.callCd || 0) - dt; u.callT = Math.max(0, (u.callT || 0) - dt); u.orderCd = (u.orderCd || 0) - dt; u.orderT = Math.max(0, (u.orderT || 0) - dt);
  u.momT = (u.momT || 0) - dt; if (u.momT <= 0) { u.mom = 0; u.finN = 0; }
  if (u.a >= 5) { // Living Fortress
    u.fort = (u.fort || 0) + dt * (u.engaged + (u.guardN || 0));
    if (u.fort >= tune.fort_stacks) {
      u.fort = 0; fx({ type: 'ring', x: u.x, y: u.y, r: 130, t: 0.5, c: '#9fd0ff', fill: true }); sfx.slam(); state.shake = Math.max(state.shake, 0.2);
      for (const e of state.enemies) if (hittable(e) && rdist(e, u) <= NUM.vanguardSpecials.rdist_limit) { hurtEnemy(e, tune.fort_damage, false, 'might'); if (e.kind !== 'alpha' && (e.mode === 'walk' || e.called)) { e.d = Math.max(0, e.d - tune.fort_push); e.blockedBy = null; if (e.called) { e.called = false; e.mode = 'join'; } } }
    }
  }
  if (u.b >= 3) { // Shield Deployment: the spiked shield stands on the road next to him
    if (!u.sh) { const n = nearestRoad(u.x, u.y), p = posAt(M.roadPaths[n.ri], n.d); u.sh = { x: p.x, y: p.y }; }
    const k = u.b >= 5 ? NUM.vanguardSpecials.k_b5 : u.b >= 4 ? NUM.vanguardSpecials.k_b4 : 1, R = spikeR(u), sl = Math.min(NUM.vanguardSpecials.sl, tune.spike_slow + (u.b >= 4 ? NUM.vanguardSpecials.sl_b4 : 0) + (u.b >= 5 ? NUM.vanguardSpecials.sl_b5 : 0));
    for (const e of state.enemies) if (hittable(e) && rdist(e, u.sh) <= R) { hurtEnemy(e, tune.spike_dps * k * dt, false, 'might'); e.slowK = e.slowT > 0 ? Math.max(e.slowK, e.kind === 'alpha' ? sl * NUM.vanguardSpecials.slowK_alpha : sl) : e.kind === 'alpha' ? sl * NUM.vanguardSpecials.slowK_alpha_2 : sl; e.slowT = Math.max(e.slowT, NUM.vanguardSpecials.slowT); }
  }
  if (u.c >= 4) { // Spear Toss
    u.spearCd = (u.spearCd === undefined ? NUM.vanguardSpecials.spearCd : u.spearCd) - dt;
    if (u.spearCd <= 0) {
      const R = st.range * NUM.vanguardSpecials.R, t = enemiesInRange(u, R, false).sort((p, q) => q.hp - p.hp)[0];
      if (t) { u.spearCd = tune.toss_spear_every * (u.c >= 5 ? NUM.vanguardSpecials.spearCd_c5 : 1); for (const e of thrust(u, t, R, NUM.vanguardSpecials.thrust)) hurtEnemy(e, st.dmg * tune.toss_spear_mul * (u.c >= 5 ? NUM.vanguardSpecials.hurtEnemy_c5 : 1), false, 'might', true); fx({ type: 'spear', x: u.x, y: u.y, x2: t.x, y2: t.y, t: 0.35 }); sfx.strike(); }
    }
  }
}
const spikeR = u => tune.spike_radius * (u.b >= 5 ? NUM.spikeR.amount_b5 : 1);
function vanguardAttack(u, st, foes) {
  if (u.c >= 3) { for (const e of thrust(u, foes[0], st.range, u.c >= 5 ? NUM.vanguardAttack.thrust_c5 : NUM.vanguardAttack.thrust)) hurtEnemy(e, st.dmg, false, 'might', true); fx({ type: 'spear', x: u.x, y: u.y, x2: foes[0].x, y2: foes[0].y, t: 0.15 }); sfx.hit(); return; }
  const hit = foes.slice(0, st.targets); for (const e of foes) if (e.blockedBy === u && !hit.includes(e)) hit.push(e); // everyone he holds gets hit
  for (const e of hit) { hurtEnemy(e, st.dmg, false, 'might'); if (u.b >= 4 && e.hp > 0) { addBleed(e); if (u.b >= 5) addBleed(e); } }
  if (u.b >= 4) { u.mom = Math.min(NUM.vanguardAttack.mom, (u.mom || 0) + 1); u.momT = NUM.vanguardAttack.momT; }
  if (u.b >= 5 && (u.finN = (u.finN || 0) + 1) >= tune.finisher_hits) { u.finN = 0; const t = foes.filter(e => e.hp > 0).sort((p, q) => q.hp - p.hp)[0]; if (t) { hurtEnemy(t, st.dmg * tune.finisher_mul, false, 'might'); fx({ type: 'text', x: t.x, y: t.y - 44, s: T.finisher, c: '#ff9a5a', t: 0.8 }); sfx.strike(); } }
  fx({ type: 'swing', x: u.x, y: u.y, face: u.face, t: 0.2 }); sfx.hit();
}
function knightAttack(u, st, foes) {
  const hit = foes.slice(0, st.targets); for (const e of foes) if (e.blockedBy === u && !hit.includes(e)) hit.push(e);
  u.bashN = (u.bashN || 0) + 1; const bash = u.b >= 3 && u.bashN % 3 === 0;
  for (const e of hit) {
    hurtEnemy(e, st.dmg, false, 'might'); if (e.hp <= 0) continue;
    if (bash && e.kind !== 'alpha') { e.staggerT = Math.max(e.staggerT, tune.stagger_time); tipOnce('stagger'); }
    if (bash && u.b >= 4 && e.kind !== 'alpha' && e.mode === 'walk') { e.d = Math.max(0, e.d - NUM.knightAttack.d); e.blockedBy = null; } // Champion
  }
  fx({ type: u.b >= 4 ? 'ring' : 'swing', x: u.x, y: u.y, face: u.face, r: st.range, t: 0.2, c: '#d8dde6' }); sfx.hit();
}
function spearmanAttack(u, st, foes) {
  const t = foes.find(e => RESISTS[e.kind] && RESISTS[e.kind].includes('finesse')) || foes[0]; // Armored first: that is his job
  for (const e of thrust(u, t, st.range, st.targets)) {
    let d = st.dmg; if ((RESISTS[e.kind] || []).includes('finesse')) d *= tune.spear_armor;
    if (u.a >= 3 && ELITE[e.kind]) d *= NUM.spearmanAttack.d; // Brace
    const held = e.blockedBy || (e.mode === 'attack' ? e.target : null); if (u.b >= 3 && held && held.kind === 'knight') d *= NUM.spearmanAttack.d_2; // Set Spears
    hurtEnemy(e, d, false, 'finesse', true);
  }
  fx({ type: 'spear', x: u.x, y: u.y, x2: t.x, y2: t.y, t: 0.15 }); sfx.hit();
}
