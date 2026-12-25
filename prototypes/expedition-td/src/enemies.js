// PROTOTYPE - NOT FOR PRODUCTION
const ALT = 56; // how high a flyer flies above its shadow
function spawn(kind, ri = 0) {
  const grow = kind === 'alpha' ? 1 : 1 + tune.enemy_hp_growth * (state.waveOffset + state.wave - 1); // the boss has its own HP
  const hp = (kind === 'alpha' && state.mode === 'journey' ? tune.alpha_hp_journey : tune[kind + '_hp']) * grow, p0 = M.roads[ri][0];
  const e = { kind, ri, d: 0, x: p0[0], y: p0[1], hp, maxhp: hp, off: (rng() - 0.5) * NUM.spawn.off, stun: 0, slowT: 0, slowK: 0, markT: 0,
    blockedBy: null, mode: 'walk', t: 0, face: 1, anim: rng() * 6, flash: 0, slamCd: NUM.spawn.slamCd, target: null,
    weak: 0, weakT: 0, bleed: 0, bleedT: 0, staggerT: 0, snareT: 0, sunderT: 0 };
  if (kind === 'burrower') {
    e.mode = 'tell'; e.t = e.tmax = tune.burrower_tell * instinct(); sfx.rumble();
    const tgt = burrowTarget();
    if (tgt) { e.target = tgt; e.x = tgt.x + (rng() - 0.5) * 40; e.y = tgt.y + 26; }
    else { const p = posAt(M.roadPaths[ri], M.roadPaths[ri].total * 0.7); e.x = p.x; e.y = p.y; }
  }
  if (kind === 'flyer') { // the tell: its shadow sweeps in before it does
    e.mode = 'shadow'; e.t = e.tmax = tune.flyer_tell * instinct(); e.x = -20; e.y = TOP + 60 + rng() * (BOTTOM - TOP - 120); e.face = 1; sfx.whoosh();
  }
  if (kind === 'wolf') {
    e.circleT = tune.wolf_circle; e.ang = rng() * 6.283;
    if (state.t - (state.howlT || -99) > NUM.spawn.t_limit) { state.howlT = state.t; sfx.howl(); fx({ type: 'text', x: Math.max(60, e.x + 50), y: Math.max(TOP + 40, e.y - 30), s: T.awoooo, c: '#d8dde6', t: 1.8 }); if (!state.seenWolf) { state.seenWolf = true; say(T.greymane_pack_they_leave_the, 6); } }
  }
  if (kind === 'badger' && !(state.seenRes || (state.seenRes = {})).badger) { state.seenRes.badger = true; say(T.delver_badger_camo_your_hero, 6); }
  const rs = RESISTS[kind];
  if (rs && !(state.seenRes || (state.seenRes = {}))[kind]) {
    state.seenRes[kind] = true;
    say(T.resists_use(ENEMY[kind].name, PROP_NAME[rs[0]], DTYPES[rs[0]].name, ANSWERS[rs[0]]), 5);
  }
  state.enemies.push(e); return e;
}
function spawnSwarm(n, ri) {
  const p0 = M.roads[ri][0], p1 = M.roads[ri][1];
  const gx = Math.max(30, Math.min(1100, p0[0] + (p1[0] - p0[0]) * 0.3)), gy = Math.max(TOP + 20, Math.min(BOTTOM - 20, p0[1] + (p1[1] - p0[1]) * 0.3));
  for (let i = 0; i < n; i++) {
    const e = spawn('swarm', ri); e.mode = 'gather'; e.t = tune.swarm_gather + i * NUM.spawnSwarm.t;
    e.x = gx + (rng() - 0.5) * 46; e.y = gy + (rng() - 0.5) * 40;
  }
}
function loneliest() { // wolves: whoever stands farthest from their nearest friend
  let best = null, bd = -1; const up = state.units.filter(u => u.down <= 0 && !u.pet);
  for (const u of up) { let n = NUM.loneliest.n; for (const v of up) if (v !== u) n = Math.min(n, dist(u, v)); if (n > bd) { bd = n; best = u; } }
  return best;
}
const guardFor = t => t.kind === 'knight' || t.kind === 'vanguard' ? null : state.units.filter(k => k.kind === 'knight' && k.down <= 0 && rdist(k, t) <= tune.guard_range).sort((p, q) => dist(p, t) - dist(q, t))[0] || null; // Bodyguard
const offSpeed = e => e.kind === 'burrower' ? tune.burrower_speed : groundSpeed(e); // speed off the road
const foeDps = e => lowBlow(e) * (e.kind === 'swarm' || e.kind === 'pip' ? NUM.foeDps.amount_swarm : e.kind === 'burrower' ? tune.burrower_dps : e.kind === 'badger' ? tune.badger_dps : e.kind === 'wolf' ? tune.wolf_dps : e.kind === 'alpha' ? NUM.foeDps.amount_alpha : tune.walker_dps);
function burrowTarget() {
  const alive = state.units.filter(u => u.down <= 0);
  if (!alive.length) return null;
  const pick = alive[Math.floor(rng() * alive.length)]; // anyone at all, not just the back line
  for (const u of alive) if ((u.kind === 'shield' || u.kind === 'captain') && stats(u).taunt && dist(u, pick) < NUM.burrowTarget.dist_limit) return u;
  return pick;
}
const hidden = e => e.mode === 'tell' || e.mode === 'shadow';
const isAir = e => e.mode === 'fly' && !(e.groundT > 0); // netted flyers are on the ground
const camo = e => e.kind === 'badger' && !(e.markT > 0) && !(e.revealT > 0); // Hidden: towers can't see it unless Marked or they detect it
function detects(u, e) {
  if (!camo(e)) return true;
  if (u.kind === 'hunter' && u.b >= 2) return true;
  if (u.kind === 'ninja') return true; // hits camo himself, never reveals it
  if (u.kind === 'hask' && u.c >= 1 && rdist(e, u) <= stats(u).range) return true; // Tracker's Eye
  if (u.kind === 'hound') { const o = ownerOf(u); return !!(o && o.b >= 1); } // Keen Nose
  return u.kind === 'mc' && rdist(e, u) <= tune.hero_detect;
}
function addBurn(e) { if (!(e.burnT > 0)) e.burnFor = 0; e.burnT = tune.burn_out; tipOnce('burn'); } // no stacking: it grows while it stays lit
function addPoison(e, dps = tune.poison_dps, time = tune.poison_time) { if (!(e.poisonT > 0) || dps >= e.poisonDps) { e.poisonDps = dps; e.poisonT = time; } tipOnce('poison'); } // the strongest wins
function addHush(e, time = tune.hush_time) { e.hushT = Math.max(e.hushT || 0, time * (e.kind === 'alpha' ? tune.hush_boss : 1)); if (e.kind === 'alpha') e.windup = 0; if (e.kind === 'wolf') e.circleT = 0; tipOnce('hush'); }
const canHeal = e => !(e.poisonT > 0); // for Regrowing enemies (Stage 2)
function tickStatus(e, dt) { // false: it died
  e.hushT = Math.max(0, (e.hushT || 0) - dt);
  if (e.burnT > 0 && !hidden(e)) { e.burnT -= dt; e.burnFor += dt; hurtEnemy(e, Math.min(tune.burn_max, tune.burn_dps + tune.burn_grow * e.burnFor) * dt); }
  if (e.poisonT > 0 && !hidden(e)) { e.poisonT -= dt; hurtEnemy(e, e.poisonDps * dt); }
  return e.hp > 0;
}
const addWeak = e => { e.weak = Math.min(tune.weak_max, e.weak + 1); e.weakT = tune.weak_fade; tipOnce('weak'); };
const addBleed = e => { e.bleed = Math.min(tune.bleed_max, e.bleed + 1); e.bleedT = tune.bleed_time; tipOnce('bleed'); };
let SRC = null; // who is dealing the damage right now (null: nobody, a trap or a bleed)
const CASSIA_CREW = new Set(['catchpole', 'arbalist']);
function hurtEnemy(e, dmg, crit = false, type = null, punct = false) {
  if (e.hp <= 0 || hidden(e)) return;
  if (e.weak > 0) dmg *= 1 + tune.weak_base + tune.weak_per * (e.weak - 1);
  if (type && (RESISTS[e.kind] || []).includes(type) && !(e.sunderT > 0)) {
    if (punct) tipOnce('puncture');
    dmg *= punct ? tune.puncture_mul : tune.resist_mul;
    if (state.t - (e.resShown || -9) > NUM.hurtEnemy.t_limit) { e.resShown = state.t; fx({ type: 'text', x: e.x, y: e.y - (isAir(e) ? ALT + 34 : ENEMY[e.kind].r * 2 + 22), s: T.resisted, c: '#b8b0a0', t: 0.6 }); }
  }
  if (e.snareT > 0 && state.trapMaster) dmg *= 1 + tune.trap_bonus; // Master Trapper
  if (e.caughtT > 0 && (e.caughtTier >= NUM.hurtEnemy.caughtTier_limit || (e.caughtTier >= NUM.hurtEnemy.caughtTier_limit_2 && SRC && CASSIA_CREW.has(SRC.kind)))) dmg *= 1 + tune.catch_bonus; // Bring 'Em In / Big Game
  if (e.bounty && SRC && SRC.kind === 'cassia' && SRC.c >= NUM.hurtEnemy.c_limit) dmg *= 1 + tune.bounty_hurt; // Dead or Alive
  e.hp -= dmg; e.flash = 0.08;
  if (SRC && SRC.sup && SRC.sup.burn && rng() < SRC.sup.burn) addBurn(e); // Hot Peppers
  if (crit) fx({ type: 'text', x: e.x, y: e.y - 30, s: T.crit, c: '#ffd75a', t: 0.6 });
  if (e.hp <= 0) killEnemy(e);
}
function killEnemy(e) {
  let g = tune['bounty_' + e.kind];
  for (const m of state.units) if (m.kind === 'merchant' && m.b >= 1 && m.down <= 0 && rdist(m, e) <= stats(m).range) g += m.b >= 3 ? NUM.killEnemy.g_b3 : 1;
  state.gold += g; state.kills++;
  if (e.haskMark) passMark(e);
  if (SRC && SRC.kind === 'cassia' && SRC.c >= 1) { // Pocket Change grows with the Bounty path; part-coins are saved up
    SRC.purse = (SRC.purse || 0) + tune.pocket_gold * grow(SRC.c - 1, NUM.killEnemy.purse_c);
    const g = Math.floor(SRC.purse); if (g > 0) { SRC.purse -= g; payBounty(SRC, g); } }
  if (e.bounty) collectBounty(e);
  bannerOnKill(e);
  addXp(tune['bounty_' + e.kind]);
  fx({ type: 'text', x: e.x, y: e.y - (isAir(e) ? ALT + 20 : 20), s: '+' + g, c: '#ffd75a', t: 0.8 });
  fx({ type: 'puff', x: e.x, y: e.y, t: 0.4, r: ENEMY[e.kind].r * 1.6 });
  events.push({ type: 'kill', kind: e.kind });
}
function addXp(x) {
  if (state.mcLevel >= tune.mc_max_level) return;
  state.mcXp += x;
  while (state.mcXp >= tune.mc_xp_level && state.mcLevel < tune.mc_max_level) {
    state.mcXp -= tune.mc_xp_level; state.mcLevel++;
    const mc = heroUnit();
    if (mc) fx({ type: 'text', x: mc.x, y: mc.y - 70, s: T.level + state.mcLevel, c: '#9ee7ff', t: 1.4 });
    sfx.level();
  }
}
function fx(f) { f.max = f.t; state.fx.push(f); }
const heroUnit = () => state.units.find(u => u.kind === 'mc');
