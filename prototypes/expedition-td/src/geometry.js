// PROTOTYPE - NOT FOR PRODUCTION
// ---- Geometry ---------------------------------------------------------------------------
const TOP = 48, BOTTOM = 628; // the playfield between the HUD bars
function makePath(pts) {
  const segs = []; let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], len = Math.hypot(bx - ax, by - ay);
    segs.push({ ax, ay, bx, by, len, start: total }); total += len;
  }
  return { segs, total, pts };
}
function posAt(p, d) {
  d = Math.max(0, Math.min(p.total, d));
  for (const s of p.segs) if (d <= s.start + s.len) {
    const k = (d - s.start) / s.len;
    return { x: s.ax + (s.bx - s.ax) * k, y: s.ay + (s.by - s.ay) * k, dx: s.bx - s.ax, dy: s.by - s.ay };
  }
  const s = p.segs[p.segs.length - 1]; return { x: s.bx, y: s.by, dx: 1, dy: 0 };
}
function nearestOn(p, x, y) {
  let best = { dist: Infinity, d: 0 };
  if (!p) return best;
  for (const s of p.segs) {
    const vx = s.bx - s.ax, vy = s.by - s.ay;
    const k = Math.max(0, Math.min(1, ((x - s.ax) * vx + (y - s.ay) * vy) / (s.len * s.len)));
    const px = s.ax + vx * k, py = s.ay + vy * k, dist = Math.hypot(x - px, y - py);
    if (dist < best.dist) best = { dist, d: s.start + k * s.len };
  }
  return best;
}
function segDist(ax, ay, bx, by, x, y) {
  const vx = bx - ax, vy = by - ay, l2 = vx * vx + vy * vy || 1;
  const k = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / l2));
  return Math.hypot(x - ax - vx * k, y - ay - vy * k);
}
function inPoly(poly, x, y) {
  if (!poly) return false;
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
const inEll = (e, x, y, pad = 1) => !!e && ((x - e.x) / (e.rx * pad)) ** 2 + ((y - e.y) / (e.ry * pad)) ** 2 <= 1;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// Ranges are drawn as flattened ovals (the 2.5D view squashes depth), so range checks use the same oval:
// a point is in range r when it lies inside the drawn ellipse r by r * PERSP.
const PERSP = 0.62;
const rdist = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) / PERSP);
