// PROTOTYPE - NOT FOR PRODUCTION
// ---- Wildborn: Ottoline, Osric, Wilhelmina and their six followers -----------------------
crew('ottoline', {
  name: 'Ottoline Marrowmere', short: 'Ottoline', cls: 'wildborn', type: 'devotion', air: true, followers: ['boarrider', 'sporecaster'], paths: ['Swarm', 'Honey', 'Queen'],
  tiers: [['Angry Bees', 'Spreading Sting', 'Venom', 'Plague of Wings', 'The Black Cloud'], ['Sweet Mend', 'Sticky Road', 'Royal Jelly', 'Amber', 'Golden Hour'], ['Bigger Hive', 'Scouts', 'Empty the Hive', 'Loyal Brood', 'Long Live the Queen']],
  stats(u, st) { st.dmg *= grow(u.a, 0.35) * (u.a >= 5 ? 1.8 : 1) * (u.weakT > 0 ? 0 : 1); st.range *= grow(u.c, 0.14); if (u.c >= 5) st.range *= 1.5; },
  tick(u, st, foes, dt) {
    if (u.weakT > 0) u.weakT -= dt;
    if (u.hiveT > 0) { u.wasHive = true; if (every(u, 'hive', 0.25, dt)) for (const e of foesAt(u, u.x, u.y, st.range, true)) zap(u, e, (CREW.ottoline.dmg * grow(u.a, 0.35)) * 1.4, 'devotion'); }
    else if (u.wasHive) { u.wasHive = false; u.weakT = u.c >= 4 ? 4 : 8; crewNote(u.x, u.y - 70, T.hive_gone, '#ffd75a'); }
    if (u.b >= 1) { const r = u.b >= 5 ? st.range : 110; for (const v of mates(u, r).concat(u)) { const m = stats(v).maxhp; if (v.down <= 0 && v.hp < m) v.hp = Math.min(m, v.hp + (2 + 2 * u.b) * (u.b >= 5 ? 2 : 1) * dt); if (u.b >= 3) { v.marchT = 0.3; v.marchK = 0.12; } } }
    if (u.b >= 2 && foes.length && every(u, 'honey', 2.5, dt)) { const q = u.b >= 5 ? roadNear(u.x, u.y, st.range) : [byProgress(foes)[0]]; for (const p of q.filter((_, i) => i % 3 === 0)) patch(u, { x: p.x, y: p.y, r: 34, slow: 0.25 + 0.05 * u.b, t: 3, c: '#e8a020', cap: 14 }); if (u.b >= 4) for (const e of foes) if (isSmall(e)) hold(e, 1); }
    if (u.c >= 5 && every(u, 'queen', 1.5, dt)) { const e = topHp(state.enemies.filter(e => targetable(u, e, true))); if (e) { beam(u, e, '#ffcc20', 5, 0.25); zap(u, e, 110, 'devotion'); } }
    if (u.a >= 5) for (const e of state.enemies) if (e.hp <= 0 && e.stung >= state.t && !e.burst) { e.burst = true; patch(u, { x: e.x, y: e.y, r: 45, dps: 14, type: 'devotion', air: true, t: 3, c: '#806010', cap: 8 }); }
  },
  attack(u, st, foes) {
    if (st.dmg <= 0) return;
    const jumps = u.a >= 4 ? 4 : u.a >= 2 ? 1 : 0, e = foes[0], list = [e].concat(foesAt(u, e.x, e.y, 70, true).filter(o => o !== e).slice(0, jumps));
    for (const o of list) { beam(u, o, '#ffcc20', 1.5); o.stung = state.t + 3; zap(u, o, st.dmg, 'devotion'); if (u.a >= 3 && o.hp > 0) addPoison(o, 4 + u.a); }
    sfx.hit();
  },
  abils: u => [u.c >= 3 && crewAbil('hive', 'E', T.empty_the_hive)],
  cast: { hive: [30, 6, () => {}] },
});
crew('boarrider', {
  name: 'Boar Rider', cls: 'wildborn', type: 'might', melee: true, paths: ['Tusks', 'Stampede'],
  tiers: [['Sharp Tusks', 'Gore', 'Uproot', 'Ironhide Breaker'], ['Tough Boar', 'Hard Charge', 'Mud Coat', 'Stampede']],
  stats(u, st) { st.dmg *= grow(u.a, 0.4); st.punct = u.a >= 2; st.maxhp *= grow(u.b, 0.4) * (u.b >= 3 ? 1.25 : 1); st.targets = 2; },
  tick(u, st, foes, dt) {
    if (u.b >= 2 && every(u, 'charge', u.b >= 4 ? 5 : 8, dt)) { const q = roadNear(u.x, u.y, 120).sort((a, b) => b.d - a.d)[0]; if (q && foesAt(u, u.x, u.y, 200).length) { patch(u, { ri: q.ri, d: q.d, vx: -220, x: q.x, y: q.y, r: 30, dps: st.dmg * 4, type: 'might', punct: st.punct, t: u.b >= 4 ? 1.6 : 0.9, c: '#8a5a3a' }); sfx.strike(); } else u.charge = 1; }
  },
  attack(u, st, foes) {
    for (const e of foes.slice(0, st.targets)) { zap(u, e, st.dmg, 'might', st.punct); if (u.a >= 3 && e.hp > 0 && isSmall(e)) stag(e); if (u.a >= 4 && e.hp > 0) e.sunderT = Math.max(e.sunderT, 3); }
    fx({ type: 'swing', x: u.x, y: u.y, face: u.face, t: 0.2 }); sfx.hit();
  },
});
crew('sporecaster', {
  name: 'Sporecaster', cls: 'wildborn', type: 'devotion', paths: ['Spores', 'Drift'],
  tiers: [['Strong Mix', 'Spore Cloud', 'Itch', 'Mushroom Ring'], ['Long Throw', 'Damp Air', 'Rot', 'Choking Fog']],
  stats(u, st) { st.dmg *= grow(u.a, 0.4); st.range *= grow(u.b, 0.14); },
  tick(u, st, foes, dt) {
    if (u.a >= 4 && foes.length && every(u, 'shroom', 5, dt)) for (const e of byProgress(foes).slice(0, 3)) area(u, e.x, e.y, 45, st.dmg * 2.5, 'devotion', { c: '#d090e0', fill: true });
    if (u.b >= 4 && !(u.zones || []).some(z => z.fog)) { const q = roadNear(u.x, u.y, st.range); if (q.length) { const p = q[Math.floor(q.length / 2)]; patch(u, { fog: true, x: p.x, y: p.y, r: 80, dps: st.dmg * 0.7, type: 'devotion', slow: 0.2, t: 999, c: '#b080c0' }); } }
  },
  attack(u, st, foes) {
    const e = foes[0], hit = u.a >= 2 ? foesAt(u, e.x, e.y, 46) : [e];
    beam(u, e, '#d090e0', 2); for (const o of hit) { zap(u, o, st.dmg, 'devotion'); if (o.hp <= 0) continue; if (u.b >= 2) chill(o, 0.3, 1.5); if (u.b >= 3) addPoison(o, 4 + u.b); if (u.a >= 3) o.itchT = state.t + 2; }
    sfx.hit();
  },
});
crew('osric', {
  name: 'Osric Hallowmane', short: 'Osric', cls: 'wildborn', type: 'devotion', melee: true, followers: ['wolfkin', 'crowcaller'], paths: ['Bear', 'Stag', 'Serpent'],
  tiers: [['Bear Claws', 'Heavy Paws', 'Maul', 'Bonebreaker', 'The Great Bear'], ['Thick Hide', 'Antlers', 'Wild Charge', 'Trample', 'King of the Wood'], ['Fangs', 'Slow Blood', 'Big Game Venom', 'Shed Skin', 'The World Serpent']],
  type2: u => u.a >= 3 ? 'might' : null,
  stats(u, st) { st.dmg *= grow(u.a, 0.4) * (u.a >= 5 ? 1.8 : 1); st.maxhp *= grow(u.b, 0.35) * (u.b >= 5 ? 1.5 : 1); st.block = u.b >= 5 ? 5 : 2; if (u.c >= 5) st.range *= 1.6; },
  tick(u, st, foes, dt) {
    if (u.c >= 4 && u.hp < st.maxhp * 0.35 && every(u, 'shed', 20, dt)) { u.hp = st.maxhp * 0.8; crewNote(u.x, u.y - 70, T.shed_skin, '#9ee07a'); }
    if (u.c >= 5 && !(u.zones || []).length) for (const p of roadNear(u.x, u.y, 110).filter((_, i) => i % 2 === 0).slice(0, 6)) patch(u, { x: p.x, y: p.y, r: 30, poison: 16, slow: 0.2, t: 999, c: '#3a7a30' });
    if (u.a >= 5 && every(u, 'pin', 12, dt)) { const b = foes.find(isBoss); if (b) { b.snareT = Math.max(b.snareT, 2.5); crewNote(b.x, b.y - 60, T.pinned_2, '#d8b070'); } else u.pin = 1; }
  },
  attack(u, st, foes) {
    const e = topHp(foes); let d = st.dmg;
    if (u.a >= 4) { u.breaks = u.last === e ? Math.min(10, (u.breaks || 0) + 1) : 0; d *= 1 + 0.12 * u.breaks; }
    u.last = e; if (u.a >= 3) { hold(e, 0.3); }
    zap(u, e, d, 'devotion'); for (const o of state.enemies) if (o !== e && o.blockedBy === u) zap(u, o, d * 0.5, 'devotion');
    if (u.a >= 2 && e.hp > 0 && (u.n = (u.n || 0) + 1) % 3 === 0) stag(e);
    if (u.b >= 2 && e.hp > 0 && isSmall(e)) push(e, 18);
    if (u.c >= 1 && e.hp > 0) { addPoison(e, (8 + 4 * u.c) * (u.c >= 3 ? 1 + Math.min(3, e.maxhp / 600) : 1)); if (u.c >= 2) chill(e, 0.3, 2); if (u.c >= 5) e.poisonT = 999; }
    fx({ type: 'swing', x: u.x, y: u.y, face: u.face, t: 0.2 }); sfx.hit();
  },
  abils: u => [u.b >= 3 && crewAbil('charge', 'E', T.wild_charge)],
  cast: { charge: [22, 2, u => { const q = roadNear(u.x, u.y, 260).sort((a, b) => b.d - a.d)[0]; if (!q) return; const herd = u.b >= 5 ? 3 : 1; for (let i = 0; i < herd; i++) patch(u, { ri: q.ri, d: q.d - i * 40, vx: -260, x: q.x, y: q.y, r: 40, dps: 120 + 40 * u.b, type: 'devotion', t: u.b >= 4 ? 2.2 : 1.2, c: u.b >= 5 ? '#bfffd0' : '#8a5a3a' }); for (const e of foesAt(u, q.x, q.y, 120)) { if (u.b >= 4 && isBig(e)) { e.staggerT = 1; } else push(e, 60); } }] },
});
crew('wolfkin', {
  name: 'Wolfkin', cls: 'wildborn', type: 'might', melee: true, paths: ['Fang', 'Pack'],
  tiers: [['Long Claws', 'Deep Bite', 'Pounce', 'Throat Hunter'], ['Quick Paws', 'Pack Bond', 'Howl', 'Full Moon']],
  stats(u, st) { const pack = u.b >= 2 ? Math.min(4, state.units.filter(v => v !== u && v.kind === 'wolfkin' && v.down <= 0 && rdist(v, u) < 110).length) : 0; st.dmg *= grow(u.a, 0.4) * (u.moonT > state.t ? 1.6 : 1); st.rate *= grow(u.b, 0.25) * (1 + 0.1 * pack) * (u.moonT > state.t ? 1.4 : 1); },
  tick(u, st, foes, dt) {
    if (u.a >= 3 && !foes.length && every(u, 'pounce', 2.5, dt)) { const far = foesAt(u, u.x, u.y, 140).filter(e => !isAir(e)); if (far.length) { zap(u, far[0], st.dmg * 2.5, 'might'); beam(u, far[0], '#b0a090', 4); } }
    if (u.b >= 3 && foes.length && every(u, 'howl', 8, dt)) { for (const e of foesAt(u, u.x, u.y, 110)) if (isSmall(e)) push(e, 40); crewNote(u.x, u.y - 60, T.howl, '#d8d8e0'); }
    if (u.b >= 4 && foes.length && every(u, 'moon', 20, dt)) for (const v of state.units) if (v.kind === 'wolfkin' && rdist(v, u) < 150) v.moonT = state.t + 7;
  },
  attack(u, st, foes) {
    const e = foes[0]; zap(u, e, st.dmg, 'might'); if (u.a >= 2 && e.hp > 0) addBleed(e);
    if (u.a >= 4 && e.hp > 0 && !isBoss(e) && e.hp < e.maxhp * 0.2) zap(u, e, e.hp + 1, null);
    fx({ type: 'swing', x: u.x, y: u.y, face: u.face, t: 0.15 }); sfx.hit();
  },
});
crew('crowcaller', {
  name: 'Crowcaller', cls: 'wildborn', type: 'devotion', air: true, paths: ['Murder', 'High Wings'],
  tiers: [['More Crows', 'Peck', 'Blinding Wings', 'Black Sky'], ['Far Flight', 'Sky Hunters', 'Dive', 'Storm Crow']],
  stats(u, st) { st.range *= grow(u.b, 0.14); st.crows = 2 + u.a + (u.a >= 4 ? 5 : 0); },
  tick(u, st) {
    if (u.a >= 4 && !(u.zones || []).length) { const q = roadNear(u.x, u.y, st.range); if (q.length) { const p = q[Math.floor(q.length / 2)]; patch(u, { x: p.x, y: p.y, r: 85, dps: st.dmg * 2, type: 'devotion', air: true, t: 999, c: '#202028' }); } }
  },
  attack(u, st, foes) {
    const list = byProgress(foes).sort((a, b) => isAir(b) - isAir(a));
    for (let i = 0; i < st.crows; i++) {
      const e = list[i % list.length]; if (e.hp <= 0) continue;
      beam(u, e, '#303040', 2); zap(u, e, st.dmg * (u.b >= 2 && e.mode === 'fly' ? 1.6 : 1), 'devotion');
      if (u.a >= 2 && e.hp > 0) zap(u, e, st.dmg * 0.5, 'devotion');
      if (u.a >= 3 && e.hp > 0) e.dizzyFoe = state.t + 2;
      if (u.b >= 3 && e.hp > 0) drop(e, 2);
    }
    if (u.b >= 4) { const e = topHp(state.enemies.filter(e => targetable(u, e, true) && e.mode === 'fly')) || topHp(foes); if (e && e.hp > 0) { beam(u, e, '#000', 7, 0.2); zap(u, e, 45, 'devotion'); } }
    sfx.hit();
  },
});
crew('wilhelmina', {
  name: 'Wilhelmina Fallowmere', short: 'Wilhelmina', cls: 'wildborn', type: 'devotion', air: true, followers: ['treant', 'druid'], paths: ['Bramble', 'Kinship', 'Sanctuary'],
  tiers: [['Thorns', 'Creeping Vines', 'Overgrowth', 'Strangle', 'The Road Is Hers'], ['Soft Voice', 'Uneasy Peace', 'Kinship', 'Even the Broken', "Mother's Mercy"], ['Shade', 'Deep Roots', 'Old Oak', 'Second Spring', 'The First Grove']],
  stats(u, st) { st.dmg *= grow(u.a, 0.35); },
  tick(u, st, foes, dt) {
    if (u.a >= 2 && every(u, 'vine', 0.6, dt)) {
      const spread = u.a >= 5 ? 1.8 : u.a >= 3 ? 1 + Math.min(0.6, state.wave * 0.04) : 1;
      const road = roadNear(u.x, u.y, st.range * spread).filter(p => !(u.zones || []).some(z => z.vine && Math.hypot(z.x - p.x, z.y - p.y) < 34));
      if (road.length) { const p = road[0]; patch(u, { vine: true, x: p.x, y: p.y, r: 26, dps: (6 + 4 * u.a) * (u.a >= 5 ? 2 : 1), type: 'devotion', t: 999, c: '#4a6a20', cap: u.a >= 5 ? 26 : 12 }); }
    }
    if (u.a >= 4 && foes.length && every(u, 'strangle', 3, dt)) for (const e of byProgress(foes.filter(e => !isAir(e))).slice(0, u.a >= 5 ? 8 : 2)) hold(e, 1.2);
    if (u.b >= 1) for (const e of state.enemies) if (e.hp > 0 && !isBoss(e) && (u.b >= 5 || rdist(e, u) <= st.range)) { chill(e, Math.min(0.55, 0.12 + 0.1 * u.b), 0.3); if (u.b >= 2) e.itchT = state.t + 0.3; }
    if (u.b >= 3 && !myWalls(u, 'kin').length) {
      const e = foes.find(e => e.mode === 'walk' && !isAir(e) && !isBoss(e) && (u.b >= 5 || !ENEMY[e.kind].elite) && (u.b >= 4 || !e.res.length));
      if (e) { wall(u, e.ri, Math.max(60, e.d), Math.max(200, e.hp * 2), { key: 'kin', look: 'kin', foe: e.kind, spikes: foeDps(e) * (u.b >= 5 && ENEMY[e.kind].elite ? 2 : 1) + 6 }); e.hp = 0; e.mode = 'downed'; crewNote(e.x, e.y - 40, T.kinship, '#bff0a0'); }
    }
    const kin = myWalls(u, 'kin')[0]; if (kin) { kin.spikes += dt * 0.5; kin.hp = Math.min(kin.max, kin.hp + dt * 4); }
    if (u.c >= 1) for (const v of mates(u, 130 + 15 * u.c).concat(u)) { v.marchT = 0.3; v.marchCut = 0.08 + 0.07 * u.c; if (u.c >= 4 && v.down > 0) v.down = Math.max(0.01, v.down - dt); if (u.c >= 2) v.knockT = 0; }
    if (u.c >= 3 && state.phase === 'wave' && !myWalls(u, 'oak').length && every(u, 'oakCd', 20, dt)) { const q = roadNear(u.x, u.y, st.range).sort((a, b) => b.d - a.d)[0]; if (q) wall(u, q.ri, q.d, 220 * u.c, { key: 'oak', look: 'tree' }); }
    if (u.c >= 5 && u.grove !== state.wave) { u.grove = state.wave; for (const v of state.units) { v.ward = Math.max(v.ward || 0, 60); v.wardT = 999; } }
  },
  attack(u, st, foes) { const e = foes[0]; bolt(u, e, st, 'orb'); },
});
crew('treant', {
  name: 'Treant', cls: 'wildborn', type: 'might', melee: true, paths: ['Bark', 'Branch'],
  tiers: [['Thick Bark', 'Rooted', 'Drink Deep', 'Ancient'], ['Heavy Branch', 'Sweep', 'Root Snare', 'Falling Timber']],
  stats(u, st) { st.maxhp *= grow(u.a, 0.4); st.dmg *= grow(u.b, 0.4); st.block = u.a >= 4 ? 4 : u.a >= 2 ? 3 : 2; st.targets = u.b >= 2 ? 3 : 1; },
  tick(u, st, foes, dt) {
    if (u.a >= 3 && u.hp < st.maxhp) u.hp = Math.min(st.maxhp, u.hp + st.maxhp * 0.02 * dt);
    if (u.a >= 4) for (const v of mates(u, 100)) { v.marchT = 0.3; v.marchCut = 0.2; }
    if (u.b >= 3 && foes.length && every(u, 'root', 4, dt)) hold(topHp(foes), 2);
    if (u.b >= 4 && every(u, 'timber', 7, dt)) { const far = foesAt(u, u.x, u.y, 170).filter(e => !isAir(e)); if (far.length) { const c = byProgress(far)[0]; for (const e of foesAt(u, c.x, c.y, 85)) zap(u, e, st.dmg * 5, 'might'); beam(u, c, '#6a4a20', 12, 0.3); sfx.slam(); } else u.timber = 1; }
  },
});
crew('druid', {
  name: 'Druid', cls: 'wildborn', type: 'devotion', air: true, paths: ['Sunlight', 'Wild Wind'],
  tiers: [['Bright Beam', 'Sunburn', 'Focus', 'High Noon'], ['Open Air', 'Gust', 'Downdraft', 'Leaf Storm']],
  stats(u, st) { st.dmg *= grow(u.a, 0.4); st.range *= grow(u.b, 0.14); },
  tick(u, st) {
    if (u.b >= 4 && !(u.zones || []).length) { const q = roadNear(u.x, u.y, st.range).sort((a, b) => a.d - b.d)[0]; if (q) patch(u, { ri: q.ri, d: q.d, vx: 40, bounce: true, x: q.x, y: q.y, r: 55, dps: st.dmg * 1.3, type: 'devotion', air: true, slow: 0.2, t: 999, c: '#80c040' }); }
  },
  attack(u, st, foes) {
    const e = foes.find(isAir) || foes[0];
    u.focus = u.last === e ? Math.min(8, (u.focus || 0) + 1) : 0; u.last = e;
    const hit = u.a >= 4 ? foes.slice(0, 8) : [e];
    for (const o of hit) { beam(u, o, '#fff6a0', 3); zap(u, o, st.dmg * (u.a >= 3 ? 1 + 0.2 * u.focus : 1) * (u.a >= 2 && o.mode === 'fly' ? 1.5 : 1), 'devotion'); if (o.hp > 0 && u.b >= 2) chill(o, 0.3, 1.2); if (o.hp > 0 && u.b >= 3) drop(o, 1.5); }
    sfx.shot();
  },
});
