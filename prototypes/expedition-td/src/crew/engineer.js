// PROTOTYPE - NOT FOR PRODUCTION
// ---- Engineer: Octavia, Kestrane, Rosalind and their six followers -----------------------
function boom(u, x, y, r, dmg, depth = 0) { // Octavia's blasts, and what they set off
  const air = false, hit = area(u, x, y, r, dmg, 'artifice', { air, c: '#ffb060', fill: true });
  if (u.a >= 2) for (const e of foesAt(u, x, y, r * 1.7)) if (!hit.includes(e)) zap(u, e, dmg * 0.25, 'artifice');
  if (u.c >= 1) patch(u, { x, y, r: r * 0.7, slow: 0.15 + 0.08 * u.c, t: 2 + u.c, c: '#6a5040', swallow: u.c >= 4 ? 2 : 0, sink: u.c >= 5, cap: 6 });
  if (u.a >= 3 && depth < 3) for (const e of hit) if (e.hp <= 0 && !e.chained) { e.chained = true; boom(u, e.x, e.y, r * 0.8, dmg * (u.a >= 5 ? 1.15 : 0.6), depth + 1); if (u.a >= 4) patch(u, { x: e.x, y: e.y, r: 30, t: 6, c: '#444', cap: 8 }); }
  if (u.a >= 4 && depth === 0) for (const z of (u.zones || []).filter(z => z.c === '#444' && Math.hypot(z.x - x, z.y - y) < r + 30)) { z.t = 0; area(u, z.x, z.y, 55, dmg * 0.8, 'artifice', { c: '#ffd060', fill: true }); }
}
crew('octavia', {
  name: 'Octavia Fennimore', short: 'Octavia', cls: 'engineer', type: 'artifice', followers: ['sapper', 'cannoneer'], paths: ['Chain Reaction', 'Slow Burn', 'Demolition'],
  tiers: [['Bigger Bombs', 'Shrapnel', 'Chain Reaction', 'Powder Trail', 'The Whole Road'], ['Sticky Charge', 'Long Fuse', 'Pass It On', 'Stacked', 'The Last Fuse'], ['Crater', 'Deep Crater', 'Rubble', 'Sinkhole', 'Rigged Road']],
  stats(u, st) { st.blast = 40 * grow(u.a, 0.25); st.dmg *= grow(u.b, 0.3); },
  tick(u, st, foes, dt) {
    for (const e of state.enemies) {
      const b = e.bombs && e.bombs[u.id]; if (!b) continue;
      if (e.hp <= 0) { delete e.bombs[u.id]; if (u.b >= 3) { const n = foesAt(u, e.x, e.y, 200)[0]; if (n) { (n.bombs || (n.bombs = {}))[u.id] = b; crewNote(n.x, n.y - 34, T.passed_on, '#ffb060'); } else boom(u, e.x, e.y, st.blast, b.dmg); } continue; }
      b.t -= dt; if (u.b >= 5) b.dmg += st.dmg * 0.25 * dt * b.n;
      const escaping = e.mode === 'walk' && progress(e) > 0.85;
      if (u.b >= 5 ? (b.dmg >= e.hp || escaping) : b.t <= 0) { delete e.bombs[u.id]; boom(u, e.x, e.y, st.blast, b.dmg); sfx.slam(); }
    }
    if (u.c >= 3 && foes.length && !myWalls(u, 'rubble').length && every(u, 'rubbleCd', 12, dt)) { const e = byProgress(foes)[0]; if (e.mode === 'walk') wall(u, e.ri, Math.min(M.roadPaths[e.ri].total - 40, e.d + 50), 100 * u.c, { key: 'rubble', look: 'rubble' }); }
  },
  attack(u, st, foes) {
    if (u.b >= 1) {
      const e = u.b >= 4 ? topHp(foes) : foes.find(f => !(f.bombs && f.bombs[u.id])) || foes[0];
      const all = e.bombs || (e.bombs = {}), b = all[u.id];
      const add = st.dmg * (u.b >= 2 ? 3.2 : 2.2);
      if (!b) all[u.id] = { n: 1, dmg: add, t: u.b >= 2 ? 5 : 3 };
      else if (u.b >= 4 && b.n < 5) { b.n++; b.dmg += add; }
      else { zap(u, e, st.dmg * 0.4, 'artifice'); }
      beam(u, e, '#ff9a4a', 2); sfx.shot(); return;
    }
    const e = crowdSpot(foes); beam(u, e, '#8a6a4a', 3); boom(u, e.x, e.y, st.blast, st.dmg); sfx.slam();
  },
  abils: u => [u.c >= 5 && crewAbil('fire', 'E', T.fire_in_the_hole)],
  cast: { fire: [40, 1, (u, st) => { for (const z of (u.zones || []).filter(z => z.sink)) { area(u, z.x, z.y, 80, st.dmg * 6, 'artifice', { c: '#ffd060', fill: true, t: 0.6 }); z.t = 0; } state.shake = 0.5; }] },
});
crew('sapper', {
  name: 'Sapper', cls: 'engineer', type: 'might', melee: true, paths: ['Barricade', 'Tunnels'],
  tiers: [['Sturdy Planks', 'Spikes', 'Second Wall', 'Rigged Wall'], ['Sharp Pick', 'Loose Ground', 'Tunnel Rat', 'Cave-In']],
  stats(u, st) { st.dmg *= grow(u.b, 0.4); },
  tick(u, st, foes, dt) {
    const want = u.a >= 3 ? 2 : 1;
    if (myWalls(u).length < want && every(u, 'build', 10, dt)) {
      const road = roadNear(u.x, u.y, st.range * 2.2).sort((a, b) => b.d - a.d);
      const q = road.find(q => !state.walls.some(w => w.ri === q.ri && Math.abs(w.d - q.d) < 50));
      if (q) wall(u, q.ri, q.d, 120 * grow(u.a, 0.5), { spikes: u.a >= 2 ? 10 + 3 * u.a : 0, boom: u.a >= 4 ? 160 : 0 });
    }
    if (u.b >= 2 && foes.length && every(u, 'pit', 6, dt)) { const e = byProgress(foes)[0]; if (!isAir(e)) { patch(u, { x: e.x, y: e.y, r: 34, slow: 0.5, t: 5, c: '#4a3828' }); stag(e); } }
    if (u.b >= 3 && !foes.length && every(u, 'tunnel', 3, dt)) { const far = foesAt(u, u.x, u.y, 200).filter(e => !isAir(e)); if (far.length) { const e = byProgress(far)[0]; zap(u, e, st.dmg * 2, 'might'); crewNote(e.x, e.y - 34, T.pop_up, '#d8b878'); } }
    if (u.b >= 4 && every(u, 'cavein', 14, dt)) { const far = foesAt(u, u.x, u.y, 180).filter(e => !isAir(e)); if (far.length > 2) { const c = crowdSpot(far); area(u, c.x, c.y, 70, st.dmg * 7, 'might', { c: '#8a6a40', fill: true, fn: e => hold(e, 1.5) }); sfx.slam(); } else u.cavein = 2; }
  },
});
crew('cannoneer', {
  name: 'Cannoneer', cls: 'engineer', type: 'artifice', paths: ['Heavy Shot', 'Gun Crew'],
  tiers: [['Iron Ball', 'Armor Breaker', 'Rolling Shot', 'Siege Cannon'], ['Quick Load', 'Shells', 'Double Barrel', 'Bombardment']],
  stats(u, st) { st.dmg *= grow(u.a, 0.4); st.rate *= grow(u.b, 0.28); st.punct = u.a >= 2; },
  attack(u, st, foes) {
    const fire = e => {
      const siege = u.a >= 4, d = st.dmg * (siege ? 1.4 : 1);
      if (u.a >= 3) { for (const o of foesAt(u, e.x, e.y, 60)) { zap(u, o, o === e ? d : d * 0.6, 'artifice', st.punct); if (siege && o.hp > 0) push(o, 40); } beam(u, e, '#333', 7, 0.2); }
      else bolt(u, e, st, 'blast', { blast: 0.01, bdmg: 0 }), zap(u, e, d, 'artifice', st.punct);
      if (u.b >= 2) area(u, e.x, e.y, 45, d * 0.4, 'artifice', { c: '#ff9a3a', punct: st.punct });
    };
    fire(foes[0]); if (u.b >= 3) fire(foes[1] || foes[0]);
    u.shots = (u.shots || 0) + 1;
    if (u.b >= 4 && u.shots % 3 === 0) { const c = crowdSpot(foes); for (let i = 0; i < 4; i++) area(u, c.x + (i - 1.5) * 34, c.y + (i % 2) * 18, 42, st.dmg * 0.7, 'artifice', { c: '#ffd060', fill: true }); }
    sfx.slam();
  },
});
crew('kestrane', {
  name: 'Bartholomew Kestrane', short: 'Kestrane', cls: 'engineer', type: 'artifice', followers: ['stoker', 'harpooner'], paths: ['Sunlance', 'Juggernaut', 'Overdrive'],
  tiers: [['Focused Lens', 'Slow Heat', 'Sunlance', 'White Hot', 'Second Sun'], ['Old Plating', 'Wide Stance', 'Missing Arm', 'Light Shield', 'Fully Restored'], ['Hot Engine', 'Warmed Up', 'Shoulder Guns', 'Redline', 'Past the Limit']],
  stats(u, st) { st.dmg *= grow(u.a, 0.35) * (u.coolT > 0 ? 0 : 1); st.maxhp *= grow(u.b, 0.45); st.block = u.b >= 5 ? 8 : u.b >= 2 ? 2 : 1; st.rate *= grow(u.c, 0.14) * (u.c >= 2 ? 1 + Math.min(0.6, (u.rev || 0) * 0.02) : 1) * (u.overT > 0 ? 2.5 : 1); },
  tick(u, st, foes, dt) {
    if (!foes.length) u.rev = 0;
    if (u.coolT > 0) u.coolT -= dt;
    if (u.b >= 3 && u.engaged > 0 && every(u, 'punch', 2, dt)) for (const e of state.enemies) if (e.blockedBy === u) { zap(u, e, 30 * u.b, 'might'); if (e.hp > 0) stag(e); }
    if (u.b >= 4) for (const v of mates(u, 120)) { v.marchT = 0.3; v.marchCut = 0.25; }
    if (u.c >= 3 && every(u, 'gun', 0.5, dt)) for (const e of foesAt(u, u.x, u.y, st.range, true).slice(0, 2)) { beam(u, e, '#ffd060', 1); zap(u, e, st.dmg * 0.8, 'artifice'); }
    if (u.c >= 4) for (const e of foesAt(u, u.x, u.y, 80)) { addBurn(e); zap(u, e, 6 * dt, 'artifice'); }
    if (u.overT > 0) { u.wasOver = true; if (every(u, 'all', 0.3, dt)) for (const e of foesAt(u, u.x, u.y, st.range * 1.3, true).slice(0, 6)) { beam(u, e, '#fff0a0', 3); zap(u, e, st.dmg * 2, 'artifice'); } }
    else if (u.wasOver) { u.wasOver = false; u.coolT = 6; crewNote(u.x, u.y - 76, T.cooling, '#bfe6ff'); }
  },
  attack(u, st, foes) {
    if (st.dmg <= 0) return;
    let e = u.host; if (!e || e.hp <= 0 || !foes.includes(e)) { e = u.a >= 1 ? topHp(foes) : foes[0]; u.heat = 0; u.host = e; }
    u.rev = (u.rev || 0) + 1; u.heat = Math.min(30, (u.heat || 0) + 1);
    const d = st.dmg * (u.a >= 2 ? 1 + u.heat * 0.08 : 1), melt = u.a >= 4, pure = u.a >= 5 && u.heat >= 30;
    if (melt && u.heat > 12) e.sunderT = Math.max(e.sunderT, 0.5);
    beam(u, e, pure ? '#ffffff' : '#ffe27a', 2 + u.heat * 0.1); zap(u, e, d, pure ? null : 'artifice');
    if (u.a >= 3) { const dx = e.x - u.x, dy = e.y - u.y, len = Math.hypot(dx, dy) || 1; for (const o of foesAt(u, e.x + dx / len * 60, e.y + dy / len * 60, 55, true)) if (o !== e) zap(u, o, d * 0.7, 'artifice'); }
  },
  abils: u => [u.c >= 5 && crewAbil('over', 'E', T.everything_at_once)],
  cast: { over: [45, 7, u => { u.coolT = 0; }] },
});
crew('stoker', {
  name: 'Stoker', cls: 'engineer', type: 'artifice', melee: true, paths: ['Wildfire', 'Furnace'],
  tiers: [['Hotter Flames', 'Oil', 'Wildfire', 'Road of Fire'], ['Thick Apron', 'Backdraft', 'Steam Burst', 'Walking Furnace']],
  stats(u, st) { st.maxhp *= grow(u.b, 0.4); st.dmg *= grow(u.a, 0.4); st.targets = u.b >= 2 ? 6 : 3; if (u.b >= 2) st.range *= 1.2; },
  tick(u, st, foes, dt) {
    if (u.b >= 3 && u.engaged > 0 && every(u, 'steam', 4, dt)) area(u, u.x, u.y, 70, st.dmg * 5, 'artifice', { c: '#e8f0f4', fill: true, fn: e => push(e, 40) });
    if (u.b >= 4) for (const e of foesAt(u, u.x, u.y, st.range * 1.2)) { addBurn(e); zap(u, e, st.dmg * dt, 'artifice'); }
  },
  attack(u, st, foes) {
    for (const e of foes.filter(e => !isAir(e)).slice(0, st.targets)) {
      zap(u, e, st.dmg, 'artifice'); if (e.hp <= 0) continue; addBurn(e); if (u.a >= 2) e.burnT *= 1.02;
      if (u.a >= 3) for (const o of foesAt(u, e.x, e.y, 34)) addBurn(o);
      if (u.a >= 4 && every(e, 'lit', 1, 1 / st.rate)) patch(u, { x: e.x, y: e.y, r: 30, dps: st.dmg * 2, type: 'artifice', burn: true, t: 6, c: '#ff6a20' });
    }
    if (foes[0]) fx({ type: 'beam', x: u.x, y: u.y - 20, x2: foes[0].x, y2: foes[0].y - 8, c: '#ff8a30', w: 9, t: 0.1 });
  },
});
crew('harpooner', {
  name: 'Harpooner', cls: 'engineer', type: 'artifice', air: true, paths: ['Skyhook', 'Big Catch'],
  tiers: [['Longer Cable', 'Wing Shot', 'Reel In', 'Trawl Net'], ['Heavy Harpoon', 'Barbs', 'Tether', 'Rip Free']],
  stats(u, st) { st.range *= grow(u.a, 0.12); st.dmg *= grow(u.b, 0.4); },
  attack(u, st, foes) {
    const e = foes.find(isAir) || foes[0];
    beam(u, e, '#c8c8c8', 2.5, 0.25); zap(u, e, st.dmg * (u.a >= 2 && e.mode === 'fly' ? 1.7 : 1), 'artifice', true); sfx.shot();
    if (u.a >= 3 && e.hp > 0) drop(e, 3);
    if (u.a >= 4) for (const o of foesAt(u, e.x, e.y, 80, true)) drop(o, 3);
    if (u.b >= 2 && e.hp > 0) addBleed(e);
    if (u.b >= 3 && e.hp > 0) chill(e, 0.4, 2);
    if (u.b >= 4 && e.hp > 0) { e.stuck = (e.stuck || 0) + 1; if (e.stuck >= 3) { e.stuck = 0; zap(u, e, st.dmg * 4, 'artifice'); crewNote(e.x, aimY(e) - 30, T.rip_free, '#ff8a7a'); } }
  },
});
// ---- Rosalind: Benedict plays through the toys.
const TOY = { top: { dps: 14, speed: 150, r: 24, hp: 6, c: '#e8c050' }, marble: { dps: 6, speed: 0, r: 30, hp: 6, c: '#70c0e0', slow: 0.35 }, train: { dps: 26, speed: 120, r: 30, hp: 20, c: '#c04040' }, dragon: { dps: 24, speed: 90, r: 46, hp: 14, c: '#60d080', air: true } };
function sendToy(u, st, kind) {
  const d = TOY[kind], road = roadNear(u.x, u.y, st.range); if (!road.length) return;
  const q = road[Math.floor(rng() * road.length)];
  patch(u, { toy: kind, ri: q.ri, d: q.d, vx: d.speed ? (rng() < 0.5 ? -d.speed : d.speed) : 0, bounce: true, x: q.x, y: q.y, r: d.r, dps: d.dps * grow(u.a, 0.15), type: u.a % 2 ? 'arcana' : 'artifice', slow: d.slow || 0, air: !!d.air, t: u.a >= 5 ? 999 : d.hp, c: d.c, cap: 12 });
}
crew('rosalind', {
  name: 'Rosalind Vantreaux', short: 'Rosalind', cls: 'engineer', type: 'artifice', type2: () => 'arcana', followers: ['nutcracker', 'tinkerer'], paths: ['Toy Chest', 'Favorite Toy', 'Jack-in-the-Box'],
  tiers: [['Spinning Tops', 'Marbles', 'Toy Train', 'Paper Dragon', 'Playtime Forever'], ['Stuffed Bear', 'Heavy Stuffing', 'Bedtime Guardian', 'Torn Seams', "Benedict's Bear"], ['Wind Up', 'Wrong Notes', "Jack's Out", 'Get In', 'Your Turn']],
  tick(u, st, foes, dt) {
    const toys = (u.zones || []).filter(z => z.toy), kinds = ['top', 'marble', 'train', 'dragon'].slice(0, Math.max(1, Math.min(4, u.a)));
    if (u.a >= 5) { for (const k of kinds) if (toys.filter(z => z.toy === k).length < 2 && every(u, 'refill', 0.5, dt)) sendToy(u, st, k); }
    else if (state.enemies.length && toys.length < 1 + u.a && every(u, 'wind', 2.2, dt)) sendToy(u, st, kinds[Math.floor(rng() * kinds.length)]);
    if (u.b >= 1 && state.phase === 'wave') { // the bear: one big toy on the road
      if (!myWalls(u, 'bear').length && every(u, 'bearBack', u.b >= 5 ? 5 : 12, dt)) { const q = roadNear(u.x, u.y, st.range).sort((a, b) => b.d - a.d)[0]; if (q) wall(u, q.ri, q.d, 150 * grow(u.b, 0.6), { key: 'bear', look: 'bear' }); }
      const b = myWalls(u, 'bear')[0];
      if (b) { const rate = u.b >= 4 ? 1 + (1 - b.hp / b.max) : 1; if (every(u, 'maul', 0.8 / rate, dt)) { const near = foesAt(u, b.x, b.y, u.b >= 5 ? 90 : 55); const e = u.b >= 3 ? topHp(near) : near[0]; if (e) { zap(u, e, 18 * grow(u.b - 1, 0.55) * (u.b >= 5 ? 2.5 : 1), 'arcana'); if (u.b >= 3 && isBig(e) && e.hp > 0) hold(e, 0.7); } } }
    }
    if (u.c >= 1) {
      u.song = Math.min(8, (u.song || 0) + dt);
      if (foes.length && u.song >= 4) { area(u, u.x, u.y, st.range * 0.8 + 6 * u.c, (u.song * 5) * grow(u.c, 0.4), 'arcana', { c: '#ff9ad0', fill: true, fn: e => { if (u.c >= 2) chill(e, 0.35, 3); } }); u.song = 0; sfx.slam(); }
      if (u.c >= 3 && every(u, 'jack', 1.2, dt)) { const e = topHp(foesAt(u, u.x, u.y, st.range)); if (e) { beam(u, e, '#ff5a8a', 4, 0.2); zap(u, e, 14 * u.c, 'arcana'); } }
    }
  },
  attack(u, st, foes) { bolt(u, foes[0], st, 'orb'); },
  downed(u, dt) { // the box is left open: the toys keep playing, and enemies go for the box
    if (u.zones) tickPatches(u, dt);
    if (u.boxHp === undefined) u.boxHp = 120;
    for (const e of state.enemies) if (e.hp > 0 && !hidden(e) && !isAir(e) && rdist(e, u) < 45) u.boxHp -= foeDps(e) * dt;
    if (u.boxHp <= 0 && !u.broken) { u.broken = true; u.zones = []; state.walls = state.walls.filter(w => w.owner !== u.id); crewNote(u.x, u.y - 60, T.box_broken, '#ff8a7a'); sfx.down(); }
  },
  abils: u => [u.c >= 4 && crewAbil('getin', 'E', T.get_in), u.c >= 5 && crewAbil('turn', 'R', T.your_turn)],
  cast: {
    getin: [18, 1, (u, st) => { const e = topHp(foesAt(u, u.x, u.y, st.range * 1.3).filter(e => !isBoss(e))); if (e) { push(e, 320); zap(u, e, 120, 'arcana'); } }],
    turn: [50, 3, (u, st) => { for (const e of foesAt(u, u.x, u.y, st.range * 1.4, true)) { if (isBoss(e)) zap(u, e, 500, 'arcana'); else { if (e.mode === 'fly') e.groundT = 2; push(e, 260); zap(u, e, 90, 'arcana'); if (e.hp > 0) e.stun = Math.max(e.stun, 2.5); } } }],
  },
});
crew('nutcracker', {
  name: 'Nutcracker', cls: 'engineer', type: 'might', melee: true, paths: ['Bite', 'Parade'],
  tiers: [['Strong Jaw', 'Clamp', 'Crack the Shell', 'Crunch'], ['Solid Oak', 'At Attention', 'Forward March', 'Grand Parade']],
  stats(u, st) { st.dmg *= grow(u.a, 0.4); st.maxhp *= grow(u.b, 0.4); st.block = u.b >= 2 ? 2 : 1; },
  tick(u, st, foes, dt) {
    if (u.b >= 3 && u.engaged > 0 && every(u, 'march', u.b >= 4 && mates(u, 130, v => v.kind === 'nutcracker').length ? 2.5 : 4, dt)) for (const e of state.enemies) if (e.blockedBy === u && state.t - (e.marchedAt ?? -9) > 3) { e.marchedAt = state.t; push(e, 35); }
  },
  attack(u, st, foes) {
    const e = foes[0]; zap(u, e, st.dmg, 'might'); sfx.hit();
    if (u.a >= 2 && e.hp > 0) hold(e, 0.6);
    if (u.a >= 3 && e.hp > 0) e.sunderT = Math.max(e.sunderT, 2);
    if (u.a >= 4 && isSmall(e) && e.hp > 0) { crewNote(e.x, e.y - 30, T.crunch, '#ffcf8a'); zap(u, e, e.hp + 1, null); }
    fx({ type: 'swing', x: u.x, y: u.y, face: u.face, t: 0.2 });
  },
});
crew('tinkerer', {
  name: 'Tinkerer', cls: 'engineer', type: 'artifice', air: false, paths: ['Workshop', 'Heavy Parts'],
  tiers: [['Oiled Gears', 'Second Turret', 'Searchlight', 'Assembly Line'], ['Bigger Bolts', 'Long Barrel', 'Rockets', 'The Big One']],
  stats(u, st) { st.dmg *= grow(u.b, 0.4); st.rate *= grow(u.a, 0.28); if (u.b >= 2) st.range *= 1.25; },
  tick(u, st, foes, dt) {
    const big = u.b >= 4, n = big ? 1 : u.a >= 4 ? 4 : u.a >= 2 ? 2 : 1;
    if (!u.turrets || u.turrets.length !== n) u.turrets = Array.from({ length: n }, (_, i) => ({ x: u.x + (i % 2 ? 1 : -1) * (26 + 8 * Math.floor(i / 2)), y: u.y + (i > 1 ? 20 : -6), cd: i * 0.2, big }));
    for (const t of u.turrets) {
      if ((t.cd -= dt) > 0) continue;
      const e = foesAt(u, t.x, t.y, st.range, false)[0]; if (!e) continue;
      t.cd = 1 / st.rate; const mul = big ? (u.a >= 4 ? 6 : u.a >= 2 ? 3 : 2) : 1;
      fx({ type: 'beam', x: t.x, y: t.y - 12, x2: e.x, y2: aimY(e), c: '#ffd060', w: big ? 4 : 2, t: 0.1 });
      zap(u, e, st.dmg * mul, 'artifice'); if (u.b >= 3) area(u, e.x, e.y, 34, st.dmg * mul * 0.5, 'artifice', { c: '#ff9a3a' });
    }
  },
  attack() {},
});
