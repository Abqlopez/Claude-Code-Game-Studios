// PROTOTYPE - NOT FOR PRODUCTION
// Placeholder looks for the newer people: a colored body, a hat and one prop each. Art comes later.
// [body color, head color, hat, prop, size]
const CREW_LOOK = {
  lucian: ['#8a8e96', '#e0c0a0', 'blindfold', 'longbow', 1.05], stalker: ['#4a5a36', '#d8b090', 'hood', 'knife', 0.95], drummer: ['#8a4a3a', '#e0b890', 'cap', 'drum', 1],
  everdean: ['#2a2a32', '#f0cca8', 'short', 'wind', 0.95], groundskeeper: ['#5a6a4a', '#d8b090', 'cap', 'lantern', 1], ghost: ['#c8d0f0', '#e8ecff', 'none', 'ghost', 0.9],
  aldous: ['#3a3060', '#c89878', 'short', 'chains', 1.3], golem: ['#8a8680', '#a8a49c', 'rock', 'fists', 1.45], stormcaller: ['#4a5aa0', '#e9c39c', 'spiky', 'staff', 1],
  morwenna: ['#6a2a5a', '#e0b8a0', 'long', 'threads', 1], marionette: ['#b08050', '#d8a870', 'none', 'blades', 0.95], hexer: ['#4a2a4a', '#c8a090', 'hood', 'doll', 0.95],
  octavia: ['#a05a30', '#e0b080', 'goggles', 'bomb', 1.05], sapper: ['#8a7a40', '#d8a878', 'hardhat', 'pick', 1], cannoneer: ['#5a5a64', '#e0b890', 'hardhat', 'cannon', 1],
  kestrane: ['#b08a40', '#d8c080', 'machine', 'lens', 1.6], stoker: ['#7a3020', '#d8a070', 'mask', 'flame', 1.05], harpooner: ['#406070', '#e0b890', 'cap', 'harpoon', 1],
  rosalind: ['#c060a0', '#f0c8a8', 'long', 'box', 0.95], nutcracker: ['#c03030', '#d8a870', 'tall', 'fists', 1.25], tinkerer: ['#5a7a8a', '#e9c39c', 'goggles', 'wrench', 0.9],
  ottoline: ['#c09020', '#d8d0c0', 'long', 'bees', 1], boarrider: ['#6a5030', '#c89870', 'horns', 'boar', 1.2], sporecaster: ['#6a4a70', '#c8d0a0', 'mushroom', 'spores', 0.95],
  osric: ['#4a3a28', '#c89870', 'antlers', 'claws', 1.3], wolfkin: ['#6a6a70', '#8a8a90', 'ears', 'claws', 1], crowcaller: ['#202028', '#d8b090', 'hood', 'crow', 1],
  wilhelmina: ['#3a6a40', '#e0c0a0', 'long', 'staff', 1.05], treant: ['#5a4020', '#6a8a30', 'leaves', 'fists', 1.55], druid: ['#4a7a50', '#e9c39c', 'leaves', 'staff', 1],
};
function drawCrew(kind, x, y, face, anim, opts) {
  const [body, skin, hat, prop, size] = CREW_LOOK[kind], lead = isLeader(kind), s = size * (opts.scale || 1);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (opts.down) { ctx.rotate(face * 1.35); ctx.globalAlpha = 0.75; }
  if (prop === 'ghost') ctx.globalAlpha = 0.7;
  ctx.scale(face, 1);
  const bob = Math.sin(anim * 3) * (prop === 'ghost' ? 3 : 1.2), t = opts.flash ? '#ffffff' : null;
  shadow(0, 0, 13);
  if (prop === 'boar') { ell(2, -10, 18, 9, '#5a3a2a'); circ(18, -12, 6, '#6a4a3a'); line(21, -8, 25, -13, '#f0e8d8', 2); }
  const up = prop === 'boar' ? -12 : prop === 'ghost' ? -8 + bob : 0;
  if (lead) poly([[-10, -34 + up], [-17, -6 + up], [-6, -9 + up]], '#d8a030');
  if (prop !== 'ghost' && prop !== 'boar') { line(-5, -2, -5, -13, '#2a2420', 5); line(5, -2, 5, -13, '#2a2420', 5); }
  poly([[-11, -8 + up], [11, -8 + up], [8, -34 + bob + up], [-8, -34 + bob + up]], t || body);
  const hy = -42 + bob + up;
  circ(0, hy, 8, t || skin);
  if (hat === 'hood') poly([[-10, hy + 2], [0, hy - 14], [10, hy + 2], [8, hy - 5], [-8, hy - 5]], body);
  if (hat === 'cap') ell(0, hy - 7, 9, 4, body);
  if (hat === 'short') ell(0, hy - 6, 8, 4, '#3a2a20');
  if (hat === 'long') { ell(-3, hy - 3, 9, 8, '#5a3a2a', null); circ(2, hy, 6, t || skin, null); }
  if (hat === 'spiky') for (let i = -2; i < 3; i++) line(i * 3, hy - 6, i * 5, hy - 15, '#e8f0ff', 2);
  if (hat === 'blindfold') line(-8, hy - 1, 8, hy - 1, '#202020', 4);
  if (hat === 'goggles') { circ(3, hy - 2, 3, '#bfe6ff'); circ(-3, hy - 2, 3, '#bfe6ff'); }
  if (hat === 'hardhat') ell(0, hy - 7, 10, 5, '#e8c030');
  if (hat === 'mask') poly([[-6, hy - 4], [7, hy - 4], [6, hy + 6], [-5, hy + 6]], '#4a4a50');
  if (hat === 'tall') poly([[-7, hy - 6], [7, hy - 6], [7, hy - 24], [-7, hy - 24]], '#202028');
  if (hat === 'horns' || hat === 'antlers') { line(-6, hy - 6, -13, hy - 18, '#e8dcc0', 3); line(6, hy - 6, 13, hy - 18, '#e8dcc0', 3); if (hat === 'antlers') { line(-10, hy - 13, -17, hy - 13, '#e8dcc0', 2); line(10, hy - 13, 17, hy - 13, '#e8dcc0', 2); } }
  if (hat === 'ears') { poly([[-8, hy - 4], [-6, hy - 15], [-2, hy - 7]], body); poly([[8, hy - 4], [6, hy - 15], [2, hy - 7]], body); }
  if (hat === 'mushroom') ell(0, hy - 9, 13, 6, '#c05050');
  if (hat === 'leaves') for (let i = -1; i < 2; i++) circ(i * 6, hy - 8, 5, '#5aa040', null);
  if (hat === 'rock') poly([[-9, hy - 2], [-3, hy - 12], [7, hy - 9], [9, hy - 1]], '#787470');
  if (hat === 'machine') { poly([[-12, hy + 8], [12, hy + 8], [9, hy - 9], [-9, hy - 9]], '#b08a40'); circ(2, hy, 4, '#ffe890', null); }
  const py = -22 + bob + up;
  if (prop === 'longbow') { ctx.strokeStyle = '#6a4a28'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(11, py, 24, -1.25, 1.25); ctx.stroke(); }
  if (prop === 'knife' || prop === 'blades') { line(10, py, 22, py - 8, '#d8dde6', 3); if (prop === 'blades') line(-10, py, -22, py - 8, '#d8dde6', 3); }
  if (prop === 'drum') { ell(13, py + 8, 9, 11, '#c89858'); line(9, py - 6, 14, py + 2, '#e8e0c8', 2); }
  if (prop === 'wind') { ctx.strokeStyle = '#c8f0ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(14, py, 8, anim * 4, anim * 4 + 4); ctx.stroke(); }
  if (prop === 'lantern') { line(10, py - 6, 18, py - 2, '#888', 2); circ(18, py + 5, 5, '#ffe070'); }
  if (prop === 'chains') { for (let i = 0; i < 4; i++) circ(-12 + i * 8, -12 + up + (i % 2) * 3, 2.5, '#a8a8b0', null); }
  if (prop === 'fists') { circ(-13, py + 6, 5, body); circ(13, py + 6, 5, body); }
  if (prop === 'staff') { line(13, -2 + up, 13, py - 22, '#7a5a30', 3); circ(13, py - 24, 4, '#bfe6ff'); }
  if (prop === 'threads') { line(8, py, 26, py - 10, '#e6a0ff', 1.5); line(8, py, 26, py + 4, '#e6a0ff', 1.5); }
  if (prop === 'doll') { circ(14, py, 5, '#c8b080'); line(14, py - 8, 17, py + 1, '#e8e8e8', 1.5); }
  if (prop === 'bomb') { circ(13, py + 4, 7, '#2a2a30'); line(13, py - 3, 17, py - 9, '#ff9a30', 2); }
  if (prop === 'pick') { line(8, py + 8, 20, py - 12, '#7a5a30', 3); line(13, py - 15, 26, py - 6, '#b8b8c0', 3); }
  if (prop === 'cannon') { line(4, py + 8, 26, py + 2, '#303038', 10); circ(10, py + 14, 6, '#6a4a28'); }
  if (prop === 'lens') { circ(14, py - 2, 7, '#fff0a0'); line(6, py - 2, 9, py - 2, '#888', 3); }
  if (prop === 'flame') { line(6, py, 20, py, '#555', 5); poly([[21, py - 4], [32, py], [21, py + 4]], '#ff8a30', null); }
  if (prop === 'harpoon') { line(4, py, 26, py - 4, '#888', 3); poly([[26, py - 8], [34, py - 5], [26, py]], '#d8dde6'); }
  if (prop === 'box') { poly([[9, py], [23, py], [23, py + 14], [9, py + 14]], '#c04060'); line(23, py + 7, 28, py + 3, '#e8c050', 2); }
  if (prop === 'wrench') { line(9, py + 6, 20, py - 6, '#b8b8c0', 4); circ(21, py - 7, 4, '#b8b8c0'); }
  if (prop === 'bees') for (let i = 0; i < 5; i++) circ(Math.cos(anim * 5 + i * 1.3) * (14 + i * 2), py + Math.sin(anim * 6 + i * 2) * 11, 2.2, '#ffcc20', null);
  if (prop === 'spores') for (let i = 0; i < 4; i++) circ(12 + i * 3, py - 4 + Math.sin(anim * 2 + i) * 6, 3, '#d090e0', null);
  if (prop === 'claws') for (let i = 0; i < 3; i++) line(10, py + i * 4, 19, py - 3 + i * 4, '#f0e8d8', 2);
  if (prop === 'crow') { ell(13, hy + 4, 6, 4, '#101014'); poly([[18, hy + 3], [23, hy + 5], [18, hy + 6]], '#e8a030', null); }
  ctx.restore();
}
function drawCrewGround() { // patches and walls lie on the road, under everyone
  for (const u of state.units) for (const z of u.zones || []) if (!z.toy) {
    ctx.globalAlpha = z.sees ? 0.5 : 0.28; ell(z.x, z.y, z.r, z.r * PERSP, z.c || '#ffffff', null); ctx.globalAlpha = 1;
  }
}
const TOY_DRAW = { top: (x, y) => { poly([[x - 9, y - 14], [x + 9, y - 14], [x, y - 2]], '#e8c050'); line(x, y - 20, x, y - 14, '#a06020', 3); },
  marble: (x, y) => { for (let i = 0; i < 4; i++) circ(x - 12 + i * 8, y - 3 + (i % 2) * 5, 3.5, '#70c0e0'); },
  train: (x, y) => { poly([[x - 14, y - 16], [x + 14, y - 16], [x + 14, y - 5], [x - 14, y - 5]], '#c04040'); poly([[x + 4, y - 24], [x + 12, y - 24], [x + 12, y - 16], [x + 4, y - 16]], '#303038'); circ(x - 8, y - 4, 4, '#222'); circ(x + 8, y - 4, 4, '#222'); },
  dragon: (x, y) => { poly([[x - 22, y - 44], [x - 4, y - 52], [x + 16, y - 46], [x - 2, y - 40]], '#60d080'); circ(x + 18, y - 47, 6, '#60d080'); } };
function drawWallThing(w) {
  const { x, y } = w;
  if (w.look === 'spirit') { ctx.globalAlpha = 0.65; drawCrew('ghost', x, y, 1, state.t, { scale: 1.9 }); ctx.globalAlpha = 1; }
  else if (w.look === 'bear') { ell(x, y - 18, 20, 18, '#a0704a'); circ(x, y - 44, 13, '#a0704a'); circ(x - 10, y - 55, 5, '#a0704a'); circ(x + 10, y - 55, 5, '#a0704a'); circ(x - 4, y - 46, 2, '#111', null); circ(x + 4, y - 46, 2, '#111', null); }
  else if (w.look === 'tree') { line(x, y, x, y - 34, '#6a4a28', 9); circ(x, y - 46, 20, '#4a8a3a'); }
  else if (w.look === 'doll') drawCrew('marionette', x, y, -1, 0, { scale: 0.9 });
  else if (w.look === 'kin') drawFoe({ kind: w.foe, x, y, anim: state.t, face: -1, hp: w.hp, maxhp: w.max, flash: 0, res: [], mode: 'kin', bleed: 0, weak: 0 });
  else if (w.look === 'rubble') { for (let i = -2; i < 3; i++) circ(x + i * 7, y - 4 - (i % 2) * 6, 8, '#8a8078'); }
  else { for (let i = -2; i < 3; i++) line(x + i * 6, y + 4, x + i * 6, y - 20, '#8a6030', 5); line(x - 14, y - 10, x + 14, y - 10, '#5a3a18', 4); }
  hpBar(x, y - 64, w.hp / w.max, 30, '#c0e070');
}
function crewItems(items) {
  for (const w of state.walls) items.push({ y: w.y, draw: () => drawWallThing(w) });
  for (const u of state.units) {
    for (const z of u.zones || []) if (z.toy) items.push({ y: z.y, draw: () => TOY_DRAW[z.toy](z.x, z.y) });
    for (const t of u.turrets || []) items.push({ y: t.y, draw: () => { const k = t.big ? 1.8 : 1; poly([[t.x - 8 * k, t.y], [t.x + 8 * k, t.y], [t.x + 5 * k, t.y - 12 * k], [t.x - 5 * k, t.y - 12 * k]], '#6a7a88'); line(t.x, t.y - 11 * k, t.x + 12 * k, t.y - 14 * k, '#2a2a30', 3 * k); } });
  }
}
