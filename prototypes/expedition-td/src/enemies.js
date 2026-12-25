// PROTOTYPE - NOT FOR PRODUCTION
const ALT = 56; // how high a flyer flies above its shadow
function spawn(kind, ri = 0) {
  const D = ENEMY[kind], grow = D.boss ? 1 : 1 + tune.enemy_hp_growth * (state.waveOffset + state.wave - 1); // the boss has its own HP
  const hp = (D.boss && state.mode === 'journey' ? FOE_RULE.boss_hp_journey : D.hp) * grow, p0 = M.roads[ri][0];
  const e = { kind, ri, d: 0, x: p0[0], y: p0[1], hp, maxhp: hp, off: (rng() - 0.5) * NUM.spawn.off, stun: 0, slowT: 0, slowK: 0, markT: 0,
    blockedBy: null, mode: 'walk', t: 0, face: 1, anim: rng() * 6, flash: 0, slamCd: NUM.spawn.slamCd, target: null,
    weak: 0, weakT: 0, bleed: 0, bleedT: 0, staggerT: 0, snareT: 0, sunderT: 0,
    res: D.res.slice(), under: !!D.dig, claw: 1, rock: D.boulder ? FOE_RULE.boulder_hp * grow : 0 };
  if (D.flying) { // the tell: its shadow sweeps in before it does
    e.mode = 'shadow'; e.t = e.tmax = tune.flyer_tell * instinct(); e.x = -20; e.y = TOP + 60 + rng() * (BOTTOM - TOP - 120); e.face = 1; sfx.whoosh();
  }
  if (D.hunts) {
    e.circleT = tune.wolf_circle; e.ang = rng() * 6.283;
    if (kind === 'greymane' && state.t - (state.howlT || -99) > NUM.spawn.t_limit) { state.howlT = state.t; sfx.howl(); }
  }
  state.enemies.push(e); return e;
}
function spawnSwarm(n, ri, kind = 'fieldrats') {
  const p0 = M.roads[ri][0], p1 = M.roads[ri][1];
  const gx = Math.max(30, Math.min(1100, p0[0] + (p1[0] - p0[0]) * 0.3)), gy = Math.max(TOP + 20, Math.min(BOTTOM - 20, p0[1] + (p1[1] - p0[1]) * 0.3));
  for (let i = 0; i < n; i++) {
    const e = spawn(kind, ri); e.mode = 'gather'; e.t = tune.swarm_gather + i * NUM.spawnSwarm.t;
    e.x = gx + (rng() - 0.5) * 46; e.y = gy + (rng() - 0.5) * 40;
  }
}
function loneliest() { // wolves: whoever stands farthest from their nearest friend
  let best = null, bd = -1; const up = state.units.filter(u => u.down <= 0 && !u.pet);
  for (const u of up) { let n = NUM.loneliest.n; for (const v of up) if (v !== u) n = Math.min(n, dist(u, v)); if (n > bd) { bd = n; best = u; } }
  return best;
}
const guardFor = t => t.kind === 'knight' || t.kind === 'vanguard' ? null : state.units.filter(k => k.kind === 'knight' && k.down <= 0 && rdist(k, t) <= tune.guard_range).sort((p, q) => dist(p, t) - dist(q, t))[0] || null; // Bodyguard
const offSpeed = e => ENEMY[e.kind].dig ? foeSpeed(e) : groundSpeed(e); // speed off the road
const foeDps = e => lowBlow(e) * ENEMY[e.kind].dps * (e.itchT > state.t ? 0.7 : 1) * (e.dizzyFoe > state.t ? 0.65 : 1);
function burrowTarget() {
  const alive = state.units.filter(u => u.down <= 0);
  if (!alive.length) return null;
  const pick = alive[Math.floor(rng() * alive.length)]; // anyone at all, not just the back line
  for (const u of alive) if ((u.kind === 'shield' || u.kind === 'captain') && stats(u).taunt && dist(u, pick) < NUM.burrowTarget.dist_limit) return u;
  return pick;
}
const hidden = e => e.mode === 'tell' || e.mode === 'shadow' || e.mode === 'downed';
const isAir = e => e.mode === 'fly' && !(e.groundT > 0); // netted flyers are on the ground
const sneaky = e => e.under || ENEMY[e.kind].hidden || e.veilT > 0;
const camo = e => sneaky(e) && !(e.markT > 0) && !(e.revealT > 0); // Hidden: towers can't see it unless Marked or they detect it
function detects(u, e) {
  if (!camo(e)) return true;
  if (SELF_SIGHT[u.kind] && SELF_SIGHT[u.kind](u)) return true;
  if (e.senseT > state.t && u.kind === 'lucian') return true;
  if (u.kind === 'hunter' && u.b >= 2) return true;
  if (u.kind === 'ninja') return true; // hits camo himself, never reveals it
  if (u.kind === 'hask' && u.c >= 1 && rdist(e, u) <= stats(u).range) return true; // Tracker's Eye
  if (u.kind === 'hound') { const o = ownerOf(u); return !!(o && o.b >= 1); } // Keen Nose
  return u.kind === 'mc' && wears('antler') && rdist(e, u) <= tune.hero_detect;
}
function addBurn(e) { if (!(e.burnT > 0)) e.burnFor = 0; e.burnT = tune.burn_out; tipOnce('burn'); } // no stacking: it grows while it stays lit
function addPoison(e, dps = tune.poison_dps, time = tune.poison_time) { if (!(e.poisonT > 0) || dps >= e.poisonDps) { e.poisonDps = dps; e.poisonT = time; } tipOnce('poison'); } // the strongest wins
function addHush(e, time = tune.hush_time) { e.hushT = Math.max(e.hushT || 0, time * (ENEMY[e.kind].boss ? tune.hush_boss : 1)); if (e.kind === 'greyback') e.windup = 0; if (ENEMY[e.kind].hunts) e.circleT = 0; tipOnce('hush'); }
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
  [e, dmg] = foeGuard(e, dmg, punct); if (!(dmg > 0)) return;
  e.flash = 0.08; type = bestType(type, e); dmg = resistHit(e, dmg, type, punct); if (punct && e.res.includes('finesse')) tipOnce('puncture');
  if (e.snareT > 0 && state.trapMaster) dmg *= 1 + tune.trap_bonus; // Master Trapper
  if (e.caughtT > 0 && (e.caughtTier >= NUM.hurtEnemy.caughtTier_limit || (e.caughtTier >= NUM.hurtEnemy.caughtTier_limit_2 && SRC && CASSIA_CREW.has(SRC.kind)))) dmg *= 1 + tune.catch_bonus; // Bring 'Em In / Big Game
  if (e.bounty && SRC && SRC.kind === 'cassia' && SRC.c >= NUM.hurtEnemy.c_limit) dmg *= 1 + tune.bounty_hurt; // Dead or Alive
  e.hp -= dmg; afterHit(e, dmg); threadShare(e, dmg);
  if (SRC && SRC.sup && SRC.sup.burn && rng() < SRC.sup.burn) addBurn(e); // Hot Peppers
  if (crit) fx({ type: 'text', x: e.x, y: e.y - 30, s: T.crit, c: '#ffd75a', t: 0.6 });
  if (e.hp <= 0 && e.mode !== 'downed') killEnemy(e);
}
function killEnemy(e) {
  if (!foeDies(e)) return;
  let g = e.woken ? 0 : ENEMY[e.kind].bounty;
  for (const m of state.units) if (m.kind === 'merchant' && m.b >= 1 && m.down <= 0 && rdist(m, e) <= stats(m).range) g += m.b >= 3 ? NUM.killEnemy.g_b3 : 1;
  state.gold += g; state.kills++;
  if (e.haskMark) passMark(e);
  if (SRC && SRC.kind === 'cassia' && SRC.c >= 1) { // Pocket Change grows with the Bounty path; part-coins are saved up
    SRC.purse = (SRC.purse || 0) + tune.pocket_gold * grow(SRC.c - 1, NUM.killEnemy.purse_c);
    const g = Math.floor(SRC.purse); if (g > 0) { SRC.purse -= g; payBounty(SRC, g); } }
  if (e.bounty) collectBounty(e);
  bannerOnKill(e);
  heroKill(e);
  addXp(ENEMY[e.kind].bounty);
  fx({ type: 'text', x: e.x, y: e.y - (isAir(e) ? ALT + 20 : 20), s: '+' + g, c: '#ffd75a', t: 0.8 });
  fx({ type: 'puff', x: e.x, y: e.y, t: 0.4, r: ENEMY[e.kind].r * 1.6 });
  events.push({ type: 'kill', kind: e.kind });
}
function addXp(x) { // battle level: it rises from kills and resets after the battle
  if (state.mcLevel >= HERO.maxLevel) return;
  state.mcXp += x;
  let need;
  while (state.mcLevel < HERO.maxLevel && state.mcXp >= (need = HERO.xpBase + HERO.xpStep * (state.mcLevel - 1))) {
    state.mcXp -= need; state.mcLevel++;
    const mc = heroUnit();
    if (mc) fx({ type: 'text', x: mc.x, y: mc.y - 70, s: T.level + state.mcLevel, c: '#9ee7ff', t: 1.4 });
    sfx.level();
  }
}
function fx(f) { f.max = f.t; state.fx.push(f); }
const heroUnit = () => state.units.find(u => u.kind === 'mc');
