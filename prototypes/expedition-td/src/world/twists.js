// PROTOTYPE - NOT FOR PRODUCTION
// ---- Stage 6: one twist per campaign map, drawn as placeholder blocks and circles ----------
const TWIST_N = { fireEvery: 2, fireDps: 0.05, snowEvery: 3, snow: 0.25, warm: 80, fog: 0.3, lamp: 115, summer: 0.15, winterFoe: 0.2, winterUnit: 0.15, flash: 20, flashFor: 2, spring: 95, springHeal: 0.04,
  pillar: 110, pillarDmg: 90, crumble: 55, coral: 90, bell: 130, bellHush: 3, gust: 20, gustFor: 4, gustCut: 0.4, shelter: 70, circle: 100, freezeWarn: 3, freezeFor: 5, freezeEvery: 14 };
const tw = () => state.tw || (state.tw = { used: {}, out: {}, ash: {}, burning: [], holes: [], clock: 0, lit: -1, warned: false, spot: -1 });
const twNear = (a, p, r) => Math.hypot(a.x - p.x, (a.y - p.y) / PERSP) <= r;
const pts = list => (list || []).map(([x, y]) => ({ x: gx(x), y: gy(y) }));
const snowing = () => M.twist === 'snow' && state.wave > 0 && state.wave % TWIST_N.snowEvery === 0 && state.phase === 'wave';
const gusting = () => M.twist === 'wind' && state.phase === 'wave' && state.waveT % TWIST_N.gust > TWIST_N.gust - TWIST_N.gustFor;
const lateOpen = () => state.wave > Math.floor(state.waves.length / 2);
function openRoad(ri) { // late roads wait for the second half; closed roads stop being used then
  const late = M.late || [], closes = M.closes || [];
  const open = M.roads.map((r, i) => i).filter(i => lateOpen() ? !closes.includes(i) : !late.includes(i));
  return open.includes(ri) ? ri : open[ri % open.length];
}
function twistMods(u, st) { // what the map does to someone's reach and speed
  if (!M || !M.campaign) return st;
  if (snowing() && !pts(M.fires).some(f => twNear(u, f, TWIST_N.warm))) st.range *= 1 - TWIST_N.snow;
  if (M.twist === 'fog' && !pts(M.lamps).some((l, i) => !tw().out[i] && twNear(u, l, TWIST_N.lamp))) st.range *= 1 - TWIST_N.fog;
  if (gusting() && !pts(M.shelters).some(s => twNear(u, s, TWIST_N.shelter))) st.range *= 1 - TWIST_N.gustCut;
  if (M.twist === 'solstice' && u.y > gy(4.5) && st.rate) st.rate *= 1 - TWIST_N.winterUnit;
  if (u.frozenT > state.t && st.rate) st.rate *= 0.001;
  return st;
}
function tickTwist(dt) {
  if (!M.campaign || state.phase !== 'wave') return;
  const T_ = tw(), foes = state.enemies.filter(e => e.hp > 0), N = TWIST_N;
  if (M.twist === 'fire') for (const i of T_.burning) { const p = pts(M.patches)[i]; for (const u of state.units) if (u.down <= 0 && twNear(u, p, 46)) hurtUnit(u, stats(u).maxhp * N.fireDps * dt); }
  if (M.twist === 'solstice') for (const e of foes) { if (e.mode !== 'walk') continue; if (e.y < gy(4.5)) e.d += FOE_NUM[e.kind][1] * N.summer * dt; else { e.slowT = Math.max(e.slowT, 0.1); e.slowK = Math.max(e.slowK, N.winterFoe); } }
  if (M.twist === 'fog') pts(M.lamps).forEach((l, i) => { if (!T_.out[i] && foes.some(e => !isAir(e) && twNear(e, l, 30))) { T_.out[i] = true; say(T.lamp_out, 2); } });
  if (M.twist === 'light' && state.waveT % N.flash < N.flashFor) for (const e of foes) e.markT = Math.max(e.markT, 0.3);
  if (M.twist === 'spring') { const p = pts([M.spring])[0];
    for (const u of state.units) if (u.down <= 0 && twNear(u, p, N.spring)) u.hp = Math.min(stats(u).maxhp, u.hp + stats(u).maxhp * N.springHeal * dt);
    if (!state.units.some(u => u.down <= 0 && twNear(u, p, 60))) for (const e of foes) if (twNear(e, p, N.spring)) e.hp = Math.min(e.maxhp, e.hp + e.maxhp * N.springHeal * dt); }
  if (M.twist === 'coral') { const c = coralSpot(); for (const e of foes) e.onCoral = twNear(e, c, N.coral); }
  if (M.twist === 'freeze') { const k = state.waveT % N.freezeEvery, i = Math.floor(state.waveT / N.freezeEvery) % M.circles.length;
    if (k > 6 && k < 6 + N.freezeWarn) { T_.lit = i; T_.warned = true; }
    else if (T_.warned && k >= 6 + N.freezeWarn) { T_.warned = false; const p = pts(M.circles)[T_.lit]; for (const u of state.units) if (twNear(u, p, N.circle)) u.frozenT = state.t + N.freezeFor; T_.lit = -1; } }
}
const coralSpot = (w = state.wave) => { const p = M.roadPaths[w % M.roadPaths.length], q = posAt(p, p.total * (0.3 + 0.4 * ((w * 7) % 10) / 10)); return { x: q.x, y: q.y }; };
const crumbleSpot = w => { let s = 1234 + w * 977; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const st = state.units.filter(u => u.down <= 0); if (st.length && r() < 0.6) { const u = st[Math.floor(r() * st.length)]; return { x: u.x, y: u.y }; } return { x: 200 + r() * 800, y: TOP + 60 + r() * 450 }; };
function twistWaveStart() {
  if (!M.campaign) return;
  const T_ = tw(); T_.used = {};
  if (M.twist === 'crumble') { if (T_.next) { T_.holes.push(T_.next); clearHole(T_.next); } T_.next = crumbleSpot(state.wave); }
  if (M.twist === 'fire' && state.wave % TWIST_N.fireEvery === 0) {
    const free = M.patches.map((p, i) => i).filter(i => !T_.ash[i]);
    if (free.length) T_.burning = [free[state.wave % free.length]];
  }
  if (M.late && state.wave === Math.floor(state.waves.length / 2)) say(T.ground_shakes, 4);
  if (M.twist === 'tower' && state.wave === Math.floor(state.waves.length / 2) + 1) { say(T.tower_falls, 4); M.hills.push({ x: gx(5), y: gy(2), rx: 70, ry: 36 }); }
}
function twistWaveEnd() {
  if (!M.campaign) return;
  const T_ = tw();
  for (const i of T_.burning) T_.ash[i] = true; T_.burning = []; T_.out = {}; T_.lit = -1; T_.warned = false;
}
function clearHole(h) { // anyone standing on broken ground is moved to the nearest free spot
  for (const u of state.units) {
    if (u.pet || Math.hypot(u.x - h.x, u.y - h.y) > TWIST_N.crumble) continue;
    for (let r = 60; r < 320; r += 14) { let moved = false; for (let a = 0; a < 16; a++) { const x = h.x + Math.cos(a) * r, y = h.y + Math.sin(a) * r; if (!spotProblem(x, y, u)) { u.x = x; u.y = y; u.high = onHill(x, y); moved = true; break; } } if (moved) break; }
  }
  updateBonds();
}
function twistClick(x, y) { // pillars and bells are clicked, once per wave
  if (!M.campaign || state.placing) return false;
  const list = M.twist === 'pillars' ? pts(M.pillars) : M.twist === 'bells' ? pts(M.bells) : [];
  const i = list.findIndex(p => Math.hypot(p.x - x, p.y - 20 - y) < 32);
  if (i < 0) return false;
  const T_ = tw(), p = list[i], most = M.twist === 'pillars' && ruinEngineer() ? 2 : 1;
  if (state.phase !== 'wave') { say(T.in_wave_only, 2); return true; }
  if ((T_.used[i] || 0) >= most) { say(T.used_up, 2); return true; }
  T_.used[i] = (T_.used[i] || 0) + 1;
  const foes = state.enemies.filter(e => e.hp > 0 && twNear(e, p, M.twist === 'bells' ? TWIST_N.bell : TWIST_N.pillar));
  const was = SRC; SRC = null;
  for (const e of foes) if (M.twist === 'bells') e.hushT = Math.max(e.hushT || 0, TWIST_N.bellHush); else hurtEnemy(e, TWIST_N.pillarDmg * (1 + state.wave / 10), false, 'artifice');
  SRC = was;
  fx({ type: 'ring', x: p.x, y: p.y, r: M.twist === 'bells' ? TWIST_N.bell : TWIST_N.pillar, t: 0.5, c: '#ffe98a', fill: true }); sfx.up();
  return true;
}
function drawTwist() {
  if (!M.campaign) return;
  const T_ = tw(), oval = (p, r, fill, line) => { ctx.beginPath(); ctx.ellipse(p.x, p.y, r, r * PERSP, 0, 0, 7); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (line) { ctx.strokeStyle = line; ctx.lineWidth = 2; ctx.stroke(); } };
  const dot = (p, c, label) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(p.x, p.y - 20, 13, 0, 7); ctx.fill(); ctx.fillStyle = '#3a2f20'; ctx.fillRect(p.x - 3, p.y - 10, 6, 14); text(label, p.x, p.y + 16, 10, '#fff', 'center', true); };
  ctx.save();
  for (const b of M.blocks) { ctx.fillStyle = '#2f4a34'; ctx.fillRect(b.x - b.r, b.y - b.r * 1.6, b.r * 2, b.r * 1.8); ctx.fillStyle = '#44624a'; ctx.fillRect(b.x - b.r, b.y - b.r * 1.9, b.r * 2, b.r * 0.4); }
  if (M.patches) pts(M.patches).forEach((p, i) => { oval(p, 46, T_.ash[i] ? '#4a4640' : T_.burning.includes(i) ? '#e8702a' : '#e2c04a'); if (T_.burning.includes(i)) text(T.fire, p.x, p.y, 11, '#fff', 'center', true); });
  pts(M.fires).forEach(f => { oval(f, TWIST_N.warm, 'rgba(255,150,60,0.16)'); dot(f, '#ff9a3a', 'Warm spot'); });
  pts(M.lamps).forEach((l, i) => { if (!T_.out[i]) oval(l, TWIST_N.lamp, 'rgba(255,230,140,0.13)'); dot(l, T_.out[i] ? '#555' : '#ffe98a', T.lamp_word); });
  pts(M.shelters).forEach(s => { ctx.fillStyle = '#777b84'; ctx.fillRect(s.x - 30, s.y - 26, 60, 26); });
  if (M.spring) { const p = pts([M.spring])[0]; oval(p, TWIST_N.spring, 'rgba(90,200,220,0.2)', '#8fe0f0'); oval(p, 26, '#4fa8c8'); }
  pts(M.pillars).forEach((p, i) => dot(p, T_.used[i] ? '#8a8060' : '#ffe98a', T.pillar_word));
  pts(M.bells).forEach((p, i) => dot(p, T_.used[i] ? '#8a7040' : '#e0b34a', T.bell_word));
  for (const h of T_.holes) oval(h, TWIST_N.crumble, '#1c1410');
  if (M.twist === 'crumble' && T_.next) oval(T_.next, TWIST_N.crumble, null, '#ff3a2a');
  if (M.twist === 'coral') { oval(coralSpot(state.phase === 'wave' ? state.wave : state.wave + 1), TWIST_N.coral, 'rgba(255,120,180,0.25)', state.phase === 'wave' ? '#ff8ac0' : '#ff3a2a'); }
  if (M.twist === 'freeze') pts(M.circles).forEach((p, i) => oval(p, TWIST_N.circle, T_.lit === i ? 'rgba(120,180,255,0.35)' : null, T_.lit === i ? '#ff3a2a' : '#b8c8e0'));
  if (M.twist === 'solstice') { ctx.fillStyle = 'rgba(235,245,255,0.28)'; ctx.fillRect(0, gy(4.5), W, BOTTOM - gy(4.5)); }
  if (M.twist === 'fog') { ctx.fillStyle = 'rgba(200,210,215,0.14)'; ctx.fillRect(0, TOP, W, BOTTOM - TOP); }
  if (snowing() || gusting()) { ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(0, TOP, W, BOTTOM - TOP); text(snowing() ? 'SNOWSTORM: range is 25% shorter. People inside a campfire circle stay warm.' : T.gust, W / 2, TOP + 24, 16, '#203040', 'center', true); }
  if (snowing()) for (const u of state.units) if (!pts(M.fires).some(f => twNear(u, f, TWIST_N.warm))) text('cold', u.x, u.y - 68, 13, '#d8f0ff', 'center', true);
  if (M.twist === 'snow' && state.phase === 'build' && (state.wave + 1) % TWIST_N.snowEvery === 0) text('A snowstorm comes with the next wave. Stand by the fires.', W / 2, TOP + 56, 16, '#eaf6ff', 'center', true);
  ctx.restore();
}
killEnemy = (orig => e => { // Shipwreck Row: what dies on glowing coral gets up once
  if (M.twist === 'coral' && e.onCoral && !e.rose && !e.d_boss && FOE_NUM[e.kind][5] < 30) { e.rose = true; e.hp = e.maxhp * 0.5; fx({ type: 'text', x: e.x, y: e.y - 30, s: T.it_rises, c: '#ff8ac0', t: 1 }); return; }
  return orig(e);
})(killEnemy);
stats = (orig => u => twistMods(u, orig(u)))(stats);
spotProblem = (orig => (x, y, ignore) => {
  if (M.campaign) {
    if (M.blocks.some(b => Math.hypot(b.x - x, b.y - 10 - y) < b.r + 8)) return T.blocked_tree_or_rock;
    if (state.tw && state.tw.holes.some(h => twNear({ x, y }, h, TWIST_N.crumble))) return T.blocked_cliffs;
  }
  return orig(x, y, ignore);
})(spotProblem);
hasLos = (orig => (u, tx, ty) => orig(u, tx, ty) && !(M.campaign && !u.high && M.blocks.some(b => segDist(u.x, u.y - 30, tx, ty, b.x, b.y - 26) < b.r - 6)))(hasLos);
spawn = (orig => (kind, ri = 0) => orig(kind, openRoad(ri)))(spawn);
spawn = (orig => (kind, ri = 0) => { // a boss's early visit is a weaker one; the last wave is the real test
  const e = orig(kind, ri);
  if (M.campaign && e && ENEMY[kind].boss && state.wave < state.waves.length) e.hp = e.maxhp = e.maxhp * 0.35;
  return e;
})(spawn);
