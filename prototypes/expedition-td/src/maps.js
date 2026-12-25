// PROTOTYPE - NOT FOR PRODUCTION
let mapIndex = 0, M = null, PROPS = [], groundCache = null;
function loadMap(i) {
  mapIndex = i; const m = MAPS[i];
  M = Object.assign({ river: null, bridges: [], cliff: null, hills: [], mud: null, tide: null, sea: 0, stalls: [], vpath: null }, m);
  M.roadPaths = m.roads.map(makePath);
  M.riverPath = m.river ? makePath(m.river) : null;
  M.vPath = m.vpath ? makePath(m.vpath) : null;
  const last = m.roads[0][m.roads[0].length - 1];
  M.gate = { x: last[0] + 8, y: last[1] };
  M.waves = CONFIG.maps_waves[m.id] || campaignWaves(m); M.blocks = M.blocks || [];
  groundCache = null; makeProps();
}
function nearestRoad(x, y) {
  let best = { dist: Infinity, d: 0, ri: 0 };
  M.roadPaths.forEach((p, ri) => { const n = nearestOn(p, x, y); if (n.dist < best.dist) best = { dist: n.dist, d: n.d, ri }; });
  return best;
}
const onHill = (x, y) => M.hills.some(h => inEll(h, x, y));
const inMud = (x, y) => inEll(M.mud, x, y);
const onFlats = (x, y) => inEll(M.tide, x, y);
function makeProps() { // trees and rocks: drawn with the figures, block placement and line of sight
  PROPS = [];
  let s = 3 + mapIndex * 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const ok = (x, y) => nearestRoad(x, y).dist > 40 && nearestOn(M.riverPath, x, y).dist > 40 && !inPoly(M.cliff, x, y)
    && nearestOn(M.vPath, x, y).dist > 20 && !M.hills.some(h => inEll(h, x, y, 1.15)) && !inEll(M.mud, x, y, 1.2)
    && !inEll(M.tide, x, y, 1.05) && (!M.sea || y < M.sea - 20) && x < 1110
    && !M.buildings.some(b => Math.abs(x - b.x) < b.w && Math.abs(y - b.y) < 60) && !M.stalls.some(t => Math.hypot(t.x - x, t.y - y) < 60);
  for (let i = 0; i < 200 && PROPS.length < 26; i++) {
    const x = 40 + r() * 1060, y = TOP + 30 + r() * (BOTTOM - TOP - 40);
    if (ok(x, y) && PROPS.every(p => Math.hypot(p.x - x, p.y - y) > 70)) PROPS.push({ x, y, kind: r() < 0.75 ? 'tree' : 'rock', s: 0.8 + r() * 0.5 });
  }
}

function spotProblem(x, y, ignore) {
  if (x < 18 || x > 1118 || y < TOP + 22 || y > BOTTOM - 8) return T.out_of_bounds;
  if (M.sea && y > M.sea - 6) return T.blocked_deep_water;
  if (nearestOn(M.riverPath, x, y).dist < 30) return T.blocked_deep_water;
  if (inPoly(M.cliff, x, y)) return T.blocked_cliffs;
  for (const b of M.buildings) if (Math.abs(x - b.x) < b.w / 2 + 8 && y < b.y + 10 && y > b.y - b.d - 30) return T.blocked_inside_a_building;
  if (M.stalls.some(t => Math.hypot(t.x - x, t.y - y) < 30)) return T.blocked_a_market_stall;
  if (nearestRoad(x, y).dist < 30) return T.blocked_the_road;
  if (PROPS.some(p => Math.hypot(p.x - x, p.y - y) < 20)) return T.blocked_tree_or_rock;
  if (nearestOn(M.vPath, x, y).dist < 14) return T.blocked_the_villagers_path;
  for (const u of state.units) if (u !== ignore && !u.pet && Math.hypot(u.x - x, u.y - y) < 36) return T.too_close_to_someone;
  return null;
}
function hasLos(u, tx, ty) { // trees and buildings block shots; high ground sees over trees
  const ex = u.x, ey = u.y - 30;
  if (!u.high) for (const p of PROPS) if (p.kind === 'tree' && segDist(ex, ey, tx, ty, p.x, p.y - 22 * p.s) < 12 * p.s) return false;
  for (const b of M.buildings) if (segDist(ex, ey, tx, ty, b.x, b.y - b.h / 2) < b.w / 2 - 6) return false;
  return true;
}
