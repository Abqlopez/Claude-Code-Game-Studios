// PROTOTYPE - NOT FOR PRODUCTION
// ---- State and waves --------------------------------------------------------------------
let scene, state;
function reset() {
  seed = Number(params.get('seed')) || CONFIG.seed;
  state = {
    t: 0, score: 0, gained: '', gold: tune.start_gold, gate: tune.gate_hp, wave: 0, phase: 'build',
    units: [], enemies: [], shots: [], fx: [], villagers: [], queue: [], zones: [], traps: [], flares: [], bountyPaid: 0, waveT: 0, tideT: 0, stations: [], tideLast: 'low',
    placing: 'mc', selected: null, nextId: 0, mcLevel: 1, mcXp: 0, strikeCd: 0, skillCd: 0, guardT: 0, speed: 1,
    msg: '', msgT: 0, kills: 0, saved: 0, lost: 0, shake: 0, won: false, stallPaid: 0,
    stalls: M.stalls.map(s => ({ x: s.x, y: s.y, hp: tune.stall_hp })),
    waves: M.waves.concat(extraWaves(M.waves)), waveOffset: 0, mode: 'skirmish', squad: [], gone: {}, outcomes: {}, placingPid: null, node: null,
  };
  mouse.x = M.start.x; mouse.y = M.start.y;
}
function extraWaves(ws) { // skirmish only: waves 11-20 repeat waves 6-10 with more enemies (HP keeps growing by wave)
  const out = [];
  for (let i = 0; i < 10; i++) {
    const src = ws[5 + (i % 5)], mul = 1.5 + 0.5 * Math.floor(i / 5);
    out.push({ groups: src.groups.map(g => Object.assign({}, g, { count: g.kind === 'alpha' ? 1 + Math.floor(i / 5) : Math.ceil(g.count * mul) })) });
  }
  return out;
}
function say(s, t = NUM.say.amount) { state.msg = s; state.msgT = t; }
function tidePhase() {
  if (!M.tide || state.phase !== 'wave') return 'low';
  const p = state.tideT % (tune.tide_low + tune.tide_warn + tune.tide_high);
  return p < tune.tide_low ? 'low' : p < tune.tide_low + tune.tide_warn ? 'warn' : 'high';
}
function startWave() {
  if (state.phase !== 'build' || state.wave >= state.waves.length) return;
  if (!heroUnit()) { say(T.place_your_hero_first_it); sfx.deny(); return; }
  state.wave++; state.phase = 'wave'; state.waveT = 0; state.tideT = 0; state.queue = []; state.bountyPaid = 0;
  const w = state.waves[state.wave - 1];
  let alt = 0;
  for (const g of w.groups) {
    const road = () => g.road != null ? g.road : (alt++ % M.roads.length);
    if (g.kind === 'swarm') state.queue.push({ t: g.delay, kind: 'swarm', n: g.count, ri: road() });
    else for (let i = 0; i < g.count; i++) state.queue.push({ t: g.delay + i * (g.gap || 1), kind: g.kind, ri: road() });
  }
  if (w.villagers && M.vPath) for (let i = 0; i < tune.villagers_per_wave; i++) state.queue.push({ t: 2 + i * NUM.startWave.t, kind: 'villager' });
  state.queue.sort((a, b) => a.t - b.t);
  cookMeals();
  for (const m of state.units) if (m.kind === 'merchant' && m.a >= 4 && m.down <= 0) { state.gold += NUM.startWave.gold; fx({ type: 'text', x: m.x, y: m.y - 60, s: T.caravan_120, c: '#ffd75a', t: 1.5 }); }
  sfx.wave(); events.push({ type: 'wave', n: state.wave });
  if (haskUp(4, 'c')) { // Read the Wild
    const names = { alpha: T.the_alpha, burrower: T.burrowers, flyer: T.gliders, badger: T.delver_badgers, wolf: T.a_greymane_pack }, seen = [];
    for (const g of w.groups) if (names[g.kind] && !seen.some(x => x.startsWith(names[g.kind]))) seen.push(names[g.kind] + (g.road != null && M.roads.length > 1 ? T.road(g.road + 1) : ''));
    if (seen.length && !(w.villagers && M.vPath)) { say(T.hask + seen.join(', ') + T.be_ready, 4); return; }
  }
  if (w.villagers && M.vPath) say(T.villagers_are_fleeing_to_the + tune.villager_gold + T.each, 4);
  else if (M.twist === 'merchants' && state.wave === 1) say(T.market_stalls_that_survive_a(tune.stall_gold), 4);
  else if (M.twist === 'tide' && state.wave === 1) say(T.watch_the_flats_the_tide, 4);
}
function endWave() {
  let bonus = tune.wave_clear_base + tune.wave_clear_per_wave * state.wave
    + state.units.filter(u => u.kind === 'support' && u.b >= 3).length * NUM.endWave.bonus;
  for (const m of state.units) if (m.kind === 'merchant' && m.a >= 2) bonus += Math.min(NUM.endWave.bonus_2, Math.floor(state.gold * NUM.endWave.bonus_3));
  let stalls = 0;
  for (const s of state.stalls) { if (s.hp > 0) stalls += tune.stall_gold; s.hp = tune.stall_hp; }
  state.gold += bonus + stalls; state.phase = 'build'; state.zones = []; state.flares = []; state.guardT = 0; sfx.gold();
  for (const u of state.units) if (u.down > 0) { u.down = 0; u.hp = stats(u).maxhp * NUM.endWave.hp; if (u.kind === 'brynja') u.rematchT = tune.rematch_time; u.frenzy = 0; if (u.pid) state.outcomes[u.pid] = 'injured'; }
  if (state.wave >= state.waves.length) {
    state.won = true; state.gained = T.holds(state.node ? state.node.name : M.name); scene = 'results'; sfx.win(); events.push({ type: 'win' });
    return;
  }
  say(T.wave_cleared_gold_space_for(state.wave, bonus, stalls ? T.stalls(stalls) : '', state.wave + 1), 3.5);
}

