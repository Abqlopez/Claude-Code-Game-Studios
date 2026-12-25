// PROTOTYPE - NOT FOR PRODUCTION
// ---- Map select -------------------------------------------------------------------------
let mapSel = 0, testSquad = Number(params.get('test')) || 0; // L on the map screen: leader test squad
const MAP_NEW = { x: 340, y: 576, w: 290, h: 38 }, MAP_BUILD = { x: 650, y: 576, w: 290, h: 38 };
function mapClick(c) { if (inR(MAP_NEW, c.x, c.y)) openCreate(); else if (inR(MAP_BUILD, c.x, c.y)) openHero('maps'); }
const MAP_SQUAD = { x: 24, y: 40, w: 300, h: 50 };
const MAP_ATLAS = { x: 956, y: 40, w: 300, h: 50 };
function drawMapHeroButtons() { panelBox(MAP_ATLAS, true, true); text(T.all_maps, MAP_ATLAS.x + 150, MAP_ATLAS.y + 31, 17, '#ffe2a0', 'center', true); panelBox(MAP_SQUAD, true, true); text(T.squad_button, MAP_SQUAD.x + 150, MAP_SQUAD.y + 31, 17, '#ffe2a0', 'center', true); for (const [r, s] of [[MAP_NEW, T.skirmish_new_hero], [MAP_BUILD, T.skirmish_build]]) { panelBox(r, true, false); text(s, r.x + r.w / 2, r.y + 25, 16, '#fff4d8', 'center', true); } }
const cardRect = i => ({ x: 70 + i * 390, y: 170, w: 360, h: 400 });
function drawMapCard(i) {
  const r = cardRect(i), m = MAPS[i], on = i === mapSel;
  ctx.fillStyle = on ? '#4a3a22' : '#2e261c'; ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.strokeStyle = on ? '#ffd75a' : '#7a6a4a'; ctx.lineWidth = on ? 4 : 2; ctx.strokeRect(r.x, r.y, r.w, r.h);
  const mx = r.x + 20, my = r.y + 20, mw = r.w - 40, mh = 190, sx = mw / W, sy = mh / (BOTTOM - TOP);
  ctx.fillStyle = m.grass[1]; ctx.fillRect(mx, my, mw, mh);
  const P = ([x, y]) => [mx + Math.max(0, Math.min(W, x)) * sx, my + (Math.max(TOP, Math.min(BOTTOM, y)) - TOP) * sy];
  if (m.tide) { ctx.fillStyle = '#c9b98a'; ctx.beginPath(); ctx.ellipse(mx + m.tide.x * sx, my + (m.tide.y - TOP) * sy, m.tide.rx * sx, m.tide.ry * sy, 0, 0, 7); ctx.fill(); }
  if (m.sea) { ctx.fillStyle = '#3d78a0'; ctx.fillRect(mx, my + (m.sea - TOP) * sy, mw, mh - (m.sea - TOP) * sy); }
  if (m.river) { ctx.strokeStyle = '#3d78a0'; ctx.lineWidth = 5; ctx.beginPath(); m.river.forEach((p, j) => { const [x, y] = P(p); j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); }
  for (const rd of m.roads) { ctx.strokeStyle = '#c9ae78'; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.beginPath(); rd.forEach((p, j) => { const [x, y] = P(p); j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); }
  for (const s of m.stalls || []) { ctx.fillStyle = '#c83a2a'; const [x, y] = P([s.x, s.y]); ctx.fillRect(x - 4, y - 4, 8, 8); }
  text(`${i + 1}  ${m.name}`, r.x + r.w / 2, r.y + 250, 24, '#ffe2a0', 'center', true);
  m.blurb.forEach((b, j) => text(b, r.x + r.w / 2, r.y + 290 + j * 30, 17, j === 1 ? '#bff0a0' : '#f2ead2'));
}
