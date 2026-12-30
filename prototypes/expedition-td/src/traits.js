// PROTOTYPE - NOT FOR PRODUCTION
// ---- Enemy rules (Stage 2): resistances, what breaks them, and each creature's own rule. --
const R = FOE_RULE;
function popup(e, s, c, key = 'popT', gap = 0.8, t = 0.7) { // one line over an enemy, not too often
  if (state.t - (e[key] ?? -9) < gap) return false;
  e[key] = state.t; fx({ type: 'text', x: e.x, y: e.y - (isAir(e) ? ALT + 34 : ENEMY[e.kind].r * 2 + 22), s, c, t }); return true;
}
// Is this resisted type getting through right now?
const breaks = (e, type) => e.sunderT > 0 || (type === 'might' && e.burnT > 0) || (type === 'arcana' && e.crackT > 0) || (type === 'devotion' && e.holeT > 0) || (type === 'artifice' && e.weak > 0);
function resistHit(e, dmg, type, punct) { // loud either way: a dull tink, or a bright crack
  if (!type) return dmg;
  if (punct && e.res.includes('devotion')) { e.holeT = R.hole_time; popup(e, T.holed, '#ffe27a', 'breakT'); }
  if (e.res.includes(type) && !breaks(e, type)) {
    if (punct && type === 'finesse') { popup(e, T.cracked, '#ffd75a', 'breakT'); return dmg * tune.puncture_mul; }
    e.flash = 0;
    if (popup(e, T.resisted, '#b8b0a0', 'resShown', NUM.hurtEnemy.t_limit)) { fx({ type: 'ring', x: e.x, y: e.y - (isAir(e) ? ALT : 10), r: 9, t: 0.2, c: '#d8d8d8' }); sfx.tink(); }
    return dmg * (e.stripT > state.t ? tune.resist_mul + (1 - tune.resist_mul) * e.stripK : tune.resist_mul);
  }
  const answer = e.res.includes(type) || (e.res.includes('finesse') && (type === 'might' || punct));
  if (answer && popup(e, T.cracked, '#ffd75a', 'breakT', 1.2)) { fx({ type: 'ring', x: e.x, y: e.y - (isAir(e) ? ALT : 10), r: 20, t: 0.3, c: '#ffd75a' }); sfx.crack(); }
  return dmg;
}
// Before damage lands. Returns [who takes it, how much]; 0 means nothing.
let PIERCING = false;
function foeGuard(e, dmg, punct) {
  if (SRC && SRC.dizzyT > 0 && rng() < R.miss) { popup(e, T.missed, '#c8a0ff'); return [e, 0]; }
  if (ENEMY[e.kind].r <= 13 && !punct && !PIERCING && !isAir(e)) {
    const bull = state.enemies.find(g => g !== e && g.hp > 0 && ENEMY[g.kind].guard && g.ri === e.ri && g.d > e.d && Math.hypot(g.x - e.x, g.y - e.y) < R.guard_r);
    if (bull) { popup(e, T.shielded, '#e8eef2'); e = bull; }
  }
  const D = ENEMY[e.kind];
  if (D.claw && SRC && (SRC.y >= e.y ? 1 : -1) === e.claw) { popup(e, T.claw_side, '#d88868'); dmg *= R.claw_half; }
  if (e.stillT > 0) { popup(e, T.unmoved, '#f8d878'); dmg *= R.still_take; }
  if (e.rock > 0 && SRC && nearestOn(M.roadPaths[e.ri], SRC.x, SRC.y).d > e.d) { // shots from ahead hit the boulder
    e.rock -= dmg; popup(e, e.rock > 0 ? T.boulder : T.boulder_broke, '#c8a850'); return [e, 0];
  }
  return [e, dmg];
}
function afterHit(e, dmg) {
  const D = ENEMY[e.kind]; e.quietT = 0;
  if (D.curl && !(e.curlCd > 0) && !(e.staggerT > 0) && e.mode === 'walk') { e.curlT = R.curl_time; e.curlCd = R.curl_cd; e.blockedBy = null; popup(e, T.curls, '#c2a874'); }
  if (D.sand && !e.risen && dmg >= e.maxhp * R.big_hit && e.hp > 0) fall(e);
  if (D.shell && !e.broke && e.hp > 0 && e.hp < e.maxhp / 2) { e.broke = true; e.res = []; popup(e, T.shell_breaks, '#ffd75a', 'breakT', 0, 1.2); litter(e, D.shell); }
  if (D.pieces && e.hp > 0) while ((e.shed || 0) < 2 && e.hp < e.maxhp * (2 - (e.shed || 0)) / 3) { e.shed = (e.shed || 0) + 1; litter(e, D.pieces); }
}
function litter(e, [kind, n]) { // small ones spill out where it stands
  for (let i = 0; i < n; i++) {
    const c = spawn(kind, e.ri); c.mode = 'walk'; c.d = Math.max(0, e.d + (i - n / 2) * 9); const p = posAt(M.roadPaths[e.ri], c.d); c.x = p.x; c.y = p.y + c.off;
  }
}
function fall(e) { // down, for a moment: it may get back up
  e.risen = true; e.back = e.mode; e.mode = 'downed'; e.t = R.rise_wait; e.hp = Math.max(1, e.hp); e.blockedBy = null;
  popup(e, ENEMY[e.kind].sand ? T.to_sand : T.falls, '#e8d0a0', 'popT', 0, 1.4);
}
function foeDies(e) { // false: it is not dead yet
  const D = ENEMY[e.kind];
  if ((D.rise || D.sand) && !e.risen && !(e.burnT > 0) && !(D.rise && e.poisonT > 0)) { e.hp = 1; fall(e); return false; }
  if (D.brood) litter(e, D.brood);
  if (!D.boss && !D.small && !D.wake && !e.woken && !D.flying) (state.fallen || (state.fallen = [])).push({ kind: e.kind, ri: e.ri, d: e.d, x: e.x, y: e.y });
  return true;
}
const near = (a, b, r) => Math.hypot(a.x - b.x, a.y - b.y) < r;
// Never Falter (Bannerman) and Clean Bandages (Medic) shake off what enemies put on your people.
const cleansed = u => state.units.some(s => s.kind === 'bannerman' && s.down <= 0 && s.b >= 3 && rdist(s, u) <= reach(s))
  || state.stations.some(t => near(t, u, SUP.medic.stationR) && state.units.some(s => s.id === t.owner && s.down <= 0 && s.a >= 2));
