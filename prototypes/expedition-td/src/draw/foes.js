// PROTOTYPE - NOT FOR PRODUCTION
// ---- Enemy figures: a shape per kind of body, plus a mark for each property. --------------
const FOE_SIZE = { hare: 8, boar: 14, rat: 7, badger: 13, bird: 12, bear: 34, pangolin: 14, wolf: 11, spider: 12, moth: 12, slug: 17, beetle: 20, ox: 23, crab: 15, leech: 10, fish: 6, tortoise: 22, scorpion: 13, lizard: 17, bat: 8, toad: 16, lion: 22 };
function legs(xs, len, st, c, w) { xs.forEach((x, i) => line(x, -len, x + (i % 2 ? -st : st), 0, c, w)); }
function wings(f, c, c2, anim, span) { const fl = Math.sin(anim * 9) * 6; poly([[0, 0], [-6, -4], [-span, -14 - fl], [-span * 0.7, 3], [-10, 0]], f || c); poly([[0, 0], [6, -4], [span, -14 - fl], [span * 0.7, 3], [10, 0]], f || c2); }
const BODY = {
  hare(f, c, c2, a) { const h = Math.abs(Math.sin(a * 7)) * 5; ell(0, -8 - h, 9, 7, f || c); poly([[-3, -13 - h], [-7, -26 - h], [-1, -14 - h]], f || c2, '#1f1a14', 1.2); poly([[2, -13 - h], [3, -27 - h], [6, -13 - h]], f || c2, '#1f1a14', 1.2); circ(5, -10 - h, 1.6, '#111', null); },
  boar(f, c, c2, a) { legs([-9, -3, 6, 11], 6, Math.sin(a * 6) * 3, '#3a2a1a', 4); ell(0, -14, 17, 10, f || c); poly([[-12, -22], [-6, -28], [-2, -23], [3, -29], [7, -23], [11, -27], [13, -20]], '#3f2a20', null); ell(17, -12, 8, 7, f || c2); poly([[22, -10], [29, -15], [23, -6]], '#efe8d2', '#1f1a14', 1); circ(19, -15, 1.8, '#ffdd55', null); },
  rat(f, c, c2, a) { legs([-4, 0, 4], 5, Math.sin(a * 18) * 3, c2, 1.5); ell(0, -6, 8, 4.5, f || c); line(-7, -6, -16, -9, '#c89890', 1.5); circ(7, -7, 3.5, f || c2); circ(8, -8, 1, '#111', null); },
  badger(f, c, c2, a) { const s = Math.sin(a * 8) * 1.5; ell(0, -10, 16, 9, f || c); ell(12, -12 + s, 8, 7, f || c2); ell(14, -15 + s, 5, 2, f || '#f0ece4'); ell(-15, -8, 4, 3, f || c2); },
  bird(f, c, c2, a) { wings(f, c, c, a, 30); ell(0, -1, 9, 5, f || c); circ(9, -3, 4.5, f || c2); poly([[13, -4], [20, -1], [12, 0]], '#e8b840', null); },
  bat(f, c, c2, a) { wings(f, c, c2, a * 2, 15); ell(0, -2, 4, 4, f || c); circ(-2, -3, 1, '#ff6a6a', null); circ(2, -3, 1, '#ff6a6a', null); },
  moth(f, c, c2, a) { wings(f, c, c2, a, 24); poly([[0, 2], [-14, 12], [-3, 6]], f || c2); poly([[0, 2], [14, 12], [3, 6]], f || c); ell(0, 0, 4, 9, f || c2); line(0, -8, -5, -15, c, 1.5); line(0, -8, 5, -15, c, 1.5); },
  bear(f, c, c2) { legs([-12, 12], 34, -2, '#2a1a14', 12); poly([[-28, -34], [26, -34], [32, -80], [-22, -92]], f || c); line(24, -70, 40, -30, c, 9); line(-20, -70, -30, -32, c, 9); ell(28, -84, 15, 13, f || c2); circ(20, -96, 5, f || c); circ(34, -97, 5, f || c); circ(36, -86, 3, '#ff4a2a', null); line(-10, -70, 6, -52, '#d8a898', 2); },
  pangolin(f, c, c2, a, e) { if (e.curlT > 0) { circ(0, -12, 13, f || c); for (let i = 0; i < 6; i++) { const t = a * 12 + i; line(0, -12, Math.cos(t) * 12, -12 + Math.sin(t) * 12, c2, 2); } return; } legs([-7, 7], 5, Math.sin(a * 6) * 2, c, 4); ell(0, -12, 16, 10, f || c); for (const x of [-9, -2, 5]) poly([[x - 5, -14], [x, -22], [x + 5, -14]], f || c2, '#1f1a14', 1); ell(18, -7, 8, 4, f || c2); },
  wolf(f, c, c2, a) { legs([-9, -5, 6, 9], 8, Math.sin(a * 12) * 4, c, 3); ell(0, -13, 14, 7, f || c); line(-13, -14, -22, -20, c, 4); ell(8, -17, 8, 8, f || c2); ell(15, -20, 6, 5, f || c); poly([[12, -23], [13, -31], [17, -24]], f || c, '#1f1a14', 1); ell(21, -18, 4, 2.5, f || c); circ(16, -21, 1.4, '#ffdd55', null); },
  spider(f, c, c2, a) { const s = Math.sin(a * 14) * 2; for (const x of [-9, -3, 3, 9]) { line(0, -9, x * 1.5, -14, c, 2); line(x * 1.5, -14, x * 2, s * (x % 2 ? 1 : -1), c, 2); } ell(-3, -10, 10, 8, f || c); ell(-6, -13, 5, 4, f || c2); circ(8, -8, 5, f || c); circ(10, -9, 1.2, '#ff6a6a', null); },
  slug(f, c, c2, a) { const s = Math.sin(a * 4) * 3; ell(-24, -2, 14, 3, 'rgba(190,230,200,0.6)', null); ell(0, -10, 24 + s, 10, f || c); ell(16, -18, 9, 9, f || c2); for (const x of [-12, -3, 6, 17]) { circ(x, -15, 2.5, '#fff', '#1f1a14', 1); circ(x, -15, 1, '#111', null); } },
  beetle(f, c, c2, a, e) { legs([-14, -5, 6, 15], 7, Math.sin(a * 5) * 3, '#2a2a28', 4); ell(0, -18, 24, 17, f || c); line(0, -35, 0, -4, '#3a3a38', 2); for (const [x, y] of [[-12, -22], [9, -26], [12, -12]]) circ(x, y, 4, f || c2, null); ell(25, -10, 8, 7, f || c2); if (e.rock > 0) { circ(46, -18, 19, '#9a8a70'); line(38, -28, 48, -16, '#5a4a38', 2); line(52, -10, 44, -6, '#5a4a38', 2); } },
  ox(f, c, c2, a) { legs([-15, -8, 10, 17], 12, Math.sin(a * 4) * 3, '#2a2420', 6); ell(-2, -26, 26, 18, f || c); ell(-6, -38, 16, 9, f || c); ell(24, -28, 11, 12, f || c); ctx.strokeStyle = c2; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(25, -38, 9, 0.3, 2.9); ctx.stroke(); circ(29, -29, 2, '#ffdd55', null); },
  crab(f, c, c2, a, e) { const s = Math.sin(a * 10) * 2; for (const x of [-12, -6, 6, 12]) line(x, -8, x * 1.6, (x > 0 ? s : -s), c, 2.5); ell(0, -11, 15, 9, f || c); const up = (e.claw || 1) < 0 ? -1 : 1; circ(17, -13 + up * 13, 8, f || c2); line(10, -13, 16, -13 + up * 10, c, 3); circ(-15, -10, 4, f || c2); circ(-4, -20, 2, '#111', null); circ(4, -20, 2, '#111', null); },
  leech(f, c, c2, a) { const s = Math.sin(a * 8) * 3; ell(-8, -5, 8, 5, f || c); ell(0, -7 - s / 2, 8, 6, f || c); ell(8, -6, 7, 5, f || c2); circ(14, -6, 3, '#c86a6a'); },
  fish(f, c, c2, a) { const s = Math.sin(a * 14) * 3; ell(0, -10, 8, 4, f || c); poly([[-7, -10], [-13, -15 + s], [-13, -5 + s]], f || c); line(5, -13, 12, -20 + s, '#c8d8e0', 1); circ(12, -20 + s, 4, c2, null); },
  tortoise(f, c, c2, a, e) { legs([-15, -6, 8, 16], 8, Math.sin(a * 4) * 3, c2, 6); if (e.broke) ell(0, -15, 17, 10, f || c2); else { poly([[-24, -12], [24, -12], [16, -36], [-16, -38]], f || c); for (const y of [-19, -27]) line(-18, y, 18, y, '#4a3020', 1.5); line(0, -38, 0, -54, '#5a4030', 3); poly([[1, -54], [14, -48], [1, -44]], '#d8d0c0', '#1f1a14', 1); } ell(27, -14, 8, 7, f || c2); },
  scorpion(f, c, c2, a) { legs([-9, -3, 3, 9], 6, Math.sin(a * 12) * 3, c, 2); ell(0, -8, 13, 6, f || c); line(-11, -9, -20, -22, c, 4); line(-20, -22, -10, -31, c, 4); poly([[-10, -31], [-2, -28], [-9, -26]], f || c2); circ(17, -11, 5, f || c2); circ(14, -3, 4, f || c2); },
  lizard(f, c, c2, a, e) { legs([-12, -4, 8, 14], 8, Math.sin(a * 6) * 3, c, 4); line(-14, -12, -34, -5, c, 6); ell(0, -14, 18, 9, f || c); for (const x of [-9, 0, 9]) poly([[x - 4, -20], [x, -31], [x + 4, -20]], f || c2, '#1f1a14', 1); ell(20, -17, 9, 7, f || c); circ(23, -19, e.stareT > 0 ? 5 : 2, e.stareT > 0 ? '#ffffff' : '#ff5ae0', null); },
  toad(f, c, c2, a) { ell(0, -13, 18, 13, f || c); ell(10, -6, 9, 6 + Math.max(0, Math.sin(a * 3)) * 4, f || c2); circ(3, -27, 5, f || c); circ(14, -26, 5, f || c); circ(4, -28, 2, '#111', null); circ(15, -27, 2, '#111', null); ell(-13, -3, 8, 4, f || c); },
  lion(f, c, c2, a, e) { legs([-12, -5, 9, 15], 13, e.stillT > 0 ? 0 : Math.sin(a * 7) * 4, c, 5); ell(-2, -20, 20, 11, f || c); line(-20, -22, -32, -34, c, 4); circ(-33, -36, 4, c2); circ(19, -27, 14, f || '#a86a20'); circ(21, -26, 9, f || c2); circ(25, -28, 1.8, '#111', null); },
};
function drawEnemy(kind, x, y, face, anim, opts = {}) {
  const D = ENEMY[kind], e = opts.e || {}, f = opts.flash ? '#ffffff' : null, s = D.r / FOE_SIZE[D.body], air = D.flying && !opts.grounded;
  ctx.save(); ctx.translate(x, y); ctx.scale(face, 1);
  if (e.under) { ell(0, -3, 17, 7, '#8a6a48'); ell(-10, -1, 7, 4, '#6a4a30'); circ(4 + Math.sin(anim * 9) * 4, -9, 2.5, '#a8885a', null); ctx.restore(); return; }
  if (e.mode === 'downed') { ell(0, -3, 18, 6, D.sand ? '#d8b878' : '#5a5a52'); ctx.restore(); return; }
  shadow(0, 0, D.r + 3);
  if (D.unshakable) { ctx.strokeStyle = 'rgba(230,238,242,0.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 0, D.r + 8, (D.r + 8) * 0.4, 0, 0, 7); ctx.stroke(); }
  if (air) ctx.translate(0, -ALT);
  if (D.veil) { ell(0, 0, FOE_RULE.veil_r, FOE_RULE.veil_r * 0.55, 'rgba(225,225,240,0.22)', null); }
  ctx.scale(s, s);
  BODY[D.body](f, D.c, D.c2, anim, e);
  const res = e.res || D.res, h = -(D.body === 'bear' ? 66 : FOE_SIZE[D.body]);
  if (res.includes('finesse') && !e.broke) for (const dx of [-7, 3]) poly([[dx - 4, h - 4], [dx + 4, h - 5], [dx + 5, h + 3], [dx - 3, h + 4]], '#b8bcc4', '#1f1a14', 1); // plates
  if (res.includes('arcana') && !(e.crackT > 0)) { poly([[-3, h - 8], [1, h - 18], [5, h - 8], [1, h - 3]], '#8fb4ff', '#fff', 1); } // crystal
  if (res.includes('devotion')) ell(0, h, 4, 5, '#0a0806', '#f5e27a', 1.5); // hollow
  if (res.includes('might') && !(e.burnT > 0)) { ell(-4, h - 3, 4, 2, 'rgba(255,255,255,0.75)', null); circ(5, h + 2, 1.5, 'rgba(255,255,255,0.75)', null); } // wet shine
  if (res.includes('artifice') && !(e.weak > 0)) { ctx.strokeStyle = '#e8e8e0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, h + 2, 9, 3.4, 6); ctx.stroke(); } // shell
  if (D.regrow) for (const dx of [-9, 8]) { line(dx, h - 3, dx + 2, h - 11, '#4a9a3a', 2); circ(dx + 3, h - 12, 2.5, '#8ad05a', null); }
  ctx.restore();
}
