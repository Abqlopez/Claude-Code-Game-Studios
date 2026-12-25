// PROTOTYPE - NOT FOR PRODUCTION
// ---- Arcane: EverDean, Aldous, Morwenna and their six followers --------------------------
crew('everdean', {
  name: 'EverDean', cls: 'arcane', type: 'arcana', air: true, followers: ['groundskeeper', 'ghost'], paths: ['Teleportation', 'Wind', 'Ghost'],
  tiers: [['Long Step', 'Longer Step', 'Blink', 'Wrong Door', 'Everywhere at Once'], ['Sharp Gust', 'Cutting Wind', 'Whirlwind', 'Cyclone', 'Firestorm'], ['Not Alone', 'Kindled', 'The Big One', 'The Quiet One', 'At Peace']],
  stats(u, st) { st.range *= grow(u.a, 0.14); if (u.a >= 5) st.range = 2000; st.dmg *= grow(u.b, 0.35); if (u.a >= 3) st.rate *= u.a >= 5 ? 1.8 : 1.2; },
  tick(u, st, foes, dt) {
    if (u.a >= 4 && foes.length && every(u, 'door', 7, dt)) for (const e of byProgress(foes.filter(e => !isAir(e))).slice(0, 4)) { push(e, isBoss(e) ? 0 : 170); zap(u, e, st.dmg * 3, 'arcana'); fx({ type: 'ring', x: e.x, y: e.y, r: 22, t: 0.4, c: '#c8a0ff', fill: true }); }
    if (u.b >= 5 && !(u.zones || []).some(z => z.storm)) { const p = M.roadPaths[0]; patch(u, { storm: true, ri: 0, d: p.total * 0.55, vx: 45, bounce: true, x: 0, y: 0, r: 62, dps: st.dmg * 1.4, type: 'arcana', burn: u.c >= 1, pull: 0.15, t: 999, c: '#ffa050' }); }
    if (u.c >= 1 && foes.length && every(u, 'fire', u.c >= 5 ? 0.7 : 1.3, dt)) { const e = crowdSpot(foes); area(u, e.x, e.y, 34 + 6 * u.c, st.dmg * 0.5 * grow(u.c, 0.3), 'arcana', { air: true, c: '#ff8a3a', fill: true, fn: addBurn }); }
    if (u.c >= 2) for (const v of mates(u, 140)) { v.marchT = 0.3; v.marchD = 0.1 * u.c; }
    if (u.c >= 3 && state.phase === 'wave' && !myWalls(u, 'big').length && every(u, 'bigCd', 14, dt)) { const q = roadNear(u.x, u.y, 260).sort((a, b) => b.d - a.d)[0]; if (q) { wall(u, q.ri, q.d, 500 + 250 * u.c, { key: 'big', look: 'spirit', spikes: 14 }); crewNote(q.x, q.y - 50, 'Barnaby'); } }
    if (u.c >= 4) { for (const v of mates(u, 180)) if (v.hp < stats(v).maxhp) v.hp = Math.min(stats(v).maxhp, v.hp + 6 * dt); for (const e of foes.slice(0, 3)) if (e.weak < 1 && every(u, 'quiet', 2, dt)) addWeak(e); }
    if (u.neverT > 0) for (const e of state.enemies) if (e.hp <= 0 && !e.risen && !hidden(e)) { e.risen = true; patch(u, { x: e.x, y: e.y, r: 45, dps: 18, type: 'arcana', t: u.neverT, cap: 20, c: '#bfe6ff', sees: true }); }
  },
  attack(u, st, foes) {
    const first = e => { if (u.a >= 1 && !(e.seen || (e.seen = {}))[u.id]) { e.seen[u.id] = 1; return st.dmg * (0.8 + 0.4 * u.a); } return 0; };
    if (u.a >= 3) { for (const e of foes.slice(0, u.a >= 5 ? 8 : 5)) { beam(u, e, '#c8e8ff', 2); zap(u, e, st.dmg * 0.9 + first(e), 'arcana'); } sfx.shot(); return; }
    if (u.b >= 3) { const q = roadNear(u.x, u.y, st.range).sort((a, b) => b.d - a.d)[0]; if (q) { patch(u, { ri: q.ri, d: q.d, vx: -130, x: q.x, y: q.y, r: 30, dps: st.dmg * 2.2, type: 'arcana', pull: u.b >= 4 ? 0.3 : 0, air: true, t: 2.2, c: '#d8f0ff' }); sfx.whoosh(); return; } }
    const e = foes[0]; bolt(u, e, { dmg: st.dmg + first(e) }, 'orb', u.b >= 2 ? { through: 2 + u.b } : {});
  },
  abils: u => [u.c >= 5 && crewAbil('never', 'E', T.never_alone)],
  cast: { never: [50, 10, () => { for (const v of state.units) if (v.down > 0) { v.down = 0; v.hp = stats(v).maxhp * 0.7; crewNote(v.x, v.y - 50, T.back_up, '#bff0a0'); } }] },
});
crew('groundskeeper', {
  name: 'Groundskeeper', cls: 'arcane', type: 'might', melee: true, paths: ['Lantern', 'Shovel'],
  tiers: [['Bright Lantern', 'Cold Light', 'Keeper of the Lost', 'Open Graves'], ['Heavy Shovel', 'Wide Swing', 'Lights Out', 'Last Rites']],
  stats(u, st) { st.range *= grow(u.a, 0.18); st.dmg *= grow(u.b, 0.4); st.targets = u.b >= 2 ? 2 : 1; },
  tick(u, st, foes, dt) {
    if (u.a >= 2) for (const e of foes) chill(e, 0.25, 0.3);
    if (u.a >= 3) for (const v of mates(u, st.range * 1.5, v => v.kind === 'ghost')) v.lanternT = state.t + 0.3;
    if (u.a >= 4 && foes.length && every(u, 'graveCd', 6, dt)) for (const e of foes.filter(e => isSmall(e) && !isAir(e)).slice(0, 4)) { crewNote(e.x, e.y - 20, T.dragged_under, '#b8d8b0'); zap(u, e, e.hp + 1, null); }
  },
  attack(u, st, foes) {
    u.swings = (u.swings || 0) + 1;
    let d = st.dmg; if (u.b >= 4 && u.swings % 4 === 0) { d *= isBig(foes[0]) ? 5 : 3; crewNote(foes[0].x, foes[0].y - 40, T.last_rites, '#ffd27a'); sfx.slam(); }
    for (const e of foes.slice(0, st.targets)) { zap(u, e, d, 'might'); if (u.b >= 3 && u.swings % 3 === 0 && e.hp > 0) stag(e); }
    fx({ type: 'swing', x: u.x, y: u.y, face: u.face, t: 0.2 }); sfx.hit();
  },
});
// Seeing Hidden without revealing: the lantern (tier 1) and a few others.
const SELF_SIGHT = { groundskeeper: u => u.a >= 1, drummer: u => u.a >= 3, lucian: () => true, tinkerer: u => u.a >= 3, ottoline: u => u.c >= 2, ninja: () => true };
crew('ghost', {
  name: 'Ghost', cls: 'arcane', type: 'arcana', air: true, paths: ['Haunt', 'Poltergeist'],
  tiers: [['Cold Touch', 'Clinging', 'Dread', 'Possession'], ['Restless', 'Rattle', 'Fright', 'Haunted Road']],
  stats(u, st) { st.dmg *= grow(u.a, 0.35); st.rate *= grow(u.b, 0.3) * (u.lanternT > state.t ? 1.25 : 1); },
  tick(u, st, foes, dt) {
    if (u.b >= 4 && !(u.zones || []).length) { const q = roadNear(u.x, u.y, st.range); if (q.length) { const p = q[Math.floor(q.length / 2)]; patch(u, { x: p.x, y: p.y, r: 75, dps: st.dmg * 0.9, type: 'arcana', air: true, t: 999, c: '#b0b0ff' }); } }
  },
  attack(u, st, foes) {
    let e = u.host; const longer = u.a >= 2 ? 3 + u.a : 2;
    if (!e || e.hp <= 0 || !foes.includes(e) || state.t > u.hauntEnd) { e = topHp(foes); u.host = e; u.since = state.t; u.hauntEnd = state.t + longer; }
    const dread = u.a >= 3 ? 1 + Math.min(2, (state.t - u.since) * 0.2) : 1;
    beam(u, e, '#d0d0ff', 3); zap(u, e, st.dmg * dread, 'arcana'); sfx.hit();
    if (u.a >= 4 && isBig(e) && e.hp > 0) { addWeak(e); zap(u, e, st.dmg, 'arcana'); }
    if (u.b >= 2) area(u, e.x, e.y, 36, st.dmg * 0.4, 'arcana', { air: true, c: '#b0b0ff' });
    if (u.b >= 3 && every(u, 'fright', 4, 1 / st.rate) && e.hp > 0) { push(e, 45); crewNote(e.x, e.y - 34, T.fright, '#d0d0ff'); }
  },
});
crew('aldous', {
  name: 'Aldous Grimmere', short: 'Aldous', cls: 'arcane', type: 'arcana', followers: ['golem', 'stormcaller'], paths: ['Crush', 'Orbit', 'Starfall'],
  tiers: [['Heavy Hand', 'Heavier Hand', 'Pressure', 'Buckle', 'Collapse'], ['Loose Stones', 'More Stones', 'Boulders', 'Slingshot', 'Ring of Ruins'], ['Look Up', 'Heavy Sky', 'Falling Stone', 'Meteor Shower', 'Fallen Star']],
  stats(u, st) { st.dmg *= grow(u.a, 0.4); st.range *= grow(u.c, 0.14); if (u.c >= 5) st.range = 2000; },
  tick(u, st, foes, dt) {
    const near = tune.aldous_range * (u.c >= 2 ? grow(Math.min(u.c, 4), 0.14) : 1);
    if (u.c >= 2) for (const e of state.enemies) if (e.hp > 0 && e.mode === 'fly' && rdist(e, u) <= near) e.groundT = Math.max(e.groundT || 0, 0.15); // Heavy Sky
    if (u.b >= 1 && every(u, 'rock', 0.5, dt)) { const R = u.b >= 5 ? near * 1.4 : 45 + 12 * u.b; area(u, u.x, u.y, R, (5 + 3 * u.b) * (u.b >= 5 ? 1.8 : 1), 'arcana', { c: 'rgba(200,180,150,0.6)', fn: e => { if (u.b >= 3 && every(e, 'shoveAt', 3, 0.5)) push(e, 22); } }); }
    if (u.b >= 4 && every(u, 'sling', 2.2, dt)) { const far = state.enemies.filter(e => targetable(u, e, false) && rdist(e, u) <= near * 2.2); if (far.length) { const e = crowdSpot(far); beam(u, e, '#c8b090', 6, 0.2); area(u, e.x, e.y, 50, 45, 'arcana', { c: '#c8b090', fill: true }); } }
    if (u.c >= 3 && foes.length && every(u, 'fall', u.c >= 4 ? 1.4 : 3.5, dt)) { const e = crowdSpot(foes); area(u, e.x, e.y, u.c >= 5 ? 85 : 55, st.dmg * (u.c >= 5 ? 1.2 : 0.8), 'arcana', { c: '#ffb080', fill: true }); if (u.c >= 4) patch(u, { x: e.x, y: e.y, r: 50, slow: 0.35, t: 4, c: '#8a7060' }); sfx.slam(); }
  },
  attack(u, st, foes) {
    const e = topHp(foes); let d = st.dmg;
    if (u.a >= 2 && isBig(e)) d *= 1.4;
    if (u.a >= 3) { u.press = u.last === e ? Math.min(6, (u.press || 0) + 1) : 0; d *= 1 + 0.2 * u.press; }
    if (u.a >= 4 && u.press >= 5 && !e.buckled) { e.buckled = true; d *= 3; addWeak(e); addWeak(e); crewNote(e.x, aimY(e) - 30, T.buckle, '#c8a0ff'); }
    if (u.a >= 5) d += Math.min(400, e.maxhp * 0.05);
    u.last = e; zap(u, e, d, 'arcana'); fx({ type: 'ring', x: e.x, y: aimY(e), r: 26, t: 0.3, c: '#a080ff', fill: true }); sfx.slam();
    if (u.a >= 5 && e.hp <= 0) area(u, e.x, e.y, 70, Math.min(250, e.maxhp * 0.2), 'arcana', { c: '#a080ff', fill: true });
  },
  abils: u => [u.c >= 5 && crewAbil('star', 'E', T.bring_it_down)],
  cast: { star: [55, 2, (u, st) => { for (const e of state.enemies) if (e.hp > 0 && !hidden(e)) { if (e.mode === 'fly') e.groundT = 4; e.snareT = Math.max(e.snareT, isBoss(e) ? 0 : 3); } const list = state.enemies.filter(e => e.hp > 0 && !hidden(e)); if (list.length) { const c = crowdSpot(list); area(u, c.x, c.y, 160, 450, 'arcana', { air: true, c: '#ffe0a0', fill: true, t: 0.8 }); state.shake = 0.6; } }] },
});
crew('golem', {
  name: 'Golem', cls: 'arcane', type: 'might', melee: true, paths: ['Bedrock', 'Stonefist'],
  tiers: [['Thick Stone', 'Dead Weight', 'Living Rock', 'Walking Mountain'], ['Heavy Fists', 'Ground Slam', 'Boulder Toss', 'Earthquake']],
  stats(u, st) { st.maxhp *= grow(u.a, 0.4); st.dmg *= grow(u.b, 0.4); st.targets = u.b >= 2 ? 5 : 1; if (u.a >= 4) st.block = 4; },
  tick(u, st, foes, dt) {
    for (const e of state.enemies) if (e.hp > 0 && !isAir(e) && rdist(e, u) <= (u.a >= 2 ? 90 : 60)) chill(e, u.a >= 2 ? 0.35 : 0.2, 0.3);
    if (u.a >= 3 && u.engaged === 0 && u.hp < st.maxhp) u.hp = Math.min(st.maxhp, u.hp + st.maxhp * 0.06 * dt);
    if (u.b >= 3 && !foes.length && every(u, 'toss', 2.5, dt)) { const far = foesAt(u, u.x, u.y, 190); if (far.length) { const e = byProgress(far)[0]; beam(u, e, '#a8a0a0', 5, 0.2); area(u, e.x, e.y, 36, st.dmg, 'might'); } }
    u.boomed = false;
  },
  downed(u) { if (u.a >= 4 && !u.boomed) { u.boomed = true; area(u, u.x, u.y, 120, 200, 'might', { c: '#c8c0b0', fill: true }); sfx.slam(); } },
  attack(u, st, foes) {
    for (const e of foes.slice(0, st.targets)) zap(u, e, st.dmg, 'might');
    if (u.b >= 4) area(u, u.x, u.y, st.range * 1.5, st.dmg * 0.8, 'might', { c: '#c8b090', fill: true, fn: stag });
    else fx({ type: 'ring', x: u.x, y: u.y, r: st.range, t: 0.25, c: '#c8c0b0' });
    sfx.slam();
  },
});
crew('stormcaller', {
  name: 'Stormcaller', cls: 'arcane', type: 'arcana', air: true, paths: ['Chain', 'Skybreaker'],
  tiers: [['Arc', 'Static', 'Conductor', 'Chain Storm'], ['High Voltage', 'Open Sky', 'Thunderclap', 'Storm Cloud']],
  stats(u, st) { st.range *= grow(u.b, 0.14); st.jumps = 2 + [0, 1, 2, 3, 6][u.a]; },
  tick(u, st) {
    if (u.b >= 4 && !(u.zones || []).length) { const q = roadNear(u.x, u.y, st.range).sort((a, b) => a.d - b.d)[0]; if (q) patch(u, { ri: q.ri, d: q.d, vx: 30, bounce: true, x: q.x, y: q.y, r: 55, dps: st.dmg * 1.2, type: 'arcana', air: true, t: 999, c: '#9ab0ff' }); }
  },
  attack(u, st, foes) {
    let from = u, e = foes[0], hits = new Map();
    let mul = u.a >= 3 && state.units.some(v => v.kind === 'golem' && v.down <= 0 && rdist(v, u) <= st.range) ? 1.3 : 1;
    for (let i = 0; e && i < st.jumps; i++) {
      beam(from === u ? u : from, e, '#cfe0ff', 2.5); zap(u, e, st.dmg * mul * (u.a >= 2 ? 1.15 : 1) * (u.b >= 2 && e.mode === 'fly' ? 1.6 : 1), 'arcana'); hits.set(e, (hits.get(e) || 0) + 1); from = e;
      e = foesAt(u, e.x, e.y, 90, true).find(o => o !== from && (hits.get(o) || 0) < (u.a >= 4 ? 2 : 1));
    }
    u.bolts = (u.bolts || 0) + 1; if (u.b >= 3 && u.bolts % 4 === 0 && from !== u) area(u, from.x, from.y, 55, st.dmg * 1.5, 'arcana', { air: true, c: '#cfe0ff', fill: true });
    sfx.crack();
  },
});
// Shared Fate: hurt one linked enemy and the others feel part of it. Shared damage is never shared again.
function threadShare(e, dmg) {
  if (!e.linked || e.linked < state.t || state.sharing) return;
  state.sharing = true;
  for (const o of state.enemies) if (o !== e && o.hp > 0 && o.linked >= state.t) hurtEnemy(o, dmg * (o.linkK || 0.25), false, 'arcana');
  state.sharing = false;
}
crew('morwenna', {
  name: 'Morwenna Ashgrave', short: 'Morwenna', cls: 'arcane', type: 'arcana', air: true, followers: ['marionette', 'hexer'], paths: ['Bind', 'Snare', 'Puppeteer'],
  tiers: [['Sharp Thread', 'Split Thread', 'Shared Fate', 'Chain of Grief', 'One Fate'], ['Loose Ends', 'Tangle', 'Tripwire', 'Cocoon', 'The Web'], ['Long Thread', 'Longer Thread', 'Strings', 'Puppet Show', 'Puppet Master']],
  stats(u, st) { st.dmg *= grow(u.a, 0.35); st.range *= grow(u.c, 0.14); st.targets = u.a >= 2 ? 2 : 1; },
  tick(u, st, foes, dt) {
    if (u.a >= 3 && every(u, 'tie', 0.4, dt)) {
      const list = u.a >= 5 ? state.enemies.filter(e => targetable(u, e, true)) : u.a >= 4 ? foesAt(u, u.x, u.y, st.range * 1.2, true) : byProgress(foes).slice(0, 3);
      for (const e of list) { e.linked = state.t + 0.6; e.linkK = u.a >= 5 ? Math.max(0.08, 0.3 - rdist(e, u) / 3000) : u.a >= 4 ? 0.2 : 0.3; }
    }
    if (u.a >= 4) for (const e of state.enemies) if (e.hp <= 0 && e.linked >= state.t && !e.grieved) { e.grieved = true; for (const o of state.enemies) if (o.hp > 0 && o.linked >= state.t) zap(u, o, st.dmg, 'arcana'); }
    if (u.b >= 3 && foes.length && every(u, 'trip', 5, dt)) { const e = crowdSpot(foes); for (const o of foesAt(u, e.x, e.y, 60)) stag(o), hold(o, 0.8); fx({ type: 'ring', x: e.x, y: e.y, r: 60, t: 0.4, c: '#e6a0ff' }); }
    if (u.b >= 4) for (const e of foes) { e.wrap = (e.wrap || 0) + dt; if (e.wrap > 4 && !e.cocooned && !isBoss(e)) { e.cocooned = true; hold(e, 3); addWeak(e); addWeak(e); crewNote(e.x, e.y - 34, T.cocooned, '#f0d8ff'); if (u.b >= 5) area(u, e.x, e.y, 70, st.dmg * 2, 'arcana', { c: '#f0d8ff', fill: true, fn: o => hold(o, 1) }); } }
    if (u.b >= 5) for (const e of foes) chill(e, 0.45, 0.3);
    if (u.c >= 3 && every(u, 'grab', 3, dt)) {
      const have = state.enemies.filter(e => e.charmBy === u.id && e.charmT > 0 && e.hp > 0).length, want = u.c >= 5 ? 6 : u.c >= 4 ? 3 : 1;
      const free = foes.filter(e => !isBoss(e) && !isAir(e) && e.mode === 'walk').sort((a, b) => b.hp - a.hp);
      for (let i = have; i < want && free.length; i++) charm(u, free.shift(), 8, u.c >= 5 ? 2.5 : 1);
    }
  },
  attack(u, st, foes) {
    for (const e of foes.slice(0, st.targets)) { beam(u, e, '#e6a0ff', 2); zap(u, e, st.dmg, 'arcana'); if (u.b >= 1 && e.hp > 0) chill(e, u.b >= 2 ? 0.45 : 0.25, u.b >= 2 ? 2 : 1); }
    sfx.shot();
  },
  abils: u => [u.c >= 5 && crewAbil('dance', 'E', T.dance_for_me)],
  cast: { dance: [55, 6, u => { const half = state.enemies.filter(e => e.hp > 0 && !isBoss(e) && !isAir(e) && e.mode === 'walk').sort((a, b) => b.hp - a.hp); half.forEach((e, i) => { if (i % 2 === 0) charm(u, e, 6, 2); }); for (const b of state.enemies) if (isBoss(b)) for (const o of foesAt(null, b.x, b.y, 110)) if (o !== b) zap(u, o, foeDps(b) * 8, null); }] },
});
crew('marionette', {
  name: 'Marionette', cls: 'arcane', type: 'finesse', melee: true, paths: ['Blades', 'Performance'],
  tiers: [['Quick Strings', 'Both Hands', 'Pirouette', 'Four Arms'], ['Hard Wood', 'Loose Joints', 'Stand-In', 'Encore']],
  stats(u, st) { st.rate *= grow(u.a, 0.3); st.maxhp *= grow(u.b, 0.4); st.targets = u.a >= 3 ? 6 : u.a >= 2 ? 2 : 1; },
  tick(u, st, foes, dt) {
    if (u.b >= 2) { if (u.hp < (u.lastHp ?? u.hp) && rng() < 0.25) u.hp = u.lastHp; u.lastHp = u.hp; }
    if (u.b >= 3 && foes.length && !myWalls(u, 'decoy').length && every(u, 'standin', 9, dt)) { const e = byProgress(foes)[0]; if (e.mode === 'walk') wall(u, e.ri, Math.min(M.roadPaths[e.ri].total - 30, e.d + 40), 90 * u.b, { key: 'decoy', look: 'doll', boom: u.b >= 4 ? 120 : 0 }); }
    u.encored = false;
    if (u.a >= 4) for (const e of foes) zap(u, e, st.dmg * 0.8 * dt, 'finesse');
  },
  downed(u) { if (u.b >= 4 && !u.encored) { u.encored = true; u.down = Math.min(u.down, 2); } },
});
crew('hexer', {
  name: 'Hexer', cls: 'arcane', type: 'arcana', air: true, paths: ['Unravel', 'Misfortune'],
  tiers: [['Hex', 'Deep Hex', 'Spreading Hex', 'Undone'], ['Pins', 'Bad Luck', 'The Doll', 'Final Pin']],
  stats(u, st) { st.dmg *= grow(u.b, 0.45); },
  attack(u, st, foes) {
    let e = u.host; if (!e || e.hp <= 0 || (!foes.includes(e) && u.b < 3)) e = foes.find(o => o.res.length) || topHp(foes);
    if (u.b >= 3 && u.host && u.host.hp > 0) e = u.host;
    u.host = e; beam(u, e, '#c060c0', 1.5); zap(u, e, st.dmg, 'arcana'); sfx.hit();
    const time = u.a >= 2 ? 3 + u.a : 2.5;
    if (u.a >= 1) { e.stripT = state.t + time; e.stripK = [0, 0.35, 0.6, 0.8, 1][u.a]; if (u.a >= 4) e.sunderT = Math.max(e.sunderT, time); }
    if (u.b >= 2) e.dizzyFoe = state.t + time;
    if (u.a >= 3 && e.hp <= 0) { const n = foesAt(u, e.x, e.y, 120, true)[0]; if (n) { u.host = n; n.stripT = state.t + time; n.stripK = e.stripK; } }
    if (u.b >= 4 && e.hp <= 0) area(u, e.x, e.y, 70, Math.min(200, e.maxhp * 0.3), 'arcana', { air: true, c: '#c060c0', fill: true });
  },
});
