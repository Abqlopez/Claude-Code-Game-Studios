// PROTOTYPE - NOT FOR PRODUCTION
function bondsAt(kind, x, y, self) { // bonds a person of this kind would have standing here
  const out = [];
  for (const bd of BONDS) {
    const other = kind === bd.a ? bd.b : kind === bd.b ? bd.a : null;
    if (!other) continue;
    const p = state.units.find(v => v !== self && v.kind === other && v.down <= 0 && Math.hypot(v.x - x, v.y - y) <= tune.bond_range);
    if (p) out.push({ name: bd.name, what: bd.what, partner: p });
  }
  return out;
}
const hasBond = (u, name) => (u.bonds || []).some(b => b.name === name);
const costOf = k => k === 'mc' || k === 'hound' ? 0 : tune['cost_' + k];
const upCost = t => tune['upgrade_t' + (t + 1)];
function canUp(u, p) { // 2 paths x 4 tiers: tier 4 in one, only tier 2 in the other
  const next = (p === 0 ? u.a : u.b) + 1, other = p === 0 ? u.b : u.a;
  return next <= NUM.canUp.next_limit && !(next > NUM.canUp.next_limit_2 && other > NUM.canUp.other_limit);
}
const capReason = (u, p) => isLeader(u.kind) ? (tierOf(u, p) >= NUM.capReason.tierOf_limit ? T.maxed : [u.a, u.b, u.c || 0].filter((v, i) => i !== p && v > 0).length >= NUM.capReason.length_limit ? T.two_paths_max : T.tier_3_elsewhere)
  : (p === 0 ? u.a : u.b) >= NUM.capReason._limit ? T.maxed : T.locked_other_path;

