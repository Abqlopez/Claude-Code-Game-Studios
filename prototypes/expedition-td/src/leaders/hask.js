// PROTOTYPE - NOT FOR PRODUCTION
// ---- v8: Hask, Hound, Scout -------------------------------------------------------------
const haskUp = (need = 0, p = 'a') => state.units.find(h => h.kind === 'hask' && h.down <= 0 && (h[p] || 0) >= need);
const instinct = () => state.units.some(h => h.kind === 'hask' && h.down <= 0) ? tune.hask_instinct : 1; // Hunter's Instinct
function heartseeker(u, st, e, d) { // a slow aimed shot: pierces a line, Puncture, guaranteed crit
  const dx = e.x - u.x, dy = aimY(e) - (u.y - 34), len = Math.hypot(dx, dy) || 1, reach = Math.max(len + NUM.heartseeker.reach, st.range);
  const ex = u.x + dx / len * reach, ey = u.y - 34 + dy / len * reach, cap = u.a >= 5 ? NUM.heartseeker.cap_a5 : NUM.heartseeker.cap;
  const line = state.enemies.filter(o => o.hp > 0 && !hidden(o) && (o === e || (!isAir(o) && !camo(o))) && segDist(u.x, u.y - 34, ex, ey, o.x, aimY(o)) < NUM.heartseeker.segDist_limit)
    .sort((p, q) => Math.hypot(p.x - u.x, p.y - u.y) - Math.hypot(q.x - u.x, q.y - u.y)).slice(0, cap);
  if (!line.includes(e)) line.push(e);
  for (const o of line) hurtEnemy(o, d * tune.heartseeker_mul * (u.a >= 5 && ELITE[o.kind] ? tune.apex_crit : NUM.heartseeker.hurtEnemy), true, 'finesse', true);
  shoot(u, e, 'snipe', 0); fx({ type: 'text', x: e.x, y: e.y - 46, s: T.heartseeker, c: '#ffe28a', t: 0.8 }); sfx.strike();
}
function haskShoot(u, st, foes) {
  let e = foes[0];
  u.shotN = (u.shotN || 0) + 1;
  const marking = u.c >= 2 && (u.c >= 4 || u.shotN % 2 === 0); // Read the Wild: marks every shot
  if (marking) { // Mark goes on the biggest unmarked threat in range
    const lim = u.c >= 4 ? NUM.haskShoot.lim_c4 : 1, n = state.enemies.filter(x => x.haskMark && x.markT > 0 && x.hp > 0).length;
    const t = foes.filter(x => !(x.markT > 0)).sort((p, q) => q.hp - p.hp)[0];
    if (n < lim && t) e = t;
  }
  let d = st.dmg; if (u.b >= 3 && e.snareT > 0) d *= NUM.haskShoot.d; // Easy Prey
  if (u.a >= 3 && u.shotN % (u.a >= 4 ? NUM.haskShoot.amount_a4 : NUM.haskShoot.amount) === 0) { heartseeker(u, st, e, d); if (marking) markIt(e); return; }
  const crit = (st.crit && rng() < NUM.haskShoot.rng_limit) || (u.a >= 5 && !!ELITE[e.kind]);
  shoot(u, e, 'arrow', d * (crit ? (u.a >= 5 && ELITE[e.kind] ? tune.apex_crit : NUM.haskShoot.shoot) : 1), { crit, haskMark: marking }); sfx.shot();
}
function markIt(e) { e.haskMark = true; e.markT = Math.max(e.markT, tune.hask_mark_time); tipOnce('mark'); }
function passMark(e) { // Hunt's Trail: the Mark jumps to the next biggest threat
  if (!haskUp(3, 'c')) return;
  const t = state.enemies.filter(o => o !== e && o.hp > 0 && !hidden(o) && !(o.markT > 0) && Math.hypot(o.x - e.x, o.y - e.y) < NUM.passMark.hypot_limit).sort((p, q) => q.hp - p.hp)[0];
  if (t) { markIt(t); fx({ type: 'text', x: t.x, y: t.y - 40, s: T.trail, c: '#ff8a3a', t: 0.7 }); }
}
function trapSpot(u, big) { // a point on a road inside his range, away from other traps
  const r = stats(u).range, spots = [];
  M.roadPaths.forEach((P, ri) => { for (let d = NUM.trapSpot.d; d < P.total - NUM.trapSpot.d_limit; d += NUM.trapSpot.d_2) { const q = posAt(P, d); if (rdist(q, u) <= r && !state.traps.some(t => Math.hypot(t.x - q.x, t.y - q.y) < NUM.trapSpot.hypot_limit)) spots.push({ x: q.x, y: q.y, ri, d }); } });
  if (!spots.length) return null;
  const busy = spots.filter(q => state.enemies.some(e => e.mode === 'walk' && e.ri === q.ri && e.d < q.d && q.d - e.d < NUM.trapSpot.d_limit_2)); // ahead of enemies
  const pool = busy.length ? busy : spots;
  return Object.assign(pool[Math.floor(rng() * pool.length)], { big, owner: u.id });
}
function springTrap(t, u, seen = new Set()) {
  if (seen.has(t)) return; seen.add(t); t.done = true;
  const r = t.big ? NUM.springTrap.r : NUM.springTrap.r_2, hits = state.enemies.filter(e => e.hp > 0 && !isAir(e) && (e.mode === 'walk' || e.mode === 'attack' || e.mode === 'join') && Math.hypot(e.x - t.x, e.y - t.y) < r);
  if (t.big) {
    let eaten = 0;
    for (const e of hits) {
      if ((e.kind === 'brushhare' || e.kind === 'fieldrats') && eaten < tune.pit_swallow) { eaten++; hurtEnemy(e, e.hp + 1); }
      else { e.stun = Math.max(e.stun, NUM.springTrap.stun); hurtEnemy(e, tune.trap_damage * NUM.springTrap.hurtEnemy, false, 'finesse'); }
    }
    fx({ type: 'text', x: t.x, y: t.y - 30, s: T.pitfall, c: '#ffcf8a', t: 0.9 });
  } else {
    for (const e of hits.slice(0, 1)) {
      if (u.b >= 3) { e.snareT = Math.max(e.snareT, tune.snare_time); tipOnce('snare'); } else { e.slowT = NUM.springTrap.slowT; e.slowK = NUM.springTrap.slowK; }
      if (u.b >= 2) hurtEnemy(e, tune.trap_damage, false, 'finesse');
      fx({ type: 'text', x: e.x, y: e.y - 36, s: u.b >= 3 ? T.snared : T.slowed, c: '#bff0a0', t: 0.7 });
    }
  }
  fx({ type: 'puff', x: t.x, y: t.y, t: 0.4, r: r });
  if (u.b >= 5) for (const o of state.traps) if (!o.done && Math.hypot(o.x - t.x, o.y - t.y) < NUM.springTrap.hypot_limit) springTrap(o, u, seen); // Master Trapper: traps chain
}
function haskSpecials(u, st, dt) {
  u.trapCd = (u.trapCd || NUM.haskSpecials.trapCd) - dt; u.pitCd = (u.pitCd || NUM.haskSpecials.pitCd) - dt; u.calledCd = (u.calledCd || NUM.haskSpecials.calledCd) - dt;
  const mine = state.traps.filter(t => t.owner === u.id);
  if (u.b >= 1 && u.trapCd <= 0) { u.trapCd = tune.trap_every / grow(u.b - 1, GOLDEN.haskTraps); if (mine.filter(t => !t.big).length < (u.b >= 2 ? NUM.haskSpecials.length_limit_b2 : NUM.haskSpecials.length_limit)) { const q = trapSpot(u, false); if (q) state.traps.push(q); } }
  if (u.b >= 4 && u.pitCd <= 0) { u.pitCd = tune.pit_every / grow(u.b - 1, GOLDEN.haskTraps); if (mine.filter(t => t.big).length < NUM.haskSpecials.length_limit_2) { const q = trapSpot(u, true); if (q) state.traps.push(q); } }
  for (const t of mine) {
    if (t.done) continue;
    if (u.b >= 4) { const b = state.enemies.find(e => e.kind === 'badger' && e.mode === 'tell' && Math.hypot(e.x - t.x, e.y - t.y) < NUM.haskSpecials.hypot_limit); // caught underground
      if (b) { b.t = 0; b.snareT = tune.snare_time * NUM.haskSpecials.snareT; t.done = true; fx({ type: 'text', x: b.x, y: b.y - 30, s: T.caught, c: '#bff0a0', t: 0.9 }); continue; } }
    if (state.enemies.some(e => e.hp > 0 && !isAir(e) && e.mode === 'walk' && Math.hypot(e.x - t.x, e.y - t.y) < (t.big ? NUM.haskSpecials.hypot_limit_2 : NUM.haskSpecials.hypot_limit_3))) springTrap(t, u);
  }
  state.traps = state.traps.filter(t => !t.done);
  if (u.c >= 3) for (const m of state.enemies) if (m.haskMark && m.markT > 0) for (const o of state.enemies) if (o.kind === 'badger' && Math.hypot(o.x - m.x, o.y - m.y) < NUM.haskSpecials.hypot_limit_4) o.revealT = NUM.haskSpecials.revealT;
  if (u.a >= 4 && u.calledCd <= 0 && state.phase === 'wave') { // Called Shot: he picks the biggest threat anywhere
    const t = state.enemies.filter(e => e.hp > 0 && !hidden(e) && e.mode !== 'gather' && (!camo(e) || detects(u, e))).sort((p, q) => ((q.markT > 0) - (p.markT > 0)) || (q.hp - p.hp))[0];
    if (t) { u.calledCd = u.a >= 5 ? tune.called_every * NUM.haskSpecials.calledCd_a5 : tune.called_every; heartseeker(u, st, t, st.dmg); fx({ type: 'text', x: u.x, y: u.y - 76, s: T.called_shot, c: '#ffe28a', t: 0.9 }); }
  }
}
function followerSpecials(u, st, foes, dt) {
  if (u.kind === 'rarcher' && u.b >= 4 && (u.falconCd = (u.falconCd || 1) - dt) <= 0) { // Falconer: hunts flyers across a wide area
    const t = enemiesInRange(u, st.range * NUM.followerSpecials.enemiesInRange, true).filter(isAir).sort((p, q) => p.hp - q.hp)[0];
    if (t) { u.falconCd = NUM.followerSpecials.falconCd; hurtEnemy(t, st.dmg * NUM.followerSpecials.hurtEnemy, false, 'finesse'); fx({ type: 'text', x: t.x, y: aimY(t) - 20, s: T.falcon, c: '#e8d8b0', t: 0.5 }); }
  }
}
function volley(u, st, t) { // arrows rain on an area
  const r = u.a >= 4 ? NUM.volley.r_a4 : NUM.volley.r;
  for (const e of state.enemies) if (e.hp > 0 && !hidden(e) && !camo(e) && e.mode !== 'gather' && Math.hypot(e.x - t.x, e.y - t.y) < r) {
    hurtEnemy(e, st.dmg, false, 'finesse');
    if (u.a >= 4) { e.volN = state.t - (e.volT || -9) < NUM.volley.t_limit ? (e.volN || 0) + 1 : 1; e.volT = state.t; if (e.volN >= NUM.volley.volN_limit) { e.slowT = NUM.volley.slowT; e.slowK = Math.max(e.slowK, NUM.volley.slowK); } }
  }
  fx({ type: 'storm', x: t.x, y: t.y, r, t: 0.7 });
}
// ---- Houndmaster: he stays back, his hounds run onto the path ----------------------------
const ownerOf = u => u.pet ? state.units.find(v => v.id === u.pet) : null;
const leash = o => tune.hound_leash * grow(o.b - 1, tune.long_leash - 1) * (leaderFor(o) ? (1 + tune.ranger_buff) : 1); // Hask: more range
function postOf(o, i, n) { const r = nearestRoad(o.x, o.y), P = M.roadPaths[r.ri]; return posAt(P, Math.max(0, Math.min(P.total, r.d + (i - (n - 1) / 2) * 26))); }
function syncPets(o) {
  const want = o.a >= 4 ? tune.hound_count : o.a >= 2 ? NUM.syncPets.want_a2 : 1, have = state.units.filter(v => v.pet === o.id);
  for (let i = have.length; i < want; i++) { const q = postOf(o, i, want), h = addUnit('hound', q.x, q.y); h.pet = o.id; h.spent = 0; h.slot = i; }
}
function movePets(dt) {
  for (const h of state.units) {
    if (h.kind !== 'hound') continue;
    const o = ownerOf(h); if (!o) { h.dead = true; continue; }
    if (h.down > 0) continue;
    const n = state.units.filter(v => v.pet === o.id).length, home = postOf(o, h.slot || 0, n), L = leash(o);
    if (state.enemies.some(e => e.blockedBy === h && e.hp > 0)) continue; // holding one: stay
    if (h.chase && (h.chase.hp <= 0 || rdist(h.chase, o) > L * NUM.movePets.rdist_limit)) h.chase = null;
    if (h.chase) h.chase.revealT = Math.max(h.chase.revealT || 0, NUM.movePets.revealT); // Bloodhound: it can't hide from him
    const t = state.phase === 'wave' && (h.chase || state.enemies.filter(e => e.hp > 0 && !isAir(e) && !hidden(e) && e.mode !== 'gather' && detects(h, e) && rdist(e, o) <= L)
      .sort((p, q) => Math.hypot(p.x - h.x, p.y - h.y) - Math.hypot(q.x - h.x, q.y - h.y))[0]);
    const dest = t || home, dd = Math.hypot(dest.x - h.x, dest.y - h.y);
    if (dd > (t ? NUM.movePets.dd_limit : NUM.movePets.dd_limit_2)) { const m = Math.min(dd, tune.hound_speed * dt); h.x += (dest.x - h.x) / dd * m; h.y += (dest.y - h.y) / dd * m; h.face = dest.x < h.x ? -1 : 1; }
  }
}
function houndBite(h, st, e) {
  const o = ownerOf(h) || { a: 0, b: 0 }; h.bite = e;
  let d = st.dmg * (e.kind === 'badger' && o.b >= 1 ? grow(o.b, GOLDEN.houndHidden) : 1); // Bloodhound path: harder bites on Hidden
  if (o.a >= 4 && state.units.filter(v => v.pet === h.pet && v.bite === e && v.down <= 0).length >= NUM.houndBite.length_limit) { d *= tune.pack_bonus; if ((e.packShown || 0) < state.t - 1) { e.packShown = state.t; fx({ type: 'text', x: e.x, y: e.y - 40, s: T.pack, c: '#ff8a7a', t: 0.6 }); } }
  hurtEnemy(e, d, false, 'might');
  for (const x of state.enemies) if (x !== e && x.blockedBy === h && x.hp > 0) hurtEnemy(x, st.dmg, false, 'might');
  if (o.a >= 3 && e.hp > 0 && state.t - (e.dragT || -9) > NUM.houndBite.t_limit) { e.dragT = state.t; e.staggerT = tune.stagger_time; tipOnce('stagger'); } // Drag Down: once every 2 s per enemy
  if (o.b >= 3) for (const x of state.enemies) if (x.kind === 'badger' && Math.hypot(x.x - h.x, x.y - h.y) < NUM.houndBite.hypot_limit) x.revealT = Math.max(x.revealT || 0, NUM.houndBite.revealT); // On the Scent
  if (o.b >= 4 && e.kind === 'badger' && e.hp > 0) h.chase = e; // Bloodhound
  fx({ type: 'swing', x: h.x, y: h.y, face: h.face, t: 0.15 }); sfx.hit();
}
