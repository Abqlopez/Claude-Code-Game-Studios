// PROTOTYPE - NOT FOR PRODUCTION
// ---- Class supports: Bannerman, Camp Cook, Wardweaver, Field Medic, Herbalist -----------
// Two of the same support never stack on one ally: every effect takes the strongest one.
const SUPPORT_KINDS = ['bannerman', 'cook', 'wardweaver', 'medic', 'herbalist'];
const isSupport = k => !!(KINDS[k] && KINDS[k].support);
const tiered = ([base, g], tier) => tier > 0 ? base * grow(tier - 1, g) : 0;
const supportsUp = kind => state.units.filter(u => u.kind === kind && u.down <= 0 && !flooded(u));
const reach = s => stats(s).range * (s.kind === 'bannerman' && s.b >= 4 ? SUP.bannerman.war : 1);
const covering = (list, v) => list.filter(s => s !== v && rdist(s, v) <= reach(s));
const best = (list, f) => list.reduce((m, s) => Math.max(m, f(s)), 0);
const hurtShare = u => u.hp / stats(u).maxhp;
function healUnit(v, n, show = true) {
  if (v.noHealT > 0) return 0;
  const max = stats(v).maxhp; if (v.down > 0 || n <= 0 || v.hp >= max) return Math.max(0, n);
  const over = Math.max(0, v.hp + n - max); v.hp = Math.min(max, v.hp + n);
  if (show) fx({ type: 'heal', x: v.x, y: v.y - 20, t: 0.6 });
  return over;
}
function updateSupports(dt) {
  const on = state.phase === 'wave';
  const up = Object.fromEntries(SUPPORT_KINDS.map(k => [k, on ? supportsUp(k) : []]));
  for (const s of up.wardweaver) wardPulse(s, dt);
  for (const s of up.medic) medicWork(s, dt);
  for (const s of up.herbalist) herbPulse(s, dt);
  for (const s of up.cook) if (s.a >= 2 && (s.rationCd = (s.rationCd === undefined ? SUP.cook.rationsEvery : s.rationCd) - dt) <= 0) { // Rations: food for whoever is worst hurt
    const v = state.units.filter(v => v.down <= 0 && hurtShare(v) < 1).sort((p, q) => hurtShare(p) - hurtShare(q))[0];
    if (v) { s.rationCd = SUP.cook.rationsEvery; healUnit(v, SUP.cook.rations * grow(s.a - 2, SUP.cook.meal[1])); }
  }
  if (!on) state.stations = [];
  else state.stations = state.stations.filter(t => up.medic.some(s => s.id === t.owner));
  for (const v of state.units) {
    const m = v.sup = { range: 0, rate: 0, dmg: 0, cut: 0, burn: 0, last: 0, recharge: 0, echo: false };
    v.tuneT = Math.max(0, (v.tuneT || 0) - dt); v.herbT = Math.max(0, (v.herbT || 0) - dt);
    if (v.wardT > 0 && (v.wardT -= dt) <= 0) { healUnit(v, v.ward); v.ward = 0; } // unused shield turns into health
    if (!on || v.down > 0) { if (!on) v.ward = v.wardT = v.herbT = v.tuneT = 0; continue; }
    const banner = covering(up.bannerman, v);
    m.cut += best(banner, s => s.b < 1 ? 0 : tiered(SUP.bannerman.cut, s.b) + (s.b >= 2 ? Math.min(SUP.bannerman.closeMax, SUP.bannerman.closePer * state.units.filter(a => a !== v && a.down <= 0 && rdist(a, s) <= reach(s)).length) : 0));
    m.dmg += best(banner, s => s.b >= 4 ? SUP.bannerman.warDmg : 0);
    m.last = best(banner, s => s.a >= 4 ? SUP.bannerman.last : 0);
    const cooks = covering(up.cook, v);
    m.range += best(cooks, s => tiered(SUP.cook.range, s.b));
    m.rate += best(cooks, s => s.b >= 2 && (s.b >= 4 || state.waveT <= SUP.cook.coffeeTime) ? SUP.cook.coffee : 0);
    m.burn = best(cooks, s => s.b >= 3 ? SUP.cook.pepper : 0);
    const weavers = covering(up.wardweaver, v);
    m.rate += best(weavers, s => tiered(SUP.wardweaver.rate, s.b) + (s.borrowT > 0 ? 1 : 0));
    m.recharge = best(weavers, s => s.b >= 2 ? SUP.wardweaver.recharge : 0);
    m.echo = weavers.some(s => s.b >= 3);
    if (v.tuneT > 0) { m.dmg += v.tuneK; m.recharge = Math.max(m.recharge, v.tuneFull ? SUP.medic.recharge : 0); }
    const herbs = up.herbalist.filter(s => s !== v && (s.b >= 4 && rdist(s, v) <= reach(s) || v.herbT > 0 && s.id === v.herbBy));
    m.dmg += best(herbs, s => tiered(SUP.herbalist.dmg, s.b));
    m.cut += best(herbs, s => s.b >= 2 ? SUP.herbalist.cut : 0);
    m.rate += best(herbs, s => s.b >= 3 ? SUP.herbalist.rate : 0);
    const station = best(state.stations.filter(t => Math.hypot(t.x - v.x, t.y - v.y) <= SUP.medic.stationR), t => { const s = state.units.find(u => u.id === t.owner); return s ? (s.a ? tiered(SUP.medic.heal, s.a) : SUP.medic.none) : 0; });
    const herbHeal = best(up.herbalist, s => {
      if (!(s.a >= 4 && rdist(s, v) <= reach(s) || v.herbT > 0 && s.id === v.herbBy)) return 0;
      return (s.a ? tiered(SUP.herbalist.heal, s.a) : SUP.herbalist.none) * (s.a >= 3 && hurtShare(v) < SUP.herbalist.hurtAt ? SUP.herbalist.hurtMul : 1);
    });
    healUnit(v, (station + herbHeal) * dt, false);
    if (station + herbHeal > 0 && v.hp < stats(v).maxhp && (v.healFx = (v.healFx || 0) - dt) <= 0) { v.healFx = 1; fx({ type: 'heal', x: v.x, y: v.y - 20, t: 0.6 }); }
    if (isFollower(v.kind) && classLeader(v) === 'wildborn') healUnit(v, stats(v).maxhp * CREW_RULE.wild_regen * dt, false);
    if (m.recharge) for (const k of ['abil', 'abil2', 'manifCd', 'armyCd', 'callCd', 'orderCd', 'silenceCd', 'neverCd', 'starCd', 'danceCd', 'fireCd', 'overCd', 'getinCd', 'turnCd', 'hiveCd', 'chargeCd']) if (v[k] > 0) v[k] -= dt * m.recharge;
  }
}
function wardPulse(s, dt) {
  const D = SUP.wardweaver;
  s.borrowT = Math.max(0, (s.borrowT || 0) - dt);
  if (s.b >= 4 && (s.borrowCd = (s.borrowCd === undefined ? D.borrowEvery : s.borrowCd) - dt) <= 0) { s.borrowCd = D.borrowEvery; s.borrowT = D.borrowTime; fx({ type: 'ring', x: s.x, y: s.y, r: reach(s), t: 0.6, c: '#8fb4ff', fill: true }); sfx.level(); }
  if ((s.wardCd = (s.wardCd || 1) - dt) > 0) return;
  const every = s.a >= 2 ? D.quick : D.every, amount = s.a ? tiered(D.ward, s.a) : D.none;
  const near = state.units.filter(v => v !== s && v.down <= 0 && rdist(v, s) <= reach(s));
  const pick = s.a >= 4 ? near : near.sort((p, q) => hurtShare(p) - hurtShare(q) || (q.engaged || 0) - (p.engaged || 0)).slice(0, 1);
  if (!pick.length) return;
  s.wardCd = every;
  for (const v of pick) if (amount >= (v.ward || 0)) { v.ward = amount; v.wardT = every; v.wardPush = s.a >= 3; }
}
function medicWork(s, dt) {
  const D = SUP.medic, want = s.a >= 3 ? 2 : 1, mine = state.stations.filter(t => t.owner === s.id);
  if (mine.length < want) { // beside whoever has the most company that no station covers yet
    const near = state.units.filter(v => v !== s && v.down <= 0 && rdist(v, s) <= reach(s));
    const open = near.filter(v => !state.stations.some(t => Math.hypot(t.x - v.x, t.y - v.y) <= D.stationR));
    const crowd = v => open.filter(a => Math.hypot(a.x - v.x, a.y - v.y) <= D.stationR).length;
    const at = open.sort((p, q) => crowd(q) - crowd(p))[0];
    if (at) state.stations.push({ x: at.x + 22, y: at.y + 4, owner: s.id });
  }
  if (s.b >= 1 && state.enemies.length && (s.tuneCd = (s.tuneCd || 2) - dt) <= 0) {
    const n = s.b >= 4 ? 3 : s.b >= 3 ? 2 : 1;
    const pick = state.units.filter(v => v !== s && v.down <= 0 && !isSupport(v.kind) && rdist(v, s) <= reach(s)).sort((p, q) => isLeader(q.kind) - isLeader(p.kind) || q.spent - p.spent).slice(0, n);
    if (!pick.length) return;
    s.tuneCd = D.boostEvery;
    for (const v of pick) { v.tuneT = s.b >= 2 ? D.coolTime : D.boostTime; v.tuneK = tiered(D.boost, s.b); v.tuneFull = s.b >= 4; fx({ type: 'text', x: v.x, y: v.y - 60, s: T.tune_up, c: '#d8d8d8', t: 0.8 }); }
  }
}
function herbPulse(s, dt) {
  if ((s.herbCd = (s.herbCd || 0.5) - dt) > 0) return;
  const near = state.units.filter(v => v.down <= 0 && rdist(v, s) <= reach(s) && hurtShare(v) < 1).sort((p, q) => hurtShare(p) - hurtShare(q));
  if (!near.length) return;
  s.herbCd = SUP.herbalist.every;
  const pick = [near[0]];
  if (s.a >= 2) { const o = near.slice(1).sort((p, q) => dist(p, near[0]) - dist(q, near[0]))[0]; if (o) pick.push(o); }
  for (const v of pick) { v.herbT = SUP.herbalist.time; v.herbBy = s.id; }
}
function bannerOnKill(e) { // Bannerman: heals when you kill near the banner
  const D = SUP.bannerman, flags = supportsUp('bannerman').filter(s => rdist(e, s) <= reach(s));
  if (!flags.length) return;
  for (const v of state.units) {
    const near = covering(flags, v); if (!near.length) continue;
    if (v.down > 0) { if (near.some(s => s.a >= 3)) v.down = Math.max(0.01, v.down - D.rise); continue; } // Back on Your Feet
    healUnit(v, best(near, s => (s.a ? tiered(D.heal, s.a) : D.none) * (ELITE[e.kind] && s.a >= 2 ? D.elite : 1)));
  }
}
function cookMeals() { // Camp Cook: a meal at the start of each wave
  for (const u of state.units) u.ward = u.wardT = 0;
  const cooks = supportsUp('cook'); if (!cooks.length) return;
  const D = SUP.cook;
  for (const v of state.units) {
    if (v.down > 0) continue;
    const near = cooks.filter(s => (s.a >= 4 || rdist(s, v) <= reach(s))); if (!near.length) continue;
    const over = healUnit(v, best(near, s => s.a ? tiered(D.meal, s.a) : D.none));
    if (over > 0 && near.some(s => s.a >= 3)) { v.ward = Math.min(over, D.second); v.wardT = 9999; v.wardPush = false; } // Second Helping: extra health for the wave
  }
}
function soak(u, dmg) { // shields take the hit first
  if (!(u.ward > 0)) return dmg;
  const took = Math.min(u.ward, dmg); u.ward -= took;
  if (u.ward <= 0) { u.wardT = 0; if (u.wardPush) for (const e of state.enemies) if (e.hp > 0 && !isAir(e) && rdist(e, u) <= SUP.wardweaver.pushR) pushBack(e, SUP.wardweaver.push); }
  return dmg - took;
}
function lastStand(u, maxhp) {
  if (!u.sup || !u.sup.last || u.hp <= 0 || u.hp >= maxhp * SUP.bannerman.lastAt || state.t - (u.lastAt || -99) < SUP.bannerman.lastCd) return;
  u.lastAt = state.t; healUnit(u, u.sup.last); fx({ type: 'text', x: u.x, y: u.y - 60, s: T.last_stand, c: '#ffe28a', t: 1.2 });
}
const stationFast = u => state.stations.some(t => Math.hypot(t.x - u.x, t.y - u.y) <= SUP.medic.stationR && state.units.some(s => s.id === t.owner && s.a >= 4 && s.down <= 0));
function drawSupports() { // stations and shields, drawn over the people
  for (const t of state.stations) { ctx.fillStyle = '#e8e0c8'; ctx.fillRect(t.x - 8, t.y - 14, 16, 14); ctx.fillStyle = '#c0483a'; ctx.fillRect(t.x - 2, t.y - 12, 4, 10); ctx.fillRect(t.x - 5, t.y - 9, 10, 4); }
  for (const u of state.units) if (u.ward > 0) { ctx.strokeStyle = 'rgba(160,200,255,0.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(u.x, u.y - 24, 20, 30, 0, 0, 7); ctx.stroke(); }
}