// ---- Player actions ---------------------------------------------------------------------
function trySelectOrPlace(x, y) {
  for (let i = 0; i < abils().length; i++) if (inR(abilRect(i), x, y)) { useAbility(i); return; }
  if (state.mode !== 'journey' && inR(SHELF_RECT, x, y)) { toggleShelf(); return; }
  if (y > BOTTOM) { panelClick(x, y); return; }
  let best = null;
  for (const u of state.units) if (Math.hypot(u.x - x, u.y - 14 - y) < 30 && (!best || Math.hypot(u.x - x, u.y - y) < Math.hypot(best.x - x, best.y - y))) best = u;
  if (best && best.down > 0 && best.pid && state.mode === 'journey') { pullBack(best); return; }
  if (best && best.pet) best = ownerOf(best) || best;
  if (best) { state.placing = null; state.selected = best; return; } // click off: a person beats placing
  if (state.placing) { placeAt(x, y); return; }
  state.selected = null;
}
function shopEntries() { // skirmish: any kind, any number; journey: the hero and this battle's squad, once each
  if (state.mode !== 'journey' && supportShelf) return ['mc', ...SUPPORT_KINDS].map(k => ({ kind: k }));
  if (state.mode !== 'journey') return (testSquad === NUM.shopEntries.map ? ['mc', 'brynja', 'berserker', 'axethrower', 'archer', 'bannerman'] : testSquad === NUM.shopEntries.map_2 ? ['mc', 'vanguard', 'knight', 'spearman', 'archer', 'bannerman'] : testSquad === NUM.shopEntries.map_3 ? ['mc', 'ryo', 'hask', 'ninja', 'rarcher', 'arbalist'] : testSquad === NUM.shopEntries.map_4 ? ['mc', 'cassia', 'catchpole', 'arbalist', 'shield', 'cook'] : testSquad === NUM.shopEntries.map_5 ? ['mc', 'hask', 'houndmaster', 'rarcher', 'shield', 'cook'] : testSquad ? ['mc', 'ryo', 'ninja', 'monk', 'archer', 'bannerman'] : ['mc', 'archer', 'shield', 'support', 'hunter', 'merchant']).map(k => ({ kind: k }));
  return [{ kind: 'mc' }, ...state.squad.map(pid => ({ kind: PEOPLE[pid].kind, pid, name: PEOPLE[pid].name }))];
}
function choose(i) {
  const en = shopEntries()[i]; if (!en) return;
  const kind = en.kind;
  if (en.pid) {
    if (state.gone[en.pid]) { say(T.is_out_of_this_battle(en.name)); sfx.deny(); return; }
    const u = state.units.find(v => v.pid === en.pid);
    if (u) { state.placing = null; state.selected = u; return; }
  }
  if (state.placing === kind && state.placingPid === (en.pid || null) && kind !== 'mc') { state.placing = null; return; }
  if (kind !== 'mc' && !heroUnit()) { say(T.place_your_hero_first_it); sfx.deny(); return; }
  if (kind === 'mc' && heroUnit()) { state.placing = null; state.selected = heroUnit(); return; }
  const lead = isLeader(kind) && state.units.find(v => isLeader(v.kind) && KINDS[v.kind].cls === KINDS[kind].cls);
  if (lead) { state.placing = null; state.selected = lead; say(T.one_leader_of_each_class); return; }
  if (state.gold < costOf(kind)) { say(T.not_enough_gold_for(en.name || T.the + KINDS[kind].name, costOf(kind))); sfx.deny(); return; }
  state.placing = kind; state.placingPid = en.pid || null; state.selected = null;
}
function placeAt(x, y) {
  const k = state.placing, p = spotProblem(x, y);
  if (p) { say(p); sfx.deny(); return; }
  if (state.gold < costOf(k)) { say(T.not_enough_gold); sfx.deny(); state.placing = null; return; }
  state.gold -= costOf(k);
  const u = addUnit(k, x, y, state.placingPid); sfx.place(); events.push({ type: 'place', kind: k });
  fx({ type: 'ring', x, y, r: 30, t: 0.4, c: '#fff' });
  state.placing = null; state.selected = u; updateBonds();
  if (k === 'houndmaster') syncPets(u);
  if (k === 'mc') say(T.hero_placed_place_a_companion(shopEntries().length), 4);
}
function upgrade(p) {
  const u = state.selected; if (!u) return;
  if (u.kind === 'mc') { swapGear(p); return; }
  if (p === NUM.upgrade.amount && !isLeader(u.kind)) return;
  if (!(isLeader(u.kind) ? canUpLeader(u, p) : canUp(u, p))) { say(capReason(u, p)); sfx.deny(); return; }
  const tier = tierOf(u, p), c = upPrice(u, tier);
  if (state.gold < c) { say(T.need_gold(c)); sfx.deny(); return; }
  const before = stats(u).maxhp;
  state.gold -= c; u.spent += c; if (p === 0) u.a++; else if (p === 1) u.b++; else u.c++;
  const after = stats(u).maxhp; if (after > before && u.down <= 0) u.hp += after - before;
  if (u.kind === 'houndmaster') { syncPets(u); for (const h of state.units) if (h.pet === u.id && h.down <= 0) h.hp = stats(h).maxhp; }
  sfx.level(); fx({ type: 'text', x: u.x, y: u.y - 60, s: KINDS[u.kind].tiers[p][tier], c: '#bff0a0', t: 1.2 });
  events.push({ type: 'upgrade', kind: u.kind, path: p, tier: tier + 1 });
}
function swapGear(p) { // between waves only
  const mc = heroUnit(); if (!mc) return;
  if (state.phase !== 'build') { say(T.change_gear_between_waves); sfx.deny(); return; }
  const k = mc.hp / stats(mc).maxhp;
  const own = g => state.mode !== 'journey' || J.owned[g];
  if (p === 0) { const ks = Object.keys(WEAPONS).filter(own); loadout.weapon = ks[(ks.indexOf(loadout.weapon) + 1) % ks.length]; }
  else { const ks = Object.keys(ARMORS).filter(own); loadout.armor = ks[(ks.indexOf(loadout.armor) + 1) % ks.length]; }
  if (mc.down <= 0) mc.hp = stats(mc).maxhp * k;
  state.skillCd = 0; sfx.place();
  fx({ type: 'text', x: mc.x, y: mc.y - 70, s: p === 0 ? WEAPONS[loadout.weapon].name : ARMORS[loadout.armor], c: '#9ee7ff', t: 1.2 });
}
function sell() {
  const u = state.selected; if (!u || u.kind === 'mc') return;
  if (u.down > 0 && u.pid && state.mode === 'journey') { pullBack(u); return; }
  const back = Math.floor(u.spent * tune.sell_refund);
  state.gold += back; removeUnit(u);
  fx({ type: 'text', x: u.x, y: u.y - 30, s: '+' + back, c: '#ffd75a', t: 0.8 }); sfx.gold();
}
function removeUnit(u) {
  state.units = state.units.filter(v => v !== u && v.pet !== u.id); if (state.selected === u) state.selected = null;
  for (const e of state.enemies) { if (e.blockedBy === u) e.blockedBy = null; if (e.target === u) e.target = null; }
  updateBonds();
}
function pullBack(u) { // journey: a downed companion carried to safety lives, hurt
  const back = Math.floor(u.spent * tune.sell_refund);
  state.gold += back; removeUnit(u); state.outcomes[u.pid] = 'injured'; state.gone[u.pid] = 'back';
  say(T.is_carried_to_safety_gold(u.name, back), 3.5); sfx.up();
}
function heroStrike() {
  const mc = heroUnit(); if (!mc) return;
  if (mc.down > 0) { say(T.the_hero_is_down); sfx.deny(); return; }
  if (state.strikeCd > 0) { sfx.deny(); return; }
  state.strikeCd = tune.strike_cooldown * cdMul(); sfx.strike(); state.shake = 0.25;
  fx({ type: 'ring', x: mc.x, y: mc.y, r: tune.strike_radius, t: 0.5, c: '#9ee7ff', fill: true });
  for (const e of state.enemies) {
    if (hidden(e) || e.mode === 'gather' || isAir(e)) continue;
    if (rdist(e, mc) <= tune.strike_radius) {
      addWeak(e); hurtEnemy(e, tune.strike_damage * (1 + tune.mc_level_bonus * (state.mcLevel - 1)), false, 'might');
      if (e.kind !== 'alpha' && e.mode === 'walk') { e.d = Math.max(0, e.d - tune.strike_knockback); e.blockedBy = null; }
      e.stun = Math.max(e.stun, NUM.heroStrike.stun);
    }
  }
  events.push({ type: 'strike' });
}
function heroSkill() { // W: what it does depends on the weapon
  const mc = heroUnit(); if (!mc) return;
  if (mc.down > 0) { say(T.the_hero_is_down); sfx.deny(); return; }
  if (state.skillCd > 0) { sfx.deny(); return; }
  const w = loadout.weapon, lv = 1 + tune.mc_level_bonus * (state.mcLevel - 1);
  if (w === 'crossbow') { // a bolt through everything on the line toward the cursor
    const a = Math.atan2(mouse.y - (mc.y - 30), mouse.x - mc.x), len = stats(mc).range * NUM.heroSkill.len;
    const x2 = mc.x + Math.cos(a) * len, y2 = mc.y - 30 + Math.sin(a) * len;
    for (const e of state.enemies) if (!hidden(e) && e.mode !== 'gather' && segDist(mc.x, mc.y - 30, x2, y2, e.x, e.y - (isAir(e) ? ALT : NUM.heroSkill.segDist)) < NUM.heroSkill.segDist_limit) { e.sunderT = tune.sunder_time; if (RESISTS[e.kind]) tipOnce('sunder'); hurtEnemy(e, tune.bolt_damage * lv, false, 'finesse'); }
    fx({ type: 'beam', x: mc.x, y: mc.y - 30, x2, y2, t: 0.35 }); sfx.strike(); state.skillCd = tune.bolt_cooldown * cdMul();
  } else if (w === 'sword') {
    state.guardT = tune.guard_time; state.skillCd = tune.guard_cooldown * cdMul(); sfx.slam();
    fx({ type: 'text', x: mc.x, y: mc.y - 74, s: T.guard, c: '#ffe28a', t: 1.2 });
  } else {
    state.zones.push({ x: mouse.x, y: Math.min(BOTTOM - 10, mouse.y), r: tune.frost_radius, t: tune.frost_time });
    state.skillCd = tune.frost_cooldown * cdMul(); sfx.frost();
  }
  events.push({ type: 'skill', weapon: w });
}
