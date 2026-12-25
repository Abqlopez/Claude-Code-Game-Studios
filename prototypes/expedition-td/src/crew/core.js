// PROTOTYPE - NOT FOR PRODUCTION
// ---- Stage 4: one shared system for the newer leaders and followers ----------------------
// Each person is data plus three small functions: stats(u, st) changes the base numbers,
// tick(u, st, foes, dt) runs every step, attack(u, st, foes) runs when the swing is ready.
const CREW = {};
function crew(kind, d) {
  CREW[kind] = d;
  const [, , , dmg, rate, block] = CREW_NUM[kind];
  Object.assign(d, { dmg, rate, block });
  KINDS[kind] = { name: d.name, short: d.short || d.name, role: d.followers ? 'Leader' : 'Follower', cls: d.cls, leader: !!d.followers, follower: !d.followers, followers: d.followers, paths: d.paths, tiers: d.tiers };
  if (d.melee) MELEE.add(kind);
  KIND_TYPE[kind] = d.type;
}
const tiersOf = (u, p) => tierOf(u, p);
function crewStats(u) {
  const d = CREW[u.kind], hg = u.high ? 1 + tune.high_ground_range : 1;
  const st = { range: tune[u.kind + '_range'] * hg, dmg: d.dmg, rate: d.rate, maxhp: tune[u.kind + '_hp'], block: d.block, air: !!d.air, punct: false, aura: false, targets: 1 };
  if (d.stats) d.stats(u, st);
  if (!d.followers) { const L = leaderFor(u); if (L) { st.aura = true; if (d.cls === 'martial') st.dmg *= 1 + tune.martial_buff; if (d.cls === 'ranger') st.range *= 1 + tune.ranger_buff; if (d.cls === 'arcane') st.rate *= 1 + CREW_RULE.arcane_buff; } }
  return st;
}
const classLeader = u => { const L = leaderFor(u); return L ? KINDS[L.kind].cls : null; };
// ---- What a person can do to the field --------------------------------------------------
const isBoss = e => !!ENEMY[e.kind].boss;
const isBig = e => ENEMY[e.kind].r >= 18 || !!ENEMY[e.kind].elite || isBoss(e);
const isSmall = e => ENEMY[e.kind].r <= 13 && !isBoss(e);
const targetable = (u, e, air) => e.hp > 0 && !hidden(e) && e.mode !== 'gather' && !(e.charmT > 0) && (air || !isAir(e)) && (!u || detects(u, e));
const foesAt = (u, x, y, r, air = false) => state.enemies.filter(e => targetable(u, e, air) && Math.hypot(e.x - x, (e.y - y) / PERSP) <= r);
function zap(u, e, dmg, type = dtypeOf(u), punct = false) { const was = SRC; SRC = u; hurtEnemy(e, dmg, false, type, punct); SRC = was; }
function area(u, x, y, r, dmg, type, opt = {}) {
  const hit = foesAt(u, x, y, r, opt.air);
  for (const e of hit) { zap(u, e, dmg, type, opt.punct); if (opt.fn && e.hp > 0) opt.fn(e); }
  fx({ type: 'ring', x, y, r, t: opt.t || 0.25, c: opt.c || '#ffe0a0', fill: !!opt.fill });
  return hit;
}
function chill(e, k, t) { if (ENEMY[e.kind].unshakable) return; e.slowK = Math.max(e.slowT > 0 ? e.slowK : 0, k); e.slowT = Math.max(e.slowT, t); }
function stag(e) { if (isBoss(e)) { if (state.t - (e.stagAt ?? -9) < 5) return; e.stagAt = state.t; } e.staggerT = tune.stagger_time; tipOnce('stagger'); }
function push(e, d) { if (e.mode !== 'walk' || isBoss(e) || ENEMY[e.kind].unshakable) return; e.d = Math.max(0, e.d - d); e.blockedBy = null; }
function hold(e, t) { if (ENEMY[e.kind].unshakable) return; e.snareT = Math.max(e.snareT, isBoss(e) ? t * 0.3 : t); }
function drop(e, t) { if (e.mode === 'fly' && !ENEMY[e.kind].unshakable) e.groundT = Math.max(e.groundT || 0, t); }
const roadNear = (x, y, r) => { const out = []; M.roadPaths.forEach((p, ri) => { for (let d = 40; d < p.total - 20; d += 24) { const q = posAt(p, d); if (Math.hypot(q.x - x, (q.y - y) / PERSP) <= r) out.push({ x: q.x, y: q.y, ri, d }); } }); return out; };
const byProgress = list => list.slice().sort((a, b) => progress(b) - progress(a));
const topHp = list => list.slice().sort((a, b) => b.hp - a.hp)[0];
const crowdSpot = list => list.slice().sort((a, b) => list.filter(o => rdist(o, b) < 60).length - list.filter(o => rdist(o, a) < 60).length)[0];
const every = (u, key, t, dt) => { u[key] = (u[key] ?? t * 0.3) - dt; if (u[key] > 0) return false; u[key] = t; return true; };
const crewNote = (x, y, s, c = '#ffe2a0') => fx({ type: 'text', x, y, s, c, t: 0.9 });
const mates = (u, r, f) => state.units.filter(v => v !== u && v.down <= 0 && rdist(v, u) <= r && (!f || f(v)));
// Patches on the ground that keep working: fire, thorns, honey, craters, fog, spores.
function patch(u, o) { const list = u.zones || (u.zones = []); if (list.length >= (o.cap || 10)) list.shift(); list.push(Object.assign({ t: 4, max: 4, tick: 0 }, o, { max: o.t || 4 })); }
function tickPatches(u, dt) {
  for (const z of u.zones) {
    z.t -= dt; z.tick -= dt;
    if (z.vx) { z.d += z.vx * dt; const p = posAt(M.roadPaths[z.ri], Math.max(0, z.d)); z.x = p.x; z.y = p.y; if (z.d <= 0 || z.d >= M.roadPaths[z.ri].total) { if (z.bounce) z.vx = -z.vx; else z.t = 0; } }
    if (z.tick > 0) continue;
    z.tick = 0.25;
    for (const e of foesAt(z.sees ? null : u, z.x, z.y, z.r, z.air)) {
      if (z.dps) zap(u, e, z.dps * 0.25, z.type, z.punct);
      if (e.hp <= 0) continue;
      if (z.slow) chill(e, z.slow, 0.4);
      if (z.burn) addBurn(e);
      if (z.poison) addPoison(e, z.poison);
      if (z.pull && !isBoss(e) && e.mode === 'walk' && e.ri === z.ri) e.d += (z.d - e.d) * z.pull;
      if (z.swallow && isSmall(e) && !isAir(e)) { zap(u, e, e.hp + 1, null); z.swallow--; }
    }
  }
  u.zones = u.zones.filter(z => z.t > 0);
}
// Walls on the road: ground enemies stop and break them.
function wall(u, ri, d, hp, o = {}) { const p = posAt(M.roadPaths[ri], d); state.walls.push(Object.assign({ owner: u.id, key: o.key || 'wall', ri, d, x: p.x, y: p.y, hp, max: hp }, o)); }
const myWalls = (u, key) => state.walls.filter(w => w.owner === u.id && w.key === (key || 'wall'));
function wallAhead(e) { return !isAir(e) && e.mode === 'walk' && state.walls.find(w => w.ri === e.ri && w.hp > 0 && e.d >= w.d - 16 && e.d <= w.d + 2); }
function tickWalls(dt) {
  for (const w of state.walls) {
    const u = state.units.find(v => v.id === w.owner); if (!u) { w.hp = 0; continue; }
    for (const e of state.enemies) if (e.hp > 0 && wallAhead(e) === w && !(e.staggerT > 0 || e.stun > 0)) {
      w.hp -= foeDps(e) * dt * (isBoss(e) ? 3 : 1);
      if (w.spikes) zap(u, e, w.spikes * dt, w.type || 'might');
    }
    if (w.hp <= 0 && w.boom && !w.gone) { w.gone = true; area(u, w.x, w.y, 80, w.boom, 'artifice', { c: '#ffb060', fill: true }); sfx.slam(); }
  }
  state.walls = state.walls.filter(w => w.hp > 0);
}
// An enemy taken over: it walks back up the road hurting its own side.
function charm(u, e, t, mul = 1) { if (isBoss(e) || isAir(e) || e.mode !== 'walk') return false; e.charmT = t; e.charmMul = mul; e.charmBy = u.id; e.blockedBy = null; crewNote(e.x, e.y - 34, T.turned, '#e6a0ff'); return true; }
function crewStep(e, dt) {
  if (!(e.charmT > 0)) return false;
  e.charmT -= dt;
  const t = state.enemies.filter(o => o !== e && o.hp > 0 && !(o.charmT > 0) && !hidden(o) && !isAir(o) && o.mode !== 'gather' && Math.hypot(o.x - e.x, o.y - e.y) < 70)[0];
  const u = state.units.find(v => v.id === e.charmBy) || null;
  if (t) { e.face = t.x < e.x ? -1 : 1; const was = SRC; SRC = u; hurtEnemy(t, foeDps(e) * e.charmMul * 1.5 * dt); SRC = was; e.hp -= foeDps(t) * dt * 0.5; if (e.hp <= 0) { e.hp = 1; e.charmT = 0; } }
  else { e.d = Math.max(0, e.d - 18 * dt); const p = posAt(M.roadPaths[e.ri], e.d); e.x = p.x; e.y = p.y + e.off; }
  return true;
}
// A shot or beam that is over at once, drawn as a line.
const beam = (a, b, c, w = 2, t = 0.12) => fx({ type: 'beam', x: a.x, y: a.y - 34, x2: b.x, y2: aimY(b), c, w, t });
// Everyone's abilities share the buttons above the panel.
const crewAbil = (id, key, name, o = {}) => Object.assign({ id, name, cd: id + 'Cd', on: id + 'T', crew: true }, o);
function useCrewAbility(u, A) {
  const [cd, time, run] = CREW[u.kind].cast[A.id];
  u[A.cd] = cd; u[A.on] = time; crewNote(u.x, u.y - 76, A.name + '!', '#bfe6ff'); sfx.strike(); run(u, stats(u));
}
function crewAbilities(u) { const d = CREW[u.kind]; return d.abils ? d.abils(u).filter(Boolean) : []; }
function crewUpdate(u, st, foes, dt) { // every step, before attacking
  const d = CREW[u.kind];
  if (d.cast) for (const id in d.cast) { if (u[id + 'Cd'] > 0) u[id + 'Cd'] -= dt; if (u[id + 'T'] > 0) u[id + 'T'] -= dt; }
  if (d.tick) d.tick(u, st, foes, dt);
  if (u.zones) tickPatches(u, dt);
}
function crewAttack(u, st, foes) { const d = CREW[u.kind]; if (d.attack) d.attack(u, st, foes); else { for (const e of foes.slice(0, st.targets)) zap(u, e, st.dmg, d.type, st.punct); fx({ type: 'swing', x: u.x, y: u.y, face: u.face, t: 0.2 }); sfx.hit(); } }
const bolt = (u, e, st, kind, extra) => { shoot(u, e, kind, st.dmg, Object.assign({ punct: st.punct }, extra)); sfx.shot(); };
// Main and second damage types: a hit uses the second one when the main one is resisted.
function secondType(u) {
  const c = u.c || 0;
  if (u.kind === 'ryo') return c >= 3 ? 'arcana' : null;
  if (u.kind === 'brynja') return u.b >= 3 ? 'finesse' : null;
  if (u.kind === 'vanguard') return c >= 3 ? 'finesse' : null;
  const d = CREW[u.kind]; return d && d.type2 ? d.type2(u) : null;
}
function bestType(type, e) {
  if (!SRC || !type || !e.res.includes(type) || !KINDS[SRC.kind]) return type;
  const t = secondType(SRC); return t && !e.res.includes(t) ? t : type;
}
