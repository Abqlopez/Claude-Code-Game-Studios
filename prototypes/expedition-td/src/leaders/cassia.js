// PROTOTYPE - NOT FOR PRODUCTION
// ---- v9: Cassia, Catchpole, Arbalist ----------------------------------------------------
function payBounty(u, g) { // all her gold goes through here: one flat cap per wave
  g = Math.min(g, tune.bounty_cap - state.bountyPaid); if (!(g > 0)) return 0;
  state.bountyPaid += g; state.gold += g; return g;
}
const cassiaUp = need => state.units.find(u => u.kind === 'cassia' && u.down <= 0 && (u.c || 0) >= need);
const ELITE = new Proxy({}, { get: (_, k) => ENEMY[k] && (ENEMY[k].boss ? 5 : ENEMY[k].elite ? 2 : undefined) }); // the file loads before the enemy table // who counts as an elite, and what their bounty is worth
function postBounties(u, dt) {
  if (u.c < 2) return;
  const seen = state.enemies.filter(e => e.hp > 0 && !hidden(e) && e.mode !== 'gather' && !camo(e));
  if (u.c >= 3) for (const e of seen) if (ELITE[e.kind]) e.bounty = true; // Dead or Alive: elites and bosses always
  const posted = state.enemies.filter(e => e.bounty && e.hp > 0 && !ELITE[e.kind]).length, lim = u.c >= 4 ? NUM.postBounties.lim_c4 : 1;
  u.postCd = (u.postCd || 0) - dt;
  if (u.postCd > 0 || posted >= lim) return;
  const t = seen.filter(e => !e.bounty).sort((p, q) => q.hp - p.hp)[0];
  if (t) { t.bounty = true; u.postCd = tune.bounty_repost; tipOnce('bounty'); fx({ type: 'text', x: t.x, y: aimY(t) - 40, s: T.wanted, c: '#ffd75a', t: 0.8 }); }
}
function collectBounty(e) { // any tower's kill counts
  const u = cassiaUp(2); if (!u) return;
  const g = payBounty(u, Math.round(tune.bounty_gold * (ELITE[e.kind] || 1) * (u.c >= 5 ? NUM.collectBounty.payBounty_c5 : 1)));
  fx({ type: 'text', x: e.x, y: aimY(e) - 44, s: g > 0 ? T.bounty(g) : T.bounty_wave_cap, c: '#ffe28a', t: 1 }); if (g > 0) sfx.gold();
  if (u.c >= 5) u.collected = (u.collected || 0) + 1; // Most Wanted: for the rest of the battle
  if (u.c >= 4) { for (const v of state.units) if (v.down <= 0 && rdist(v, u) <= tune.aura_range) v.rushT = NUM.collectBounty.rushT; fx({ type: 'ring', x: u.x, y: u.y, r: tune.aura_range, t: 0.4, c: '#ffd75a' }); }
}
function groundFlyer(e, forever) { // Net Bolt: down where its shadow is; Full Arsenal: it walks from now on
  if (forever) { const n = nearestRoad(e.x, e.y); e.ri = n.ri; e.d = n.d; e.mode = 'join'; e.grounded = true; }
  else e.groundT = tune.net_time;
  tipOnce('ground'); fx({ type: 'text', x: e.x, y: e.y - 40, s: forever ? T.grounded : T.netted, c: '#bfe6ff', t: 0.9 });
}
function blast(x, y, r, dmg, sunder) {
  for (const e of state.enemies) if (e.hp > 0 && !hidden(e) && !camo(e) && e.mode !== 'gather' && !isAir(e) && Math.hypot(e.x - x, (e.y - y) / PERSP) <= r) {
    if (sunder) { e.sunderT = Math.max(e.sunderT, tune.sunder_time); if (e.res.length) tipOnce('sunder'); }
    hurtEnemy(e, dmg, false, 'artifice');
  }
  fx({ type: 'ring', x, y, r, t: 0.35, c: '#ffb060', fill: true });
}
function blastHit(s, e) { // a blast bolt lands
  const u = s.src; blast(e.x, e.y, s.blast, s.bdmg, u.b >= 4); sfx.slam();
  if (u.b >= 5 && !s.payload) for (let i = 0; i < NUM.blastHit.i_limit; i++) { const a = i * NUM.blastHit.a + state.t; blast(e.x + Math.cos(a) * NUM.blastHit.blast, e.y + Math.sin(a) * NUM.blastHit.blast_2 * PERSP, s.blast * NUM.blastHit.blast_3, s.bdmg * NUM.blastHit.blast_4, true); }
}
const tricks = u => grow(u.b - 1, GOLDEN.cassiaTricks); // golden rule: trick bolts fire more often at every tier
function cassiaSpecials(u, st, foes, dt) {
  postBounties(u, dt);
  if (!foes.length && u.cd < -st.reload) u.mag = st.mag; // quiet moment: top up
  if (u.b >= 1 && (u.flareCd = (u.flareCd || NUM.cassiaSpecials.flareCd) - dt) <= 0) { // Flare Bolt; the Bolt Belt aims it at Hidden enemies herself
    const sneak = u.b >= 4 && state.enemies.find(e => e.hp > 0 && camo(e) && rdist(e, u) <= st.range);
    if (foes.length || sneak) { const t = sneak || foes[0]; u.flareCd = (u.b >= 4 ? tune.flare_every / 2 : tune.flare_every) / tricks(u); state.flares.push({ x: t.x, y: t.y, r: tune.flare_radius, t: tune.flare_time }); sfx.whoosh(); }
  }
  if (u.b >= 2 && (u.netCd = (u.netCd || 1) - dt) <= 0) {
    const t = foes.filter(isAir).sort((p, q) => progress(q) - progress(p))[0];
    if (t) { u.netCd = (u.b >= 4 ? tune.net_every * NUM.cassiaSpecials.netCd_b4 : tune.net_every) / tricks(u); shoot(u, t, 'net', st.dmg, { netDown: true }); sfx.shot(); }
  }
}
function cassiaShoot(u, st, foes, mul) { // one bolt; sets her own cooldown: a short gap in a burst, a long one to reload
  const inBurst = u.mag > 0 && u.mag < st.mag;
  if (u.a >= 4 && inBurst && u.last && u.last.hp <= 0) u.fastReload = true; // Fan the Line
  if (!(u.mag > 0)) u.mag = st.mag;
  if (u.c >= 3) foes.sort((p, q) => !!q.bounty - !!p.bounty); // Dead or Alive: the money first (stable sort keeps the rest)
  u.shotN = (u.shotN || 0) + 1;
  const e = u.a >= 4 ? foes[u.shotN % Math.min(NUM.cassiaShoot.e_a4, foes.length)] : foes[0]; u.last = e;
  const armored = (e.res).includes('finesse') && !(e.sunderT > 0);
  const every = u.b >= 4 && armored ? 1 : Math.max(1, Math.round((u.b >= 4 ? tune.blast_shots / 2 : tune.blast_shots) / tricks(u)));
  if (u.payload && !isAir(e)) { u.payload = false; shoot(u, e, 'blast', 0, { blast: tune.payload_radius, bdmg: st.dmg * tune.payload_mul, payload: true }); fx({ type: 'text', x: u.x, y: u.y - 70, s: T.payload, c: '#ffb060', t: 0.9 }); }
  else if (u.b >= 3 && !isAir(e) && u.shotN % every === 0) shoot(u, e, 'blast', 0, { blast: tune.blast_radius, bdmg: st.dmg * tune.blast_mul });
  else shoot(u, e, 'bolt2', st.dmg, { suppress: u.a >= 3, through: tune.cassia_pierce });
  sfx.shot(); u.mag--;
  if (u.mag <= 0) {
    u.bursts = (u.bursts || 0) + 1; if (u.b >= 5 && u.bursts % tune.payload_bursts === 0) u.payload = true;
    u.cd = st.reload * (u.fastReload ? NUM.cassiaShoot.cd : 1) / mul; u.fastReload = false;
  } else u.cd = tune.cassia_gap / mul;
}
function suppress(e, u) { // Suppressing Fire
  const big = u.a >= 5; e.slowK = Math.max(e.slowT > 0 ? e.slowK : 0, tune.suppress_slow + (big ? NUM.suppress.slowK : 0)); e.slowT = Math.max(e.slowT, 1);
  e.supN = state.t - (e.supT || -9) < NUM.suppress.t_limit ? (e.supN || 0) + 1 : 1; e.supT = state.t;
  if (e.kind !== 'greyback' && e.supN >= tune.suppress_hits - (big ? 1 : 0)) { e.supN = 0; e.staggerT = tune.stagger_time; tipOnce('stagger'); }
}
function catchpoleSpecials(u, dt) {
  u.catchCd = (u.catchCd || NUM.catchpoleSpecials.catchCd) - dt; u.tossCd = (u.tossCd || NUM.catchpoleSpecials.tossCd) - dt;
  if (u.a < 2 && u.b < 4) return;
  const near = enemiesInRange(u, stats(u).range, false).filter(e => e.kind !== 'greyback' && (e.mode === 'walk' || e.mode === 'attack'));
  if (u.a >= 2 && u.catchCd <= 0) { // Collar; Big Game: elites too, for less time
    const t = near.filter(e => !(e.caughtT > 0) && (u.a >= 4 || !ELITE[e.kind])).sort((p, q) => q.hp - p.hp)[0];
    if (t) { u.catchCd = tune.catch_every; t.caughtT = tune.catch_time * (ELITE[t.kind] ? NUM.catchpoleSpecials.caughtT : 1); t.caughtTier = u.a; t.catcher = u; tipOnce('caught'); fx({ type: 'text', x: t.x, y: t.y - 38, s: T.caught, c: '#ffcf8a', t: 0.8 }); sfx.hit(); }
  }
  if (u.b >= 4 && u.tossCd <= 0) { // Toss: the one furthest along goes back down the path
    const t = near.filter(e => e.mode === 'walk').sort((p, q) => progress(q) - progress(p))[0];
    if (t) { u.tossCd = tune.toss_every; t.d = Math.max(0, t.d - tune.toss_dist); t.blockedBy = null; t.caughtT = 0; fx({ type: 'puff', x: t.x, y: t.y, t: 0.4, r: 26 }); fx({ type: 'text', x: t.x, y: t.y - 38, s: T.tossed, c: '#ffcf8a', t: 0.8 }); sfx.strike(); }
  }
}
function arbalistShoot(u, st, foes) {
  u.shotN = (u.shotN || 0) + 1; let e = foes[0], d = st.dmg;
  if (u.b >= 4) { // Overwatch: whoever is hitting a tower near him goes first
    const t = foes.find(x => [x.blockedBy, x.mode === 'attack' ? x.target : null].some(v => v && v.down <= 0 && rdist(v, u) <= tune.aura_range)); if (t) { e = t; d *= NUM.arbalistShoot.d; }
  }
  if (u.a >= 2 && (e.res).includes('finesse')) d *= tune.arbalist_armor;
  const siege = u.a >= 4 && u.shotN % 4 === 0, pin = u.a >= 3 && !siege && u.shotN % 3 === 0;
  shoot(u, e, 'snipe', d * (siege ? NUM.arbalistShoot.shoot : 1), { punct: st.punct, pin, siege }); (siege ? sfx.strike : sfx.shot)();
}
const lowBlow = e => e.lowT > 0 ? NUM.lowBlow.amount : 1; // Catchpole Brawl 3: it hits towers softer
