// PROTOTYPE - NOT FOR PRODUCTION
// ---- Lucian Farrowgate, Stalker, Drummer -------------------------------------------------
// Noise: big and packed enemies are loud, and the louder his target the harder he hits.
function noise(e) {
  if (e.ringT > state.t) return CREW_RULE.noise_max;
  const crowd = state.enemies.filter(o => o !== e && o.hp > 0 && Math.hypot(o.x - e.x, o.y - e.y) < 55).length;
  return Math.min(CREW_RULE.noise_max, (ENEMY[e.kind].r - 12) / 24 + crowd * 0.12 + (e.drumT > state.t ? 0.35 : 0) + (isBoss(e) ? 0.5 : 0));
}
crew('lucian', {
  name: 'Lucian Farrowgate', short: 'Lucian', cls: 'ranger', type: 'finesse', air: true, followers: ['stalker', 'drummer'], paths: ['Echo', 'Heartbeat', 'Dead Silence'],
  tiers: [['Ricochet', 'Carrying Sound', 'Resonance', 'Ringing Ears', 'Cacophony'], ['Listen Close', 'On the Beat', 'Skipped Beat', 'Racing Heart', 'Last Beat'], ['Keen Ears', 'Give Them Away', 'Hush', 'Quiet Ground', 'Dead Silence']],
  stats(u, st) { st.dmg *= grow(u.b, 0.35); st.range *= grow(u.c, 0.14); if (u.b >= 4 && u.heart) st.rate *= 1 + 0.9 * (1 - u.heart.hp / u.heart.maxhp); },
  tick(u, st, foes, dt) {
    if (u.c >= 1) for (const e of state.enemies) if (e.hp > 0 && camo(e) && rdist(e, u) <= st.range && u.c >= 2) e.senseT = state.t + 0.2; // he hears them
    if (u.c >= 4) for (const e of foesAt(u, u.x, u.y, 90)) chill(e, 0.2, 0.3);
    for (const e of foes) if (noise(e) > 0.35 && every(e, 'ripple', 0.9, dt)) fx({ type: 'ring', x: e.x, y: e.y, r: 10 + 22 * noise(e), t: 0.35, c: 'rgba(190,230,255,0.5)' });
  },
  attack(u, st, foes) {
    const e = u.b >= 1 ? topHp(foes) : foes[0]; u.heart = e;
    const loud = x => st.dmg * (1 + (u.silenceT > 0 ? CREW_RULE.noise_max : noise(x)));
    let dmg = loud(e), punct = false, type = 'finesse';
    u.beat = u.last === e ? (u.beat || 0) + 1 : 1; u.last = e;
    const onBeat = u.b >= 5 || (u.b >= 3 ? u.beat % 3 === 0 : u.b >= 2 && u.beat % 4 === 0);
    if (onBeat) { dmg *= 2; if (u.b >= 3) { punct = true; stag(e); } crewNote(e.x, aimY(e) - 30, T.beat, '#ff8a9a'); }
    if (u.b >= 5 && u.beat % 10 === 0) { dmg *= 6; type = null; beam(u, e, '#ff6a8a', 6, 0.3); sfx.slam(); } // Last Beat: through everything
    beam(u, e, '#dff4ff', 2); zap(u, e, dmg, type, punct); sfx.shot();
    if (u.c >= 2) e.revealT = Math.max(e.revealT || 0, 3);
    if (u.c >= 3 && e.hp > 0) addHush(e, u.c >= 5 ? 7 : 5);
    let n = u.a === 0 ? 0 : u.a >= 5 ? 40 : u.a, from = e, seen = new Set([e]), mul = 1; // Echo: it bounces and builds
    const jump = u.a >= 2 ? 120 : 80;
    for (let i = 0; i < n; i++) {
      const next = foesAt(u, from.x, from.y, jump, true).find(o => !seen.has(o)); if (!next) break;
      seen.add(next); if (u.a >= 3) mul = Math.min(3, mul + 0.15); beam(from, next, '#9ee7ff', 1.5); from = next;
      zap(u, next, st.dmg * 0.6 * mul * (1 + noise(next)), 'finesse'); if (u.a >= 4) next.ringT = state.t + 3;
    }
    if (u.a >= 5 && seen.size > 2 && from.hp > 0) area(u, from.x, from.y, 55, st.dmg * mul, 'finesse', { c: '#dff4ff', fill: true });
  },
  abils: u => [u.c >= 5 && crewAbil('silence', 'E', T.dead_silence)],
  cast: { silence: [45, 8, () => { for (const e of state.enemies) if (e.hp > 0) { addHush(e, 8); e.target = null; } }] },
});
crew('stalker', {
  name: 'Stalker', cls: 'ranger', type: 'finesse', melee: true, paths: ['Ambush', 'Survivor'],
  tiers: [['Long Knife', 'Patience', 'Hamstring', 'Killing Ground'], ['Tough Leather', 'Slip Away', 'Counter', 'Dig In']],
  stats(u, st) { st.dmg *= grow(u.a, 0.35); st.maxhp *= grow(u.b, 0.4); },
  tick(u, st, foes, dt) {
    u.calm = u.hp < (u.lastHp ?? u.hp) - 0.01 ? 0 : (u.calm || 0) + dt; u.lastHp = u.hp;
    u.lurking = u.calm > (u.b >= 2 ? 1.5 : 3);
    if (u.b >= 3) for (const e of state.enemies) if (e.blockedBy === u && every(u, 'cut', 0.7, dt)) zap(u, e, st.dmg * 0.6, 'finesse');
    if (u.b >= 4) for (const e of foes) if (!e.dug && !isAir(e)) { e.dug = true; hold(e, 2); }
  },
  attack(u, st, foes) {
    const e = foes[0]; let d = st.dmg;
    if (u.lurking) { d *= 2.5 + (u.a >= 2 ? Math.min(3, u.calm / 4) : 0); if (u.a >= 3) chill(e, 0.4, 2); crewNote(e.x, e.y - 34, T.ambush, '#c8e0a0'); }
    u.lurking = false; u.calm = 0; zap(u, e, d, 'finesse'); sfx.hit(); fx({ type: 'swing', x: u.x, y: u.y, face: u.face, t: 0.2 });
    if (u.a >= 4 && e.hp <= 0) { u.calm = 9; u.lurking = true; }
  },
});
crew('drummer', {
  name: 'Drummer', cls: 'ranger', type: 'might', melee: true, paths: ['War Drum', 'Marching Beat'],
  tiers: [['Big Drum', 'Rattle Bones', 'Deep Drum', 'Thunder Roll'], ['Carrying Beat', 'Off Beat', 'Marching Beat', 'War March']],
  stats(u, st) { st.dmg *= grow(u.a, 0.4); st.range *= grow(u.b, 0.16); },
  tick(u, st) {
    if (u.b >= 3) for (const v of mates(u, st.range * 1.3, v => isFollower(v.kind))) { v.marchT = 0.3; v.marchK = u.b >= 4 ? 0.3 : 0.15; v.marchCut = u.b >= 4 ? 0.2 : 0; }
  },
  attack(u, st) {
    u.beats = (u.beats || 0) + 1;
    const deep = u.a >= 3, hit = state.enemies.filter(e => e.hp > 0 && e.mode !== 'gather' && !(e.charmT > 0) && !isAir(e) && (deep || (!hidden(e) && !camo(e))) && rdist(e, u) <= st.range);
    for (const e of hit) { e.drumT = state.t + 2; if (deep) e.revealT = Math.max(e.revealT || 0, 0.05); zap(u, e, st.dmg, 'might'); if (u.b >= 2) chill(e, 0.25, 1.2); if (u.a >= 2 && u.beats % 4 === 0) stag(e); }
    if (u.a >= 4 && u.beats % 6 === 0) area(u, u.x, u.y, st.range * 1.2, st.dmg * 3, 'might', { c: '#ffd27a', fill: true, fn: e => push(e, 40) });
    fx({ type: 'ring', x: u.x, y: u.y, r: st.range, t: 0.3, c: '#d8b070' }); sfx.hit();
  },
});
