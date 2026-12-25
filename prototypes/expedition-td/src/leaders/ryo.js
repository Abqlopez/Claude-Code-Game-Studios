// PROTOTYPE - NOT FOR PRODUCTION
// ---- v7: Ryo, Ninja and Monk ------------------------------------------------------------
function ryoAttack(u, st, foes) {
  const a = u.a, n = a >= 5 ? NUM.ryoAttack.n_a5 : a >= 3 ? NUM.ryoAttack.n_a3 : 1; // Samurai's Force: a 3-strike combo; Death's Judgments: 5
  let pool = foes.slice(), e = pool[0], boost = u.deathBlade ? NUM.ryoAttack.boost : 1; u.deathBlade = false;
  const engaged = state.enemies.some(x => x.blockedBy === u && x.hp > 0);
  let done = 0;
  for (let i = 0; i < n && e; i++) {
    let d = st.dmg * boost * (n > 1 ? tune.iai_strike : 1) * (a >= 5 && i === NUM.ryoAttack.d ? NUM.ryoAttack.d_a5 : 1);
    if (a >= 4 && e.hp < e.maxhp * tune.ryo_low_hp) d *= NUM.ryoAttack.d_2;
    if (a >= 4 && e.weak > 0) d *= NUM.ryoAttack.d_3;
    if (a >= 2 && !e.ryoOpened && (!engaged || a >= 3)) { e.ryoOpened = true; addWeak(e); } // the opening strike
    if (a >= 4) addWeak(e);
    hurtEnemy(e, d, false, 'finesse'); done++;
    if (u.c < 3 && a < 3) for (const o of state.enemies.filter(o => o !== e && o.hp > 0 && !hidden(o) && !camo(o) && !isAir(o) && o.mode !== 'gather' && Math.hypot(o.x - e.x, o.y - e.y) < NUM.ryoAttack.hypot_limit).slice(0, NUM.ryoAttack.slice)) hurtEnemy(o, d * tune.ryo_cleave, false, 'finesse'); // swarms are his job
    if (u.c >= 3) { // Spirit Blade: the swing releases a wave past the target
      for (const o of state.enemies) if (o !== e && o.hp > 0 && !hidden(o) && !camo(o) && !isAir(o) && Math.hypot(o.x - e.x, o.y - e.y) < NUM.ryoAttack.hypot_limit_2) hurtEnemy(o, d * NUM.ryoAttack.hurtEnemy, false, 'finesse');
    }
    if (e.hp <= 0) { pool = pool.filter(x => x.hp > 0); e = pool[0]; }
  }
  if (a >= 5 && done === NUM.ryoAttack.amount) { u.deathBlade = true; fx({ type: 'text', x: u.x, y: u.y - 70, s: T.death_blade, c: '#ff8a7a', t: 0.9 }); }
  // Spiritual Manifestation (c4, for a while) and the three ghosts (c5, always): extra hits on other enemies
  const ghosts = u.c >= 5 ? NUM.ryoAttack.ghosts_c5 : (u.manifT || 0) > 0 ? NUM.ryoAttack.ghosts : 0;
  foes.filter(x => x.hp > 0 && x !== foes[0]).slice(0, ghosts).forEach(o => { hurtEnemy(o, st.dmg * NUM.ryoAttack.hurtEnemy_2, false, 'finesse'); fx({ type: 'text', x: o.x, y: o.y - 30, s: '/', c: '#bfe6ff', t: 0.3 }); });
  // Twin Execution (b4): charge on hits, then a crossing slash down the road through the line of enemies
  if (u.b >= 4 && e) {
    u.charge = (u.charge || 0) + done;
    if (u.charge >= tune.twin_charge) {
      u.charge = 0; const t = foes[0], reps = u.b >= 5 ? NUM.ryoAttack.reps_b5 : 1; // A Thousand Cuts: forward and back, hitting again
      const line = state.enemies.filter(o => o.hp > 0 && o.mode === 'walk' && o.ri === t.ri && o.d >= t.d - NUM.ryoAttack.d_limit && o.d <= t.d + NUM.ryoAttack.d_limit_2 && !camo(o));
      for (let r = 0; r < reps; r++) for (const o of line) hurtEnemy(o, st.dmg * NUM.ryoAttack.hurtEnemy_3, false, 'finesse');
      fx({ type: 'text', x: t.x, y: t.y - 50, s: u.b >= 5 ? T.a_thousand_cuts : T.twin_execution, c: '#ffe28a', t: 1 }); sfx.strike();
    }
  }
  fx({ type: 'swing', x: u.x, y: u.y, face: u.face, t: 0.2 }); sfx.hit();
}
const ABIL = {
  ryo: u => [u.c >= 4 && { id: 'manif', key: 'E', name: T.manifest, cd: 'manifCd', on: 'manifT' }, u.c >= 5 && { id: 'army', key: 'R', name: T.spirit_army, cd: 'armyCd', on: 'armyT' }],
  vanguard: u => u.a >= 4 ? [{ id: 'call', key: 'E', name: T.call, cd: 'callCd', on: 'callT' }]
    : u.c >= 5 ? [['advance', 'E', T.advance], ['hold', 'R', T.hold], ['assault', 'T', T.assault]].map(([order, key, name]) => ({ id: 'order', order, key, name, cd: 'orderCd', on: 'orderT' })) // formation orders share one cooldown
    : u.c >= 4 ? [{ id: 'order', order: 'all', key: 'E', name: T.order, cd: 'orderCd', on: 'orderT' }] : [],
};
const ABIL_KEYS = ['E', 'R', 'T', 'Y', 'J', 'K', 'L'];
const abils = () => { // every person with a button, in the order they were placed
  const out = [];
  for (const u of state.units) {
    const list = ABIL[u.kind] ? ABIL[u.kind](u) : CREW[u.kind] ? crewAbilities(u) : [];
    for (const A of list.filter(Boolean)) out.push(Object.assign(A, { u, key: ABIL_KEYS[out.length] || '-' }));
  }
  return out;
};
const abilUnit = () => (abils()[0] || {}).u;
const abilRect = i => { const n = abils().length, w = Math.min(144, Math.floor(650 / Math.max(1, n)) - 6); return { x: W - (w + 6) * (n - i), y: BOTTOM - 50, w, h: 42 }; };
function useAbility(i) {
  const A = abils()[i];
  if (!A) return;
  const u = A.u;
  if (u.down > 0) { say(KINDS[u.kind].name + T.is_down); sfx.deny(); return; }
  if (state.phase !== 'wave') { say(T.use_it_during_a_wave); sfx.deny(); return; }
  if (u[A.cd] > 0) { sfx.deny(); return; }
  if (A.crew) { useCrewAbility(u, A); return; }
  if (A.id === 'manif') { u.manifCd = NUM.useAbility.manifCd; u.manifT = NUM.useAbility.manifT; fx({ type: 'text', x: u.x, y: u.y - 76, s: T.spiritual_manifestation, c: '#bfe6ff', t: 1.2 }); sfx.level(); }
  else if (A.id === 'army') { u.armyCd = tune.army_every; u.armyT = tune.army_time; say(T.spiritual_army, 2); sfx.strike(); }
  else if (A.id === 'call') { // Guardian's Call: they leave what they are doing and come for him
    u.callCd = tune.call_every; u.callT = tune.call_time; if (u.a >= 5) u.unbreakT = Math.max(u.unbreakT, NUM.useAbility.unbreakT);
    for (const e of state.enemies) if (e.hp > 0 && e.kind !== 'greyback' && !hidden(e) && !isAir(e) && !camo(e) && (e.mode === 'walk' || e.mode === 'attack') && rdist(e, u) <= tune.call_radius) {
      if (e.mode === 'walk') e.called = true;
      e.mode = 'attack'; e.target = u; e.t = tune.call_time; e.blockedBy = null; if (e.kind === 'greymane') e.circleT = 0;
    }
    fx({ type: 'ring', x: u.x, y: u.y, r: tune.call_radius, t: 0.6, c: '#9fd0ff', fill: true }); fx({ type: 'text', x: u.x, y: u.y - 76, s: T.guardians_call, c: '#9fd0ff', t: 1.2 }); sfx.windup();
  } else {
    u.orderCd = tune.order_every; u.orderT = tune.order_time * (u.c >= 5 ? NUM.useAbility.orderT_c5 : 1); u.order = A.order;
    fx({ type: 'ring', x: u.x, y: u.y, r: auraRange(u), t: 0.6, c: '#ffd75a', fill: true }); fx({ type: 'text', x: u.x, y: u.y - 76, s: A.order === 'all' ? T.command_order : A.name + '!', c: '#ffd75a', t: 1.2 }); sfx.level();
  }
}
function drawAbilities() {
  abils().forEach((A, i) => {
    const u = A.u, r = abilRect(i), cd = u[A.cd] || 0, ok = cd <= 0 && u.down <= 0 && state.phase === 'wave';
    panelBox(r, ok, u[A.on] > 0 && (!A.order || A.order === u.order));
    text(`${A.key} ${A.name}`, r.x + r.w / 2, r.y + 14, 14, ok ? '#bfe6ff' : '#a89880', 'center', true);
    text(cd > 0 ? T.s(Math.ceil(cd)) : state.phase === 'wave' ? T.ready : T.in_a_wave, r.x + r.w / 2, r.y + 31, 12, '#c9b48a');
  });
}
