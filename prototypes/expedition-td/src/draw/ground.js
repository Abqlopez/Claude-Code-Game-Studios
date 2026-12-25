// PROTOTYPE - NOT FOR PRODUCTION
// ---- Drawing: ground --------------------------------------------------------------------
function drawGround() {
  if (!groundCache) {
    groundCache = document.createElement('canvas'); groundCache.width = W * 2; groundCache.height = H * 2;
    const g = groundCache.getContext('2d'); g.scale(2, 2); paintGround(g);
  }
  ctx.drawImage(groundCache, 0, 0, W, H);
}
function paintGround(g) {
  const grd = g.createLinearGradient(0, TOP, 0, BOTTOM); // farther is lighter: the 2.5D haze
  grd.addColorStop(0, M.grass[0]); grd.addColorStop(1, M.grass[1]);
  g.fillStyle = grd; g.fillRect(0, TOP, W, BOTTOM - TOP);
  let s = 7 + mapIndex; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 520; i++) {
    const x = r() * W, y = TOP + r() * (BOTTOM - TOP);
    g.strokeStyle = `rgba(40,70,25,${0.25 + r() * 0.3})`; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x - 2, y - 4 - r() * 3); g.moveTo(x, y); g.lineTo(x + 2, y - 4 - r() * 3); g.stroke();
  }
  const strokeLine = (pts, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
  if (M.tide) { // the flats: wet sand that floods, and the sea below
    g.fillStyle = '#c9b98a'; g.beginPath(); g.ellipse(M.tide.x, M.tide.y, M.tide.rx, M.tide.ry, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(120,100,60,0.5)'; g.lineWidth = 1.5;
    for (let i = 0; i < 30; i++) { const x = M.tide.x - M.tide.rx + r() * M.tide.rx * 2, y = M.tide.y - M.tide.ry + r() * M.tide.ry * 2; if (inEll(M.tide, x, y)) { g.beginPath(); g.moveTo(x - 8, y); g.quadraticCurveTo(x, y - 3, x + 8, y); g.stroke(); } }
  }
  if (M.sea) {
    g.fillStyle = '#d8c896'; g.fillRect(0, M.sea - 14, W, 14);
    const sg = g.createLinearGradient(0, M.sea, 0, BOTTOM); sg.addColorStop(0, '#4f8fb5'); sg.addColorStop(1, '#2d5f86');
    g.fillStyle = sg; g.fillRect(0, M.sea, W, BOTTOM - M.sea);
  }
  for (const h of M.hills) {
    g.fillStyle = 'rgba(30,50,20,0.35)'; g.beginPath(); g.ellipse(h.x + 6, h.y + 12, h.rx, h.ry, 0, 0, 7); g.fill();
    g.fillStyle = '#4f7434'; g.beginPath(); g.ellipse(h.x, h.y + 8, h.rx, h.ry, 0, 0, 7); g.fill();
    const hg = g.createRadialGradient(h.x - h.rx * 0.3, h.y - h.ry * 0.5, 4, h.x, h.y, h.rx);
    hg.addColorStop(0, '#b9d48a'); hg.addColorStop(1, '#79a052');
    g.fillStyle = hg; g.beginPath(); g.ellipse(h.x, h.y, h.rx, h.ry, 0, 0, 7); g.fill();
  }
  if (M.cliff) {
    g.fillStyle = '#5c5850'; g.beginPath(); M.cliff.forEach(([x, y], i) => i ? g.lineTo(x, y + 18) : g.moveTo(x, y + 18)); g.closePath(); g.fill();
    g.fillStyle = '#8d877a'; g.beginPath(); M.cliff.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill();
    g.strokeStyle = '#4a463f'; g.lineWidth = 2;
    const xs = M.cliff.map(p => p[0]), ys = M.cliff.map(p => p[1]);
    for (let i = 0; i < 16; i++) { const x = Math.min(...xs) + r() * (Math.max(...xs) - Math.min(...xs)), y = Math.min(...ys) + r() * (Math.max(...ys) - Math.min(...ys)); if (inPoly(M.cliff, x, y)) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10 + r() * 14, y + 4 + r() * 6); g.stroke(); } }
  }
  if (M.river) { strokeLine(M.river, 60, '#6e6a45'); strokeLine(M.river, 48, '#3d78a0'); strokeLine(M.river, 22, '#5596bd'); }
  if (M.vpath) { strokeLine(M.vpath, 12, '#a9956a'); g.setLineDash([2, 10]); strokeLine(M.vpath, 3, '#c7b48a'); g.setLineDash([]); }
  for (const rd of M.roads) strokeLine(rd, 50, '#6b5636');
  for (const rd of M.roads) strokeLine(rd, 42, '#b59a68');
  for (const rd of M.roads) strokeLine(rd, 14, 'rgba(210,190,140,0.5)');
  if (M.mud) {
    g.fillStyle = 'rgba(80,55,30,0.85)'; g.beginPath(); g.ellipse(M.mud.x, M.mud.y, M.mud.rx, M.mud.ry, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(120,90,55,0.7)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(M.mud.x - M.mud.rx * 0.6 + r() * M.mud.rx * 1.2, M.mud.y - M.mud.ry * 0.6 + r() * M.mud.ry * 1.2, 6, 3, 0, 0, 7); g.fill(); }
  }
  for (const [bx, by, len, w] of M.bridges) {
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(bx - len / 2 + 4, by - w / 2 + 6, len, w);
    g.fillStyle = '#8a6238'; g.fillRect(bx - len / 2, by - w / 2, len, w);
    g.strokeStyle = '#5e4024'; g.lineWidth = 1.5;
    for (let x = bx - len / 2; x < bx + len / 2; x += 6) { g.beginPath(); g.moveTo(x, by - w / 2); g.lineTo(x, by + w / 2); g.stroke(); }
    g.fillStyle = '#5e4024'; g.fillRect(bx - len / 2, by - w / 2 - 4, len, 4); g.fillRect(bx - len / 2, by + w / 2, len, 4);
  }
  g.fillStyle = '#c4b062'; g.fillRect(1160, 380, 100, 60);
  g.strokeStyle = '#9c8a45'; for (let y = 384; y < 440; y += 7) { g.beginPath(); g.moveTo(1162, y); g.lineTo(1258, y); g.stroke(); }
  for (const rd of M.roads) { // a dark forest edge where each road enters
    const [x0, y0] = rd[0], ex = Math.max(8, Math.min(W - 160, x0)), ey = Math.max(TOP + 8, Math.min(BOTTOM - 8, y0));
    const horiz = x0 < 0;
    for (let i = -4; i <= 4; i++) { if (Math.abs(i) < 2) continue; g.fillStyle = '#2f4a25'; g.beginPath(); g.ellipse(ex + (horiz ? 0 : i * 22), ey + (horiz ? i * 22 : 0), 22, 16, 0, 0, 7); g.fill(); }
  }
}