function inspireMul(u) {
  let m = 1;
  for (const s of state.units) {
    if (s.kind !== 'support' || s.down > 0 || s === u) continue;
    if (rdist(s, u) > stats(s).range) continue;
    if (s.b >= 1) m += NUM.inspireMul.m;
    if (s.rallyT > 0) m += NUM.inspireMul.m_2;
  }
  if (u.rushT > 0) m += NUM.inspireMul.m_3; // Price on Their Heads: a bounty was just collected nearby
  return m;
}
const crewOf = l => state.units.filter(f => VG_CREW.has(f.kind) && f.down <= 0 && rdist(f, l) <= auraRange(l)); // his followers inside Command Presence
const phalanx = u => state.units.some(m => m.kind === 'spearman' && m.b >= 4 && m.down <= 0 && rdist(m, u) <= NUM.phalanx.rdist_limit);
function toughness(u) { // v11: how much of a hit gets through to a Vanguard-crew member (or anyone behind a Shield Wall)
  let m = 1;
  if (u.kind === 'vanguard') {
    const a = u.a;
    m *= 1 - DEFENDER_CUT[a]; if (a >= 3) m *= 1 - Math.min(NUM.toughness.m, NUM.toughness.m_2 * (u.engaged + (u.guardN || 0)));
    if (u.orderT > 0 && u.order === 'hold') m *= NUM.toughness.m_3;
    return m;
  }
  if (u.kind === 'knight' && u.a >= 4 && u.engaged + (u.guardN || 0) > 0) m *= NUM.toughness.m_4; // Iron Bastion
  if (isFollower(u.kind) && state.units.some(k => k !== u && k.kind === 'knight' && k.a >= 3 && k.down <= 0 && rdist(k, u) <= NUM.toughness.rdist_limit)) m *= NUM.toughness.m_5; // Shield Wall
  if (VG_CREW.has(u.kind)) {
    const L = leaderFor(u); if (L && L.a >= 2) m *= NUM.toughness.m_6; // Guardian's Presence
    if (L && L.orderT > 0 && L.order === 'hold') m *= NUM.toughness.m_7;
    if (phalanx(u)) m *= NUM.toughness.m_8;
  }
  return m;
}
const grow = (tier, first) => 1 + first * STEPS.slice(0, Math.max(0, tier)).reduce((s, v) => s + v, 0);
function stats(u) { // a unit's own numbers, then what the supports and its class buff add
  const st = baseStats(u), m = u.sup;
  let range = 0, rate = 0, dmg = 0;
  if (isSupport(u.kind)) { const L = leaderFor(u), c = KINDS[u.kind].cls; st.aura = !!L; if (L) { if (c === 'martial') dmg += tune.martial_buff; if (c === 'ranger') range += tune.ranger_buff; if (c === 'arcane') rate += tune.martial_buff; } }
  if (m) { range += m.range; rate += m.rate; dmg += m.dmg; }
  if (range) st.range *= 1 + range; if (rate && st.rate) st.rate *= 1 + rate; if (dmg && st.dmg) st.dmg *= 1 + dmg;
  return st;
}
function baseStats(u) {
  const hg = u.high ? 1 + tune.high_ground_range : 1;
  if (isSupport(u.kind)) return { range: tune[u.kind + '_range'] * hg, dmg: tune[u.kind + '_damage'], rate: tune[u.kind + '_rate'], maxhp: tune[u.kind + '_hp'], air: true };
  if (u.kind === 'mc') {
    const lv = 1 + tune.mc_level_bonus * (state.mcLevel - 1), w = loadout.weapon, plate = loadout.armor === 'plate';
    return {
      range: tune[w + '_range'] * hg, dmg: tune[w + '_damage'] * lv * (1 + tune.bond_sworn * bondMul(u, 'Sworn shields')) * (1 + NUM.mc_stats.dmg * perkLv('sharp')),
      rate: tune[w + '_rate'] * lv * (plate ? tune.plate_rate : 1), maxhp: tune.mc_hp * (plate ? tune.plate_hp : 1) * (1 + NUM.mc_stats.maxhp * perkLv('hardy')),
      air: WEAPONS[w].air, block: w === 'sword' ? (state.guardT > 0 ? tune.guard_block : tune.sword_block) : 0,
    };
  }
  if (u.kind === 'archer') return {
    range: tune.archer_range * hg * (u.b >= 1 ? NUM.archer_stats.range_b1 : 1), dmg: tune.archer_damage * (1 + tune.bond_cover_fire * bondMul(u, 'Cover fire')),
    rate: tune.archer_rate * (u.a >= 1 ? NUM.archer_stats.rate_a1 : 1) * (1 + tune.bond_hunting * bondMul(u, 'Hunting partners')), maxhp: tune.archer_hp,
    shots: u.a >= 3 ? NUM.archer_stats.shots_a3 : u.a >= 2 ? NUM.archer_stats.shots_a2 : 1, pierce: u.b >= 2, crit: u.b >= 3, air: true,
  };
  if (u.kind === 'captain') { const b = u.b, c = u.c || 0; return {
    range: tune.captain_range * hg, dmg: tune.captain_damage * (b >= 1 ? NUM.captain_stats.dmg_b1 : 1) * (b >= 4 ? NUM.captain_stats.dmg_b4 : 1), rate: tune.captain_rate * (b >= 3 ? NUM.captain_stats.rate_b3 : 1),
    maxhp: tune.captain_hp * (c >= 1 ? NUM.captain_stats.maxhp_c1 : 1), block: tune.captain_block + (c >= 2 ? 1 : 0), taunt: c >= 3, stun: c >= 4, bleed: b >= 2, execute: b >= 5,
  }; }
  if (u.kind === 'ryo') { const a = u.a, b = u.b, c = u.c || 0; return {
    range: tune.ryo_range * hg * grow(c, NUM.ryo_stats.range_c),
    dmg: tune.ryo_damage * grow(a, NUM.ryo_stats.dmg_a) * grow(c - 1, NUM.ryo_stats.dmg_c),
    rate: tune.ryo_rate * grow(b, NUM.ryo_stats.rate_b) * (b >= 3 ? NUM.ryo_stats.rate_b3 : 1),
    maxhp: tune.ryo_hp * grow(c - 1, NUM.ryo_stats.maxhp_c), block: tune.ryo_block, air: c >= 4,
  }; }
  if (u.kind === 'hask') { const a = u.a, b = u.b, c = u.c || 0; return {
    range: tune.hask_range * hg * grow(a, NUM.hask_stats.range_a) * grow(c, NUM.hask_stats.range_c), dmg: tune.hask_damage * grow(a - 1, NUM.hask_stats.dmg_a),
    rate: tune.hask_rate * (c >= 4 ? NUM.hask_stats.rate_c4 : 1), maxhp: tune.hask_hp, air: true, crit: a >= 2, // Read the Wild: marks faster
  }; }
  if (u.kind === 'houndmaster') return { range: leash(u), dmg: 0, rate: 1, maxhp: tune.houndmaster_hp, aura: !!leaderFor(u) };
  if (u.kind === 'hound') { const o = ownerOf(u) || { a: 0, b: 0 };
    return { range: tune.hound_range, dmg: tune.hound_damage * grow(o.a, NUM.hound_stats.dmg_a), rate: tune.hound_rate, maxhp: tune.hound_hp * grow(o.a, NUM.hound_stats.maxhp_a), block: tune.hound_block }; }
  if (u.kind === 'rarcher') { const L = leaderFor(u); return {
    range: tune.rarcher_range * hg * grow(u.b, NUM.rarcher_stats.range_b) * (L ? (1 + tune.ranger_buff) : 1), dmg: tune.rarcher_damage, rate: tune.rarcher_rate * grow(u.a, NUM.rarcher_stats.rate_a),
    maxhp: tune.rarcher_hp, shots: u.a >= 2 ? NUM.rarcher_stats.shots_a2 : 1, air: true, aura: !!L,
  }; }
  if (u.kind === 'cassia') { const a = u.a, c = u.c || 0; return { // rate stays 1: her bursts and reloads set the pace (cassiaShoot)
    range: tune.cassia_range * hg, dmg: tune.cassia_damage * (a >= 5 ? NUM.cassia_stats.dmg_a5 : 1) * (c >= 5 ? 1 + Math.min(tune.wanted_max, tune.wanted_per * (u.collected || 0)) : 1), rate: 1, maxhp: tune.cassia_hp, air: true,
    mag: tune.cassia_mag + [0, 0, NUM.cassia_stats.mag, NUM.cassia_stats.mag_2, NUM.cassia_stats.mag_3, NUM.cassia_stats.mag_4][a], reload: a >= 5 ? tune.cassia_gap : tune.cassia_reload / grow(a, NUM.cassia_stats.reload_a),
  }; }
  if (u.kind === 'catchpole') return {
    range: tune.catchpole_range * hg * (leaderFor(u) ? 1 + tune.ranger_buff : 1) * grow(u.a, NUM.catchpole_stats.range_a), dmg: tune.catchpole_damage, rate: tune.catchpole_rate, maxhp: tune.catchpole_hp * grow(u.b, NUM.catchpole_stats.maxhp_b),
    block: tune.catchpole_block, targets: u.b >= 2 ? NUM.catchpole_stats.targets_b2 : 1, aura: !!leaderFor(u),
  };
  if (u.kind === 'arbalist') return {
    range: tune.arbalist_range * hg * (leaderFor(u) ? 1 + tune.ranger_buff : 1) * (u.b >= 3 ? NUM.arbalist_stats.range_b3 : 1), dmg: tune.arbalist_damage * grow(u.a, NUM.arbalist_stats.dmg_a), rate: tune.arbalist_rate * grow(u.b, NUM.arbalist_stats.rate_b),
    maxhp: tune.arbalist_hp, air: true, punct: u.a >= 2, aura: !!leaderFor(u),
  };
  if (u.kind === 'vanguard') { const a = u.a, b = u.b, c = u.c || 0, n = c >= 3 ? Math.min(NUM.vanguard_stats.n_c3, crewOf(u).length) : 0, o = u.orderT > 0 ? u.order : null; return {
    range: tune.vanguard_range * hg * (c >= 3 ? NUM.vanguard_stats.range_c3 : 1) * grow(c, NUM.vanguard_stats.range_c),
    dmg: tune.vanguard_damage * grow(b, NUM.vanguard_stats.dmg_b) * (b >= 3 ? NUM.vanguard_stats.dmg_b3 : 1) * grow(c, NUM.vanguard_stats.dmg_c) * (1 + NUM.vanguard_stats.dmg * n) * (o === 'all' ? NUM.vanguard_stats.dmg_all : o === 'assault' ? NUM.vanguard_stats.dmg_assault : 1),
    rate: tune.vanguard_rate * grow(b, NUM.vanguard_stats.rate_b) * (b >= 3 ? NUM.vanguard_stats.rate_b3 : 1) * (1 + NUM.vanguard_stats.rate * (u.mom || 0)) * grow(c - 1, NUM.vanguard_stats.rate_c) * (1 + NUM.vanguard_stats.rate_2 * n) * (o === 'all' ? NUM.vanguard_stats.rate_all : o === 'advance' ? NUM.vanguard_stats.rate_advance : 1),
    maxhp: tune.vanguard_hp * grow(a, NUM.vanguard_stats.maxhp_a), block: tune.vanguard_block + (a >= 1 ? 1 : 0) + (a >= 2 ? 1 : 0) + (a >= 5 ? 1 : 0), targets: b >= 5 ? NUM.vanguard_stats.targets_b5 : b >= 3 ? NUM.vanguard_stats.targets_b3 : NUM.vanguard_stats.targets,
  }; }
  if (VG_CREW.has(u.kind)) {
    const L = leaderFor(u), o = L && L.orderT > 0 ? L.order : null, px = phalanx(u);
    const ad = L ? tune.martial_buff + (grow(L.c, NUM.stats.ad_c) - 1) + (o === 'all' ? NUM.stats.ad_all : o === 'assault' ? NUM.stats.ad_assault : 0) : 0;
    const ar = (L ? (grow(L.c - 1, NUM.stats.ar_c) - 1) + (o === 'all' ? NUM.stats.ar_all : o === 'advance' ? NUM.stats.ar_advance : 0) : 0) + (px ? NUM.stats.ar : 0);
    const lr = L ? grow(L.c, NUM.stats.lr_c) : 1; // Commander: followers reach farther too
    if (u.kind === 'knight') return { range: tune.knight_range * hg * (u.b >= 4 ? NUM.knight_stats.range_b4 : 1) * lr, dmg: tune.knight_damage * grow(u.b, NUM.knight_stats.dmg_b) * (1 + ad), rate: tune.knight_rate * (1 + ar),
      maxhp: tune.knight_hp * grow(u.a, NUM.knight_stats.maxhp_a), block: u.a >= 4 ? NUM.knight_stats.block_a4 : tune.knight_block + (u.a >= 2 ? 1 : 0), targets: u.b >= 4 ? NUM.knight_stats.targets_b4 : u.b >= 2 ? NUM.knight_stats.targets_b2 : 1, aura: !!L };
    const near = u.b >= 2 ? state.units.filter(v => v !== u && VG_CREW.has(v.kind) && v.down <= 0 && rdist(v, u) <= NUM.stats.rdist_limit_b2).length : 0; // Shoulder to Shoulder
    return { range: tune.spearman_range * hg * grow(u.a, NUM.stats.range_a) * lr, dmg: tune.spearman_damage * (1 + Math.min(NUM.stats.dmg, NUM.stats.dmg_2 * near)) * (1 + ad), rate: tune.spearman_rate * grow(u.b, NUM.stats.rate_b) * (1 + ar),
      maxhp: tune.spearman_hp, block: 0, targets: u.a >= 4 ? NUM.stats.targets_a4 : u.a >= 2 ? NUM.stats.targets_a2 : NUM.stats.targets, punct: true, aura: !!L };
  }
  if (u.kind === 'brynja') { const a = u.a, b = u.b, c = u.c || 0; return {
    range: tune.brynja_range * hg * (c >= 3 ? NUM.brynja_stats.range_c3 : 1) * (c >= 4 ? NUM.brynja_stats.range_c4 : 1) * (c >= 5 ? NUM.brynja_stats.range_c5 : 1),
    dmg: tune.brynja_damage * grow(a, GOLDEN.brynjaFury) * (a >= 4 ? NUM.brynja_stats.dmg_a4 : 1) * grow(c, NUM.brynja_stats.dmg_c) * (c >= 3 ? NUM.brynja_stats.dmg_c3 : 1) * (b >= 3 ? NUM.brynja_stats.dmg_b3 : 1) * (u.rematchT > 0 ? 1 + tune.rematch_bonus : 1),
    rate: tune.brynja_rate * (a >= 3 ? NUM.brynja_stats.rate_a3 : 1) * (a >= 4 ? NUM.brynja_stats.rate_a4 : 1) * grow(b, NUM.brynja_stats.rate_b) * (b >= 3 ? NUM.brynja_stats.rate_b3 : 1) * (c >= 3 ? NUM.brynja_stats.rate_c3 : 1) * (1 + (b >= 3 ? Math.min(NUM.brynja_stats.rate_b3_2, u.lust || 0) : 0)),
    maxhp: tune.brynja_hp, block: tune.brynja_block, knock: c >= 2 ? NUM.brynja_stats.knock_c2 * grow(c - 2, NUM.brynja_stats.knock_c) : 0,
  }; }
  if (u.kind === 'berserker') { const L = leaderFor(u), hurt = u.hp !== undefined && u.hp < tune.berserker_hp; return {
    range: tune.berserker_range * hg, dmg: tune.berserker_damage * (hurt ? grow(u.a, NUM.berserker_stats.dmg_a) : 1) * (1 + (L ? tune.martial_buff : 0)),
    rate: tune.berserker_rate * grow(u.b, NUM.berserker_stats.rate_b) * (1 + tune.frenzy_speed * (u.frenzy || 0)), maxhp: tune.berserker_hp,
    block: tune.berserker_block, targets: u.b >= 3 ? NUM.berserker_stats.targets_b3 : NUM.berserker_stats.targets, aura: !!L,
  }; }
  if (u.kind === 'axethrower') { const L = leaderFor(u); return {
    range: tune.axethrower_range * hg * grow(u.b, NUM.axethrower_stats.range_b), dmg: tune.axethrower_damage * grow(u.a, NUM.axethrower_stats.dmg_a) * (1 + (L ? tune.martial_buff : 0)),
    rate: tune.axethrower_rate * grow(u.b - 1, NUM.axethrower_stats.rate_b), maxhp: tune.axethrower_hp, air: true, punct: u.a >= 2, aura: !!L,
  }; }
  if (u.kind === 'ninja' || u.kind === 'monk') {
    const L = leaderFor(u), ad = L ? tune.martial_buff : 0, ar = 0, k = u.kind;
    const base = { range: tune[k + '_range'] * hg, dmg: tune[k + '_damage'] * (1 + ad), rate: tune[k + '_rate'] * (1 + ar), maxhp: tune[k + '_hp'], aura: !!L };
    if (k === 'ninja') { base.rate *= grow(u.b, NUM.ninja_stats.rate_b); base.pierce = u.a; // golden rule: Pierce +1 each tier
    base.shots = u.b >= 2 ? NUM.ninja_stats.shots_b2 : 1; base.air = u.b >= 3; }
    else { base.maxhp *= grow(u.a, NUM.ninja_stats.maxhp_a); base.dmg *= grow(u.b, NUM.ninja_stats.dmg_b); base.block = tune.monk_block; base.sweep = u.a >= 2; base.stun = u.a >= 3; }
    return base;
  }
  if (u.kind === 'footman') {
    const L = leaderFor(u), ad = L ? tune.aura_dmg * (L.a >= 3 ? NUM.footman_stats.ad_a3 : 1) : 0, ar = L ? tune.aura_rate * (L.a >= 2 ? NUM.footman_stats.ar_a2 : 1) : 0;
    return {
      range: tune.footman_range * hg * (u.b >= 1 ? NUM.footman_stats.range_b1 : 1), dmg: tune.footman_damage * (u.a >= 4 ? NUM.footman_stats.dmg_a4 : 1) * (u.b >= 4 ? NUM.footman_stats.dmg_b4 : 1) * (1 + ad),
      rate: tune.footman_rate * (u.a >= 1 ? NUM.footman_stats.rate_a1 : 1) * (1 + ar) * ((u.leadRallyT || 0) > 0 ? NUM.footman_stats.rate : 1), maxhp: tune.footman_hp * (u.a >= 2 ? NUM.footman_stats.maxhp_a2 : 1),
      block: tune.footman_block + (u.a >= 3 ? 1 : 0) + (u.b >= 3 ? 1 : 0), punct: u.b >= 2, aura: !!L,
    };
  }
  if (u.kind === 'shield') return {
    range: tune.shield_range * hg, dmg: tune.shield_damage, rate: tune.shield_rate,
    maxhp: tune.shield_hp * (u.a >= 2 ? NUM.shield_stats.maxhp_a2 : 1), block: tune.shield_block + (u.a >= 1 ? 1 : 0),
    taunt: u.a >= 3, stun: u.b >= 1, knock: u.b >= 2,
  };
  if (u.kind === 'hunter') return {
    range: tune.hunter_range * hg * (u.b >= 3 ? NUM.hunter_stats.range_b3 : 1), dmg: tune.hunter_damage, air: true,
    rate: tune.hunter_rate * (u.a >= 2 ? NUM.hunter_stats.rate_a2 : 1) * (1 + tune.bond_hunting * bondMul(u, 'Hunting partners')),
    airMul: tune.hunter_air_mult + (u.a >= 1 ? 1 : 0), maxhp: tune.hunter_hp,
  };
  if (u.kind === 'merchant') return {
    range: tune.merchant_range * (u.b >= 2 ? NUM.merchant_stats.range_b2 : 1), maxhp: tune.merchant_hp,
    income: tune.merchant_income * (1 + (u.a >= 1 ? NUM.merchant_stats.income_a1 : 0) + (u.a >= 3 ? NUM.merchant_stats.income_a3 : 0)) * (1 + tune.bond_family * bondMul(u, 'Family')),
  };
  return {
    range: tune.support_range * hg * (u.b >= 2 ? NUM.stats.range_b2 : 1), heal: tune.support_heal,
    rate: tune.support_rate * (u.a >= 1 ? NUM.stats.rate_a1 : 1), maxhp: tune.support_hp, area: u.a >= 2,
  };
}
function addUnit(kind, x, y, pid = null) {
  const u = { id: ++state.nextId, kind, x, y, pid, name: pid ? PEOPLE[pid].name : null, a: 0, b: 0, c: 0, cd: NUM.addUnit.cd, abil: NUM.addUnit.abil, abil2: NUM.addUnit.abil2, down: 0, spent: costOf(kind),
    high: onHill(x, y), rallyT: 0, unbreakT: 0, unbreakCd: 0, engaged: 0, flash: 0, face: 1, anim: rng() * 6, bonds: [] };
  state.units.push(u); u.hp = stats(u).maxhp; return u;
}
function hurtUnit(u, dmg) {
  if (u.down > 0 || u.unbreakT > 0) return;
  const st = stats(u);
  if (u.kind === 'shield') dmg *= 1 - Math.min(NUM.hurtUnit.dmg, tune.bond_old_friends * bondMul(u, 'Old friends'));
  if (u.kind === 'mc' && state.guardT > 0) dmg *= 1 - tune.guard_reduction;
  if (u.kind === 'footman') { const L = leaderFor(u); if (L && L.a >= 4) dmg *= NUM.hurtUnit.dmg_2; } // Hold the line
  if (u.kind === 'cassia') dmg *= tune.slippery_dmg;
  dmg *= toughness(u) * (1 - ((u.sup && u.sup.cut) || 0));
  if (u.kind === 'arbalist' && u.b >= 2) dmg *= NUM.hurtUnit.dmg_3; // Pavise
  if (((u.kind === 'shield' && u.a >= 4) || (u.kind === 'captain' && u.c >= 5)) && u.unbreakCd <= 0 && (u.hp - dmg) < st.maxhp * NUM.hurtUnit.hp_limit) {
    u.unbreakT = NUM.hurtUnit.unbreakT; u.unbreakCd = NUM.hurtUnit.unbreakCd; fx({ type: 'text', x: u.x, y: u.y - 60, s: T.unbreakable, c: '#ffe28a', t: 1.2 }); return;
  }
  dmg = soak(u, dmg);
  u.hp -= dmg; u.flash = 0.12;
  lastStand(u, st.maxhp);
  if (u.kind === 'berserker' && u.a >= 3 && u.frenzy >= 1 && u.hp < 1) u.hp = 1; // Can't Stop
  if (u.kind === 'brynja' && u.b >= 3) u.lust = Math.min(NUM.hurtUnit.lust, (u.lust || 0) + NUM.hurtUnit.lust_2);
  if (u.hp <= 0) {
    u.hp = 0; u.down = u.kind === 'mc' ? tune.mc_down_time : tune.companion_down_time; u.downMax = u.down;
    if (u.kind === 'mc') state.guardT = 0;
    state.downs = (state.downs || 0) + 1;
    sfx.down(); fx({ type: 'text', x: u.x, y: u.y - 50, s: u.kind === 'mc' ? T.hero_downed : (u.name || KINDS[u.kind].short) + T.downed, c: '#ff8a7a', t: 1.4 });
    if (state.mode === 'journey' && u.pid) say(T.is_down_bring_the_hero(u.name, u.name), 4);
    events.push({ type: 'downed', kind: u.kind });
  }
}
const flooded = u => tidePhase() === 'high' && onFlats(u.x, u.y);