// Each step for each living enemy. true: it does nothing else this step.
function foeStep(e, dt) {
  const D = ENEMY[e.kind];
  for (const k of ['crackT', 'holeT', 'curlT', 'curlCd', 'roarT', 'veilT']) if (e[k] > 0) e[k] -= dt;
  if (D.unshakable) {
    if (e.stun > 0 || e.staggerT > 0 || e.snareT > 0 || e.caughtT > 0 || e.slowT > 0 || (e.lastD != null && e.d < e.lastD)) popup(e, T.unshakable, '#e8eef2', 'shakeT', 1.5);
    e.stun = e.staggerT = e.snareT = e.caughtT = e.slowT = e.groundT = 0; if (e.d < e.lastD) e.d = e.lastD; e.lastD = e.d;
  }
  if (e.res.includes('arcana') && (e.staggerT > 0 || e.groundT > 0)) { if (!(e.crackT > 0)) popup(e, T.cracked, '#ffd75a', 'breakT', 0); e.crackT = R.crack_time; }
  if (camo(e)) e.wasHid = true; else if (e.wasHid) { e.wasHid = false; popup(e, T.found, '#ffd75a', 'foundT', 2); }
  if (e.mode === 'downed') {
    if ((e.t -= dt) > 0) return true;
    if (e.burnT > 0 || (D.rise && e.poisonT > 0)) { popup(e, T.stays_down, '#ff8a3a', 'popT', 0); e.hp = 0; killEnemy(e); return true; }
    e.mode = e.back; e.hp = e.maxhp * R.rise_hp; e.fast = R.rise_fast;
    if (Array.isArray(D.rise)) e.res = D.rise.slice();
    popup(e, T.rises, '#ff8a7a', 'popT', 0, 1.2); sfx.rumble(); return true;
  }
  if (hidden(e)) return false;
  if (D.regrow && canHeal(e) && e.hp < e.maxhp && (e.quietT = (e.quietT || 0) + dt) > R.regrow_wait) { e.hp = Math.min(e.maxhp, e.hp + e.maxhp * R.regrow * dt); popup(e, T.regrows, '#9ee07a', 'growT', 1); }
  if (D.regrow && !canHeal(e)) popup(e, T.no_regrow, '#9ee07a', 'growT', 2);
  if (e.hushT > 0) return false; // Hushed: no special moves
  if (D.dig && e.under && e.mode === 'walk' && !(e.snareT > 0) && !(e.staggerT > 0) && e.d > M.roadPaths[e.ri].total * R.dig_at) {
    const tgt = burrowTarget(); e.under = false;
    if (tgt) { e.target = tgt; e.x = tgt.x + (rng() - 0.5) * 40; e.y = tgt.y + 26; e.mode = 'tell'; e.t = e.tmax = tune.burrower_tell * instinct(); e.blockedBy = null; sfx.rumble(); return true; }
  }
  if (D.charge) {
    const b = e.blockedBy;
    if (e.chargeT > 0) {
      if (e.staggerT > 0) { e.chargeT = 0; e.charged = true; popup(e, T.charge_stopped, '#ffe28a', 'popT', 0); return false; }
      if ((e.chargeT -= dt) > 0) return true;
      e.charged = true;
      if (b && (b.kind === 'vanguard' || b.kind === 'knight')) popup(e, T.blocked_charge, '#9fd0ff', 'popT', 0);
      else if (b) { hurtUnit(b, R.charge_hit); b.knockT = R.knock_time; e.blockedBy = null; fx({ type: 'text', x: b.x, y: b.y - 58, s: T.knocked_back, c: '#ff8a5a', t: 1 }); sfx.slam(); }
    } else if (b && !e.charged) { e.chargeT = R.charge_tell; popup(e, T.paws, '#ff8a5a', 'popT', 0, R.charge_tell); return true; }
  }
  if (D.roar && (e.roarCd = (e.roarCd ?? R.roar_every) - dt) <= 0) {
    e.roarCd = R.roar_every; popup(e, T.roars, '#ff8a5a', 'popT', 0, 1.2); sfx.windup(); fx({ type: 'ring', x: e.x, y: e.y, r: R.roar_r, t: 0.5, c: '#ff8a5a' });
    for (const o of state.enemies) if (o !== e && near(o, e, R.roar_r)) o.roarT = R.roar_time;
  }
  if (D.dive && !e.dived) {
    const hurt = state.units.filter(u => u.down <= 0 && u.hp < stats(u).maxhp * 0.7 && near(u, e, R.dive_r)).sort((a, b) => a.hp / stats(a).maxhp - b.hp / stats(b).maxhp)[0];
    if (hurt) { e.dived = true; hurtUnit(hurt, R.dive_dmg); popup(e, T.shriek, '#ff8a5a', 'popT', 0); fx({ type: 'beam', x: e.x, y: e.y - ALT, x2: hurt.x, y2: hurt.y - 20, t: 0.3 }); }
  }
  if (D.circles && !((e.circled || 0) > 8)) { // gives up after 8 s, or a downed companion could never rise and the wave never ends
    const u = state.units.find(v => v.down > 0 && !v.pet);
    if (u) { e.circled = (e.circled || 0) + dt; u.down += dt * R.down_slow; const a = e.anim * 2, tx = u.x + Math.cos(a) * 46, ty = u.y + Math.sin(a) * 24; e.x += (tx - e.x) * Math.min(1, dt * 2); e.y += (ty - e.y) * Math.min(1, dt * 2); popup(e, T.circling, '#d89a8a', 'popT', 2.5); return true; }
  }
  if (D.dizzy) for (const u of state.units) if (near(u, e, R.dizzy_r)) u.dizzyT = 0.3;
  if (D.veil) for (const o of state.enemies) if (o !== e && near(o, e, R.veil_r)) o.veilT = 0.2;
  if (D.trail) for (const o of state.enemies) if (o !== e && o.hp > 0 && o.hp < o.maxhp && canHeal(o) && o.ri === e.ri && o.d < e.d && near(o, e, R.trail_r)) { o.hp = Math.min(o.maxhp, o.hp + R.trail_heal * dt); popup(o, T.slime_heals, '#d8a8b0', 'slimeT', 1.5); }
  if (D.claw && (e.clawCd = (e.clawCd ?? R.claw_every) - dt) <= 0) { e.clawCd = R.claw_every; e.claw = -e.claw; popup(e, T.click, '#d88868', 'popT', 0); }
  if (D.stare) {
    if (e.stareT > 0) {
      if (e.staggerT > 0) { e.stareT = 0; popup(e, T.stare_broken, '#ffe28a', 'popT', 0); }
      else if ((e.stareT -= dt) <= 0 && e.prey) { e.prey.stoneT = R.stone_time; fx({ type: 'text', x: e.prey.x, y: e.prey.y - 58, s: T.stone, c: '#c8f0e8', t: R.stone_time }); }
    } else if ((e.stareCd = (e.stareCd ?? R.stare_every / 2) - dt) <= 0) {
      const u = state.units.find(v => v.down <= 0 && !v.pet && near(v, e, R.stare_r));
      if (u) { e.stareCd = R.stare_every; e.stareT = R.stare_tell; e.prey = u; popup(e, T.eyes_flash, '#c8f0e8', 'popT', 0, R.stare_tell); }
    }
  }
  if (D.wake && (e.wakeCd = (e.wakeCd ?? R.wake_every) - dt) <= 0) {
    const list = state.fallen || [], i = list.findIndex(f => near(f, e, R.wake_r));
    if (i >= 0) {
      const f = list.splice(i, 1)[0], c = spawn(f.kind, f.ri); c.mode = 'walk'; c.under = false; c.d = f.d; c.hp = c.maxhp * R.wake_hp; c.woken = true; const p = posAt(M.roadPaths[f.ri], f.d); c.x = p.x; c.y = p.y;
      e.wakeCd = R.wake_every; popup(e, T.croaks, '#c8b060', 'popT', 0, 1.2); popup(c, T.rises, '#ff8a7a', 'popT', 0);
    }
  }
  if (e.rock > 0 && e.blockedBy && near(e.blockedBy, e, R.boulder_reach)) { e.blockedBy.knockT = R.knock_time * 2; fx({ type: 'text', x: e.blockedBy.x, y: e.blockedBy.y - 58, s: T.knocked_down, c: '#ff8a5a', t: 1 }); e.rock = 0; sfx.slam(); }
  if (D.still) {
    if (e.stillT > 0) { e.stillT -= dt; return true; }
    if ((e.stillCd = (e.stillCd ?? R.still_every) - dt) <= 0) { e.stillCd = R.still_every; e.stillT = R.still_time; popup(e, T.goes_quiet, '#f8d878', 'popT', 0, R.still_time); return true; }
  }
  return false;
}
const foeSpeed = e => ENEMY[e.kind].speed * (e.fast || 1) * (e.roarT > 0 ? R.roar_speed : 1) * (e.curlT > 0 ? R.curl_speed : 1);
// The sign: a moment before the first of a kind arrives, it is announced at its entry.
function warnNext() {
  const seen = state.warned || (state.warned = {});
  for (const q of state.queue) {
    if (q.t > state.waveT + NUM.spawn.warn) break;
    const at = q.kind + '@' + q.ri;
    if (q.kind === 'villager' || seen[at] === state.wave) continue;
    const first = seen[q.kind] == null; seen[at] = state.wave; seen[q.kind] = state.wave;
    const p = M.roads[q.ri][0];
    fx({ type: 'text', x: Math.max(90, Math.min(1040, p[0] + 70)), y: Math.max(TOP + 40, Math.min(BOTTOM - 30, p[1] - 30)), s: T.sign[q.kind], c: '#ffd7a0', t: 2.2 });
    if (first) { sfx.windup(); say(T.foe_tip(ENEMY[q.kind].name, T.tip[q.kind]), 6); }
  }
}
