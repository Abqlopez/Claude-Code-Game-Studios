// PROTOTYPE - NOT FOR PRODUCTION
// ---- Drawing: figures (each stands up off the ground, with its own outline) ---------------
function shadow(x, y, rx, ry = rx * 0.38) { ctx.fillStyle = 'rgba(20,30,10,0.35)'; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill(); }
function poly(pts, fill, stroke = '#1f1a14', lw = 1.6) {
  ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
function circ(x, y, r, fill, stroke = '#1f1a14', lw = 1.6) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = fill; ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } }
function ell(x, y, rx, ry, fill, stroke = '#1f1a14', lw = 1.6) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fillStyle = fill; ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } }
function line(x1, y1, x2, y2, c, w) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }

function drawCassiaCrew(kind, x, y, face, anim, opts) {
  ctx.save(); ctx.translate(x, y);
  if (opts.scale) ctx.scale(opts.scale, opts.scale);
  if (opts.down) { ctx.rotate(face * 1.35); ctx.globalAlpha = 0.75; }
  ctx.scale(face, 1);
  const bob = Math.sin(anim * 3) * 1.2, t = opts.flash ? '#ffffff' : null;
  if (kind === 'cassia') { // long travel coat, bandolier of bolts, red scarf, crossbow
    shadow(0, 0, 14);
    line(-4, -2, -4, -16, '#2a2420', 5); line(5, -2, 5, -16, '#2a2420', 5);
    poly([[-13, -6], [-5, -12], [5, -12], [12, -7], [8, -38 + bob], [-8, -38 + bob]], t || '#7a3a44');
    line(-8, -35 + bob, 8, -18 + bob, '#3a2a1a', 4); for (let i = 0; i < 4; i++) circ(-5 + i * 4, -32 + bob + i * 4.2, 1.6, '#ffd75a', null);
    poly([[-13, -18], [-7, -20], [-6, -13], [-12, -11]], '#e8dcb8', '#1f1a14', 1); // a wanted poster
    circ(0, -45 + bob, 8, t || '#e9c39c'); ell(-2, -50 + bob, 9, 5, '#a8522a'); line(-8, -48 + bob, -13, -36 + bob, '#a8522a', 4);
    line(-6, -37 + bob, 7, -37 + bob, '#d8a030', 4);
    line(5, -27 + bob, 25, -27 + bob, '#5a3a20', 4); line(20, -37 + bob, 20, -17 + bob, '#c8c8c8', 3);
  } else if (kind === 'catchpole') { // padded coat, long pole with a spring collar
    shadow(0, 0, 14);
    line(-5, -2, -5, -12, '#2a2a30', 5); line(5, -2, 5, -12, '#2a2a30', 5);
    poly([[-13, -10], [13, -10], [10, -36 + bob], [-10, -36 + bob]], t || '#7a3a44'); line(-11, -20 + bob, 11, -20 + bob, '#2a2018', 4);
    circ(0, -42 + bob, 8, t || '#d8a880'); ell(0, -48 + bob, 10, 3, '#3a3a42'); ell(0, -50 + bob, 6, 4, '#3a3a42');
    line(-8, -14 + bob, 28, -40 + bob, '#6a4a28', 3); ctx.strokeStyle = '#c8c8d0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(34, -44 + bob, 7, 2.6, 8.2); ctx.stroke();
  } else { // arbalist: kettle helm, heavy crossbow, tall pavise shield at his side
    shadow(0, 0, 14);
    line(-4, -2, -4, -12, '#2a2a30', 4); line(4, -2, 4, -12, '#2a2a30', 4);
    poly([[-9, -10], [9, -10], [7, -34 + bob], [-7, -34 + bob]], t || '#7a3a44');
    circ(0, -40 + bob, 7, t || '#e0b890'); ell(0, -45 + bob, 11, 3, '#a8a8b0'); ell(0, -47 + bob, 7, 5, '#a8a8b0');
    line(0, -25 + bob, 26, -25 + bob, '#5a3a20', 5); ctx.strokeStyle = '#d0d0d8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(12, -25 + bob, 14, -1.1, 1.1); ctx.stroke();
    poly([[-20, 0], [-6, 0], [-6, -28], [-13, -33], [-20, -28]], '#8a6a40'); line(-13, -3, -13, -29, '#d8a030', 3);
  }
  ctx.restore();
}
function drawKite(x, y, c, k = 1) { poly([[x - 9 * k, y - 28 * k], [x, y - 32 * k], [x + 9 * k, y - 28 * k], [x + 8 * k, y - 12 * k], [x, y], [x - 8 * k, y - 12 * k]], c, '#1f1a14', 1.8); line(x, y - 28 * k, x, y - 6 * k, '#c8ccd4', 2); }
function drawVanguardCrew(kind, x, y, face, anim, opts) {
  ctx.save(); ctx.translate(x, y);
  if (opts.scale) ctx.scale(opts.scale, opts.scale);
  if (opts.down) { ctx.rotate(face * 1.35); ctx.globalAlpha = 0.75; }
  ctx.scale(face, 1);
  const bob = Math.sin(anim * 3) * 1.2, t = opts.flash ? '#ffffff' : null, T = opts.tiers || [0, 0, 0];
  if (kind === 'vanguard') { // broad veteran: worn mail over brown, long grey-streaked hair, full beard, scar, kite shield
    shadow(0, 0, 18);
    line(-7, -2, -7, -16, '#2a2622', 6); line(7, -2, 7, -16, '#2a2622', 6);
    poly([[-16, -12], [16, -12], [13, -40 + bob], [-13, -40 + bob]], t || '#5a4030');
    poly([[-13, -22 + bob], [13, -22 + bob], [13, -39 + bob], [-13, -39 + bob]], t || '#8a929c'); line(-14, -20 + bob, 14, -20 + bob, '#1f1a14', 4);
    ell(0, -50 + bob, 11, 10, '#5a3c26'); line(-9, -48 + bob, -11, -36 + bob, '#5a3c26', 5); line(-5, -58 + bob, -10, -46 + bob, '#a8a29a', 2);
    circ(2, -48 + bob, 8, t || '#d8a880'); ell(3, -42 + bob, 7, 5, '#4a3020', null); line(4, -53 + bob, 6, -45 + bob, '#a03a30', 1.6);
    if (T[2] >= 3) { line(4, -6 + bob, 26, -66 + bob, '#6a4a28', 4); poly([[23, -64 + bob], [30, -62 + bob], [31, -78 + bob]], '#d8dde6'); }
    else { line(12, -26 + bob, 28, -58 + bob, '#c8ccd4', 5); line(9, -30 + bob, 18, -25 + bob, '#3a2a1a', 4); }
    if (!(T[1] >= 3)) drawKite(-10, -6 + bob, t || '#33373e', 1.05);
  } else if (kind === 'knight') { // full helm, blue tabard, big shield in front
    shadow(0, 0, 15);
    line(-5, -2, -5, -12, '#6a707a', 5); line(5, -2, 5, -12, '#6a707a', 5);
    poly([[-11, -10], [11, -10], [9, -36 + bob], [-9, -36 + bob]], t || '#3a5a8a'); line(-10, -20 + bob, 10, -20 + bob, '#1f1a14', 3);
    circ(0, -43 + bob, 8, t || '#b8c0ca'); line(-1, -44 + bob, 8, -44 + bob, '#1f1a14', 3); line(3, -48 + bob, 3, -38 + bob, '#1f1a14', 1.5);
    line(-8, -24 + bob, -20, -52 + bob, '#d8dde6', 4); drawKite(11, -4 + bob, t || '#5a7ab0', 1.1);
  } else { // spearman: open helm, blue gambeson, a very long spear
    shadow(0, 0, 12);
    line(-4, -2, -4, -12, '#4a3a2a', 4); line(4, -2, 4, -12, '#4a3a2a', 4);
    poly([[-9, -10], [9, -10], [7, -33 + bob], [-7, -33 + bob]], t || '#5a7ab0'); line(-8, -19 + bob, 8, -19 + bob, '#3a2a1a', 3);
    circ(0, -39 + bob, 7, t || '#e0b890'); ell(0, -44 + bob, 9, 4, '#a8a8b0');
    line(-16, -14 + bob, 38, -36 + bob, '#6a4a28', 3); poly([[36, -39 + bob], [38, -32 + bob], [50, -41 + bob]], '#d8dde6');
  }
  ctx.restore();
}
function drawBrynjaCrew(kind, x, y, face, anim, opts) {
  ctx.save(); ctx.translate(x, y);
  if (opts.scale) ctx.scale(opts.scale, opts.scale);
  if (opts.down) { ctx.rotate(face * 1.35); ctx.globalAlpha = 0.75; }
  ctx.scale(face, 1);
  const bob = Math.sin(anim * 4) * 1.4, t = opts.flash ? '#ffffff' : null, T = opts.tiers || [0, 0, 0];
  const axe = (x1, y1, x2, y2) => { line(x1, y1, x2, y2, '#6a4a28', 3); poly([[x2 - 6, y2 - 2], [x2 + 2, y2 - 9], [x2 + 8, y2 + 2], [x2 + 1, y2 + 4]], '#d8dde6'); };
  if (kind === 'brynja') { // young Varkhan warrior: wild red braid, furs, arm markings
    shadow(0, 0, 14);
    line(-5, -2, -5, -15, '#5a3c26', 5); line(5, -2, 5, -15, '#5a3c26', 5);
    poly([[-11, -13], [11, -13], [8, -36 + bob], [-8, -36 + bob]], t || '#8a3a2a'); line(-10, -35 + bob, 10, -35 + bob, '#c8b090', 6);
    line(-9, -33 + bob, -15, -22 + bob, '#d8a880', 5); line(9, -33 + bob, 16, -24 + bob, '#d8a880', 5); line(-11, -29 + bob, -14, -25 + bob, '#2a4a6a', 2); line(11, -29 + bob, 14, -26 + bob, '#2a4a6a', 2);
    circ(0, -43 + bob, 8, t || '#d8a880'); ell(-2, -49 + bob, 10, 5, '#b8401a'); line(-8, -48 + bob, -14, -28 + bob, '#b8401a', 4);
    if (T[2] >= 3) { line(6, -10 + bob, -16, -54 + bob, '#5a3c26', 5); poly([[-30, -52 + bob], [-10, -66 + bob], [-2, -52 + bob], [-22, -40 + bob]], '#8a929c'); }
    else if (T[1] >= 3) { axe(16, -22 + bob, 24, -40 + bob); axe(-15, -20 + bob, -24, -36 + bob); }
    else { circ(17, -23 + bob, 4, '#d8a880'); circ(-16, -21 + bob, 4, '#d8a880'); }
  } else if (kind === 'berserker') { // bare chest, horned cap, two hand axes
    shadow(0, 0, 14);
    line(-5, -2, -5, -13, '#4a3a2a', 5); line(5, -2, 5, -13, '#4a3a2a', 5);
    poly([[-12, -12], [12, -12], [11, -34 + bob], [-11, -34 + bob]], t || '#c89070'); line(-11, -15 + bob, 11, -15 + bob, '#5a2a1a', 6);
    circ(0, -40 + bob, 7, t || '#d8a880'); ell(0, -44 + bob, 9, 4, '#6a5238'); line(-7, -45 + bob, -13, -52 + bob, '#e8d8b0', 3); line(7, -45 + bob, 13, -52 + bob, '#e8d8b0', 3); ell(1, -35 + bob, 5, 4, '#7a4a20', null);
    axe(12, -22 + bob, 20, -38 + bob); axe(-12, -22 + bob, -22, -34 + bob);
  } else { // axe thrower: leather vest, spare axes on the back, arm cocked
    shadow(0, 0, 12);
    line(-4, -2, -4, -12, '#4a3a2a', 4); line(4, -2, 4, -12, '#4a3a2a', 4);
    axe(-6, -18 + bob, -14, -40 + bob);
    poly([[-9, -10], [9, -10], [7, -33 + bob], [-7, -33 + bob]], t || '#7a5a30'); line(-8, -20 + bob, 8, -20 + bob, '#3a2a1a', 3);
    circ(0, -39 + bob, 7, t || '#d8a880'); ell(0, -44 + bob, 8, 4, '#3a2a1a');
    line(6, -30 + bob, 12, -44 + bob, '#d8a880', 4); axe(12, -44 + bob, 14, -58 + bob);
  }
  ctx.restore();
}
const SUPPORT_LOOK = { bannerman: '#a84a3a', cook: '#d8cbb0', wardweaver: '#4a5aa8', medic: '#8a8f98', herbalist: '#5a7a3a' };
function drawSupport(kind, x, y, face, anim, opts) { // placeholder: a robe in the class color, plus its one tool
  ctx.save(); ctx.translate(x, y);
  if (opts.scale) ctx.scale(opts.scale, opts.scale);
  if (opts.down) { ctx.rotate(face * 1.35); ctx.globalAlpha = 0.75; }
  ctx.scale(face, 1);
  const bob = Math.sin(anim * 3) * 1.2, t = opts.flash ? '#ffffff' : null;
  shadow(0, 0, 12);
  if (kind === 'bannerman') { line(-12, -2, -12, -64, '#6a4a28', 3); poly([[-12, -64], [8, -60 + bob], [-12, -48]], '#c0483a'); }
  poly([[-10, -2], [10, -2], [7, -32 + bob], [-7, -32 + bob]], t || SUPPORT_LOOK[kind]);
  circ(0, -40 + bob, 7, t || '#d8b090');
  if (kind === 'cook') { ell(13, -8, 8, 6, '#4a4a50'); line(9, -28 + bob, 14, -12, '#a8a8b0', 3); ell(0, -48 + bob, 7, 5, '#f0ead8'); }
  if (kind === 'wardweaver') { circ(13, -26 + bob, 5, '#bfe6ff', null); line(-9, -24 + bob, 13, -26 + bob, '#bfe6ff', 1.5); }
  if (kind === 'medic') { poly([[8, -16], [20, -16], [20, -4], [8, -4]], '#c0483a'); line(14, -13, 14, -7, '#f0ead8', 2.5); line(11, -10, 17, -10, '#f0ead8', 2.5); }
  if (kind === 'herbalist') { ell(12, -12, 7, 5, '#8a6a3a'); circ(10, -17, 3, '#9ee07a', null); circ(15, -18, 3, '#7ac05a', null); }
  ctx.restore();
}
function drawPerson(kind, x, y, face, anim, opts = {}) {
  if (CREW_LOOK[kind]) { drawCrew(kind, x, y, face, anim, opts); return; }
  if (SUPPORT_LOOK[kind]) { drawSupport(kind, x, y, face, anim, opts); return; }
  if (kind === 'brynja' || kind === 'berserker' || kind === 'axethrower') { drawBrynjaCrew(kind, x, y, face, anim, opts); return; }
  if (kind === 'vanguard' || kind === 'knight' || kind === 'spearman') { drawVanguardCrew(kind, x, y, face, anim, opts); return; }
  if (kind === 'cassia' || kind === 'catchpole' || kind === 'arbalist') { drawCassiaCrew(kind, x, y, face, anim, opts); return; }
  if (kind === 'hask' || kind === 'hound' || kind === 'rarcher' || kind === 'houndmaster') {
    ctx.save(); ctx.translate(x, y);
    if (opts.scale) ctx.scale(opts.scale, opts.scale);
    if (opts.down) { ctx.rotate(face * 1.35); ctx.globalAlpha = 0.75; }
    ctx.scale(face, 1);
    const bob = Math.sin(anim * 3) * 1.2, t = opts.flash ? '#ffffff' : null;
    if (kind === 'hask') { // old hunter: patched furs, hood, grey beard, antler-grip shortbow
      shadow(0, 0, 14);
      line(-5, -2, -5, -14, '#4a3a28', 5); line(5, -2, 5, -14, '#4a3a28', 5);
      poly([[-12, -12], [12, -12], [9, -38 + bob], [-9, -38 + bob]], t || '#6a5238');
      poly([[-12, -24 + bob], [12, -24 + bob], [10, -36 + bob], [-10, -36 + bob]], t || '#8a7050');
      line(-8, -30 + bob, -12, -6, '#5a3a20', 3);
      circ(0, -45 + bob, 8, t || '#d8b090'); ell(2, -40 + bob, 6, 4, '#c8c8c0', null);
      poly([[-9, -44 + bob], [0, -58 + bob], [9, -44 + bob], [7, -50 + bob], [-7, -50 + bob]], t || '#4a5a38');
      ctx.strokeStyle = '#6a4a28'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(14, -28 + bob, 16, -1.2, 1.2); ctx.stroke(); line(20, -43 + bob, 20, -13 + bob, '#e8e0c8', 1);
      circ(22, -28 + bob, 3, '#d8c8a0');
    } else if (kind === 'hound') { // big hunting dog
      shadow(0, 0, 16);
      line(-10, -4, -10, -14, '#5a4030', 4); line(-4, -4, -4, -14, '#5a4030', 4); line(6, -4, 6, -14, '#5a4030', 4); line(11, -4, 11, -14, '#5a4030', 4);
      ell(0, -18 + bob, 15, 8, t || '#8a6a48'); circ(15, -26 + bob, 7, t || '#8a6a48'); ell(21, -24 + bob, 5, 3, t || '#7a5a3a');
      poly([[12, -31 + bob], [14, -38 + bob], [17, -31 + bob]], '#5a4030'); line(-14, -20 + bob, -21, -28 + bob, '#8a6a48', 3); circ(17, -28 + bob, 1.3, '#1a1614', null);
    } else if (kind === 'houndmaster') { // handler: leather coat, coiled leash, whistle
      shadow(0, 0, 12);
      line(-4, -2, -4, -12, '#3a2a1a', 4); line(4, -2, 4, -12, '#3a2a1a', 4);
      poly([[-9, -12], [9, -12], [7, -34 + bob], [-7, -34 + bob]], t || '#7a5a38');
      circ(0, -41 + bob, 7, t || '#e0b890'); ell(0, -47 + bob, 8, 3, '#4a3a28');
      ctx.strokeStyle = '#a07040'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(9, -22 + bob, 5, 0, 6.3); ctx.stroke(); line(5, -38 + bob, 9, -36 + bob, '#d8d8d0', 2);
    } else { // archer (Ranger follower): green hood, short bow
      shadow(0, 0, 11);
      line(-4, -2, -4, -12, '#3a4a2a', 4); line(4, -2, 4, -12, '#3a4a2a', 4);
      poly([[-8, -12], [8, -12], [6, -32 + bob], [-6, -32 + bob]], t || '#5a8a4a');
      circ(0, -39 + bob, 7, t || '#e9c39c'); poly([[-8, -38 + bob], [0, -50 + bob], [8, -38 + bob]], t || '#4a7a3a');
      ctx.strokeStyle = '#6a4a28'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(10, -24 + bob, 11, -1.2, 1.2); ctx.stroke();
    }
    ctx.restore(); return;
  }
  if (kind === 'ryo' || kind === 'ninja' || kind === 'monk') {
    ctx.save(); ctx.translate(x, y);
    if (opts.scale) ctx.scale(opts.scale, opts.scale);
    if (opts.down) { ctx.rotate(face * 1.35); ctx.globalAlpha = 0.75; }
    ctx.scale(face, 1);
    const bob = Math.sin(anim * 3) * 1.2, t = opts.flash ? '#ffffff' : null;
    if (kind === 'ryo') { // ronin: kimono, hair tied back, hat on his back, katana
      shadow(0, 0, 15);
      line(-5, -2, -6, -16, '#2a2630', 5); line(5, -2, 6, -16, '#2a2630', 5);
      circ(-10, -32 + bob, 9, '#b08850');
      poly([[-12, -14], [12, -14], [9, -38 + bob], [-9, -38 + bob]], t || '#3a4a6a');
      line(-10, -24 + bob, 10, -24 + bob, '#c83a2a', 3);
      circ(0, -46 + bob, 8, t || '#e9c39c');
      ell(-6, -48 + bob, 6, 5, '#1a1614'); line(-9, -46 + bob, -16, -40 + bob, '#1a1614', 3);
      line(4, -22 + bob, 24, -46 + bob, '#d8dde6', 3); line(3, -21 + bob, 8, -27 + bob, '#1a1614', 4);
    } else if (kind === 'ninja') { // small, dark, masked
      shadow(0, 0, 11);
      line(-4, -2, -4, -12, '#1a1a22', 4); line(4, -2, 4, -12, '#1a1a22', 4);
      poly([[-8, -12], [8, -12], [6, -30 + bob], [-6, -30 + bob]], t || '#23232e');
      circ(0, -37 + bob, 7, t || '#23232e'); line(-5, -38 + bob, 5, -38 + bob, '#e9c39c', 3);
      line(-6, -34 + bob, -13, -30 + bob, '#c83a2a', 2);
    } else { // monk: orange robe, bald, staff
      shadow(0, 0, 13);
      line(-4, -2, -4, -12, '#7a4a20', 4); line(4, -2, 4, -12, '#7a4a20', 4);
      poly([[-11, -10], [11, -10], [8, -36 + bob], [-8, -36 + bob]], t || '#d8862a');
      circ(0, -43 + bob, 7, t || '#e0b48c');
      line(12, 2, 14, -54 + bob, '#6a4a2a', 3);
    }
    ctx.restore(); return;
  }
  if (kind === 'footman') { drawPerson('shield', x, y, face, anim, Object.assign({}, opts, { scale: (opts.scale || 1) * 0.8 })); return; }
  if (kind === 'captain') { // a big shield fighter with a red plume
    const sc = (opts.scale || 1) * 1.12; drawPerson('shield', x, y, face, anim, Object.assign({}, opts, { scale: sc }));
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); if (opts.down) { ctx.rotate(face * 1.35); ctx.globalAlpha = 0.75; }
    ell(0, -66, 4, 9, '#c83a2a'); ctx.restore(); return;
  }
  ctx.save(); ctx.translate(x, y);
  if (opts.scale) ctx.scale(opts.scale, opts.scale);
  if (opts.down) { ctx.rotate(face * 1.35); ctx.globalAlpha = 0.75; }
  ctx.scale(face, 1);
  const bob = Math.sin(anim * 3) * 1.2, tint = opts.flash ? '#ffffff' : null;
  if (kind === 'mc') { drawHeroFigure(opts.hero || hero, bob, tint);
  } else if (kind === 'archer') { // hooded, long bow
    shadow(0, 0, 13);
    line(-4, -2, -4, -14, '#3c3020', 4); line(4, -2, 4, -14, '#3c3020', 4);
    poly([[-9, -14], [9, -14], [6, -36 + bob], [-6, -36 + bob]], tint || '#3f7a3a');
    poly([[-8, -36 + bob], [8, -36 + bob], [0, -54 + bob]], tint || '#2c5a2a');
    circ(1, -40 + bob, 4.5, '#e6bf98', null);
    ctx.strokeStyle = '#6b4320'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(8, -30 + bob, 16, -1.3, 1.3); ctx.stroke();
    line(8 + 16 * Math.cos(-1.3), -30 + bob + 16 * Math.sin(-1.3), 8 + 16 * Math.cos(1.3), -30 + bob + 16 * Math.sin(1.3), '#e8e0c8', 1);
    line(-6, -34 + bob, -10, -46 + bob, '#7a5a30', 3);
  } else if (kind === 'shield') { // broad, helmeted, a tall kite shield in front
    shadow(0, 0, 18);
    line(-6, -2, -7, -14, '#3a3a3a', 6); line(6, -2, 7, -14, '#3a3a3a', 6);
    poly([[-13, -14], [13, -14], [12, -36 + bob], [-12, -36 + bob]], tint || '#8a8f99');
    circ(0, -43 + bob, 8, tint || '#e2b48e');
    poly([[-9, -44 + bob], [9, -44 + bob], [9, -50 + bob], [0, -55 + bob], [-9, -50 + bob]], '#6f7680');
    poly([[6, -40 + bob], [20, -38 + bob], [20, -18], [13, -6], [6, -18]], tint || '#7a4a26');
    line(13, -38 + bob, 13, -8, '#d9b54a', 2); line(7, -26, 19, -26, '#d9b54a', 2);
  } else if (kind === 'support') { // long robe, staff with a glowing orb
    shadow(0, 0, 13);
    poly([[-11, -1], [11, -1], [6, -36 + bob], [-6, -36 + bob]], tint || '#6a4a9a');
    poly([[-5, -24 + bob], [5, -24 + bob], [3, -1], [-3, -1]], '#8c6cc0', null);
    circ(0, -42 + bob, 7, tint || '#ecc7a1');
    poly([[-8, -44 + bob], [8, -44 + bob], [0, -52 + bob]], '#4a3270');
    line(12, 0, 14, -52 + bob, '#7a5a30', 3);
    ctx.fillStyle = 'rgba(160,255,170,0.35)'; ctx.beginPath(); ctx.arc(14, -56 + bob, 9 + Math.sin(anim * 4), 0, 7); ctx.fill();
    circ(14, -56 + bob, 4.5, '#b8ffb8', '#2e6a3a', 1.2);
  } else if (kind === 'hunter') { // feathered wide hat, short cloak, a hawk on the shoulder, bow aimed up
    shadow(0, 0, 14);
    line(-4, -2, -5, -14, '#4a3a22', 4); line(4, -2, 5, -14, '#4a3a22', 4);
    poly([[-10, -14], [10, -14], [8, -34 + bob], [-8, -34 + bob]], tint || '#8a5a2a');
    poly([[-10, -34 + bob], [10, -34 + bob], [12, -22 + bob], [-12, -22 + bob]], '#5a3a1a', null);
    circ(0, -41 + bob, 6.5, tint || '#e0b48c');
    poly([[-14, -45 + bob], [14, -45 + bob], [6, -50 + bob], [-6, -50 + bob]], '#3a2a1a');
    line(6, -50 + bob, 16, -60 + bob, '#d84a2a', 2);
    poly([[-12, -34 + bob], [-20, -40 + bob], [-24, -36 + bob], [-18, -32 + bob]], '#6a5a4a', '#1f1a14', 1); // hawk
    poly([[-20, -40 + bob], [-22, -46 + bob], [-16, -41 + bob]], '#6a5a4a', '#1f1a14', 1);
    ctx.strokeStyle = '#4a2a10'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(12, -38 + bob, 13, -2.4, 0.4); ctx.stroke();
  } else if (kind === 'merchant') { // stout, broad-brimmed hat, a big pack and a coin purse
    shadow(0, 0, 16);
    line(-5, -2, -5, -12, '#3a2a1a', 5); line(5, -2, 5, -12, '#3a2a1a', 5);
    ell(-12, -26 + bob, 9, 13, '#7a5a3a');
    ell(0, -24 + bob, 13, 14, tint || '#c87a2a');
    line(-10, -18 + bob, 10, -18 + bob, '#7a4a1a', 3);
    circ(0, -42 + bob, 7, tint || '#ecc39e');
    ell(0, -48 + bob, 15, 4, '#3a5a4a'); poly([[-7, -48 + bob], [7, -48 + bob], [5, -56 + bob], [-5, -56 + bob]], '#3a5a4a');
    circ(13, -16 + bob, 5, '#d9b54a', '#6a4a1a', 1.2);
  } else if (kind === 'villager') { // small, a bundle on the back
    shadow(0, 0, 9);
    const st = Math.sin(anim * 10) * 3;
    line(-3, -1, -3 - st, -10, '#4a3a2a', 3); line(3, -1, 3 + st, -10, '#4a3a2a', 3);
    poly([[-6, -10], [6, -10], [5, -24], [-5, -24]], '#b07a4a');
    circ(-7, -22, 6, '#d8c49a');
    circ(1, -29, 5, '#e6c09c');
  }
  ctx.restore();
}

function drawProp(p) {
  const { x, y, s } = p;
  if (p.kind === 'tree') {
    shadow(x + 6, y, 18 * s, 7 * s);
    line(x, y, x, y - 18 * s, '#5a3a20', 5 * s);
    ell(x, y - 30 * s, 17 * s, 15 * s, '#3c6a2c'); ell(x - 5 * s, y - 36 * s, 11 * s, 10 * s, '#4f8a3a', null); ell(x + 4 * s, y - 41 * s, 8 * s, 7 * s, '#6aa84a', null);
  } else {
    shadow(x + 3, y, 14 * s, 5 * s);
    poly([[x - 13 * s, y], [x - 10 * s, y - 12 * s], [x + 2 * s, y - 17 * s], [x + 13 * s, y - 8 * s], [x + 12 * s, y]], '#8a8478');
    poly([[x - 10 * s, y - 12 * s], [x + 2 * s, y - 17 * s], [x + 3 * s, y - 9 * s]], '#a9a396', null);
  }
}
function drawBuilding(b) {
  const { x, y, w, d, h } = b, l = x - w / 2, rr = x + w / 2;
  shadow(x + 10, y - 4, w * 0.7, d * 0.5);
  poly([[l, y], [rr, y], [rr, y - h], [l, y - h]], '#d8c8a2');
  poly([[rr, y], [rr + 12, y - d * 0.5], [rr + 12, y - h - d * 0.5], [rr, y - h]], '#b5a37e');
  poly([[l - 6, y - h], [rr + 6, y - h], [rr + 18, y - h - d * 0.5], [x + 6, y - h - 30 - d * 0.3], [x - 2, y - h - 28]], b.roof);
  poly([[x - 6, y], [x + 6, y], [x + 6, y - 18], [x - 6, y - 18]], '#5a3a20');
  poly([[l + 6, y - h + 12], [l + 16, y - h + 12], [l + 16, y - h + 22], [l + 6, y - h + 22]], '#ffe7a0');
}
function drawStall(s) { // crates under a striped awning; rubble when wrecked
  const { x, y } = s;
  shadow(x + 4, y, 30, 9);
  if (s.hp <= 0) { poly([[x - 24, y], [x - 14, y - 10], [x - 2, y - 4], [x + 10, y - 12], [x + 24, y]], '#7a5a3a'); line(x - 18, y - 6, x + 16, y - 16, '#5a3a20', 3); return; }
  poly([[x - 22, y], [x + 22, y], [x + 22, y - 18], [x - 22, y - 18]], '#9a6a3a');
  line(x - 20, y - 1, x - 20, y - 40, '#5a3a20', 3); line(x + 20, y - 1, x + 20, y - 40, '#5a3a20', 3);
  for (let i = 0; i < 4; i++) poly([[x - 26 + i * 13, y - 40], [x - 13 + i * 13, y - 40], [x - 13 + i * 13, y - 50], [x - 26 + i * 13, y - 50]], i % 2 ? '#f2ead2' : '#c83a2a', '#1f1a14', 1);
  circ(x - 8, y - 22, 5, '#e08a2a', null); circ(x + 4, y - 23, 5, '#8ac83a', null); circ(x + 12, y - 21, 4, '#d9b54a', null);
  if (s.hp < tune.stall_hp) hpBar(x, y - 62, s.hp / tune.stall_hp, 34, '#e0b030');
}
function drawWall() {
  const G = M.gate;
  for (let y = TOP + 6; y < BOTTOM; y += 11) {
    if (Math.abs(y - G.y) < 34) continue;
    if (M.sea && y > M.sea) continue;
    poly([[1136, y + 10], [1146, y + 10], [1146, y - 24], [1141, y - 30], [1136, y - 24]], '#8a6238', '#3a2614', 1);
  }
  const hpk = state.gate / tune.gate_hp;
  poly([[1130, G.y + 30], [1152, G.y + 30], [1152, G.y - 44], [1130, G.y - 44]], hpk > 0.5 ? '#6e4a28' : hpk > 0.25 ? '#7a3a22' : '#8a2a1a');
  line(1131, G.y - 20, 1151, G.y - 20, '#3a2614', 3); line(1131, G.y + 6, 1151, G.y + 6, '#3a2614', 3);
  poly([[1126, G.y - 44], [1156, G.y - 44], [1150, G.y - 58], [1132, G.y - 58]], '#5a3a20');
}
function hpBar(x, y, k, w = 30, c = '#6ad04a') {
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x - w / 2 - 1, y - 1, w + 2, 6);
  ctx.fillStyle = k > 0.5 ? c : k > 0.25 ? '#e0b030' : '#e04a30'; ctx.fillRect(x - w / 2, y, w * Math.max(0, k), 4);
}
function bondLine(a, b, label) {
  ctx.strokeStyle = 'rgba(255,215,90,0.75)'; ctx.lineWidth = 2; ctx.setLineDash([5, 6]);
  ctx.beginPath(); ctx.moveTo(a.x, a.y - 4); ctx.lineTo(b.x, b.y - 4); ctx.stroke(); ctx.setLineDash([]);
  if (label) {
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 - 8;
    ctx.font = `bold 13px ${FONT}`; const tw = ctx.measureText(label).width + 12;
    ctx.fillStyle = 'rgba(40,30,10,0.85)'; ctx.fillRect(mx - tw / 2, my - 10, tw, 20);
    text(label, mx, my, 13, '#ffd75a', 'center', true);
  }
}

function drawHeroFigure(h, bob, tint) { // caped hero: look, armor and the weapon in hand
  const L = h.look, pick = k => LOOKS[k][L[k]], wide = [1, 1.18, 0.94][L.body], tall = L.body === 2 ? -4 : 0, color = outfitColor(h) || pick('color');
  const A = HARMOR[h.armor], metal = !h.plain && ['martial', 'engineer'].includes(A.cls), body = h.plain ? '#8a6a44' : metal ? '#9aa3ae' : A.cls === 'wildborn' ? '#5a7a3a' : A.cls === 'arcane' ? '#4a3a7a' : '#6a5030';
  shadow(0, 0, 18 * wide);
  line(-5, -2, -6, -16, '#3a3040', 5); line(5, -2, 6, -16, '#3a3040', 5);
  poly([[-14 * wide, -18 + bob], [-20 * wide, -6], [-4, -12 + bob]], tint || color);
  poly([[-11 * wide, -16], [11 * wide, -16], [9 * wide, -38 + bob + tall], [-9 * wide, -38 + bob + tall]], tint || body);
  poly([[-9 * wide, -30 + bob], [9 * wide, -30 + bob], [7 * wide, -24], [-7 * wide, -24]], color, null);
  const y = -46 + bob + tall, skin = tint || pick('skin');
  if (L.hair === 1) poly([[-9, y - 4], [9, y - 4], [10, y + 14], [-10, y + 14]], pick('hairColor'), null);
  if (L.face === 1) poly([[-7, y - 6], [7, y - 6], [6, y + 3], [1, y + 10], [-5, y + 3]], skin); else if (L.face === 2) poly([[-7, y - 7], [7, y - 7], [7, y + 7], [-7, y + 7]], skin); else circ(0, y, 8, skin);
  circ(2, y - 1, 1.2, pick('eyes'), null); circ(6, y - 1, 1.2, pick('eyes'), null);
  if (L.beard) poly([[-3, y + 4], [7, y + 3], [3, y + (L.beard === 2 ? 14 : 8)]], L.beard === 2 ? pick('hairColor') : 'rgba(40,30,20,0.5)', null);
  if (L.mark === 1) line(3, y + 1, 7, y + 5, '#a04040', 1.2); if (L.mark === 2) line(1, y - 6, 5, y - 2, '#a04040', 1.2); if (L.mark === 3) line(-1, y + 1, 7, y + 2, '#c03030', 2);
  if (L.helmet === 0 && metal) { poly([[-9, y - 2], [9, y - 2], [7, y - 10], [-7, y - 10]], '#c9cfd8'); poly([[-2, y - 10], [2, y - 10], [0, y - 20]], color); }
  else if (L.hair !== 3) { poly([[-8, y - 2], [-6, y - 9], [2, y - 11], [8, y - 4]], pick('hairColor'), null); if (L.hair === 2) circ(-9, y - 4, 4, pick('hairColor'), null); }
  if (h.plain) return; // village clothes: no weapon yet
  const type = HWEAPONS[h.weapon].type, c = ['#d8dde6', '#bfe6ff', '#ffb060', '#ff7ad0'][HWEAPONS[h.weapon].tier];
  if (type === 'sword') line(9, -26 + bob, 21, -52 + bob, c, 4);
  else if (type === 'greatsword') { line(8, -26 + bob, 22, -64 + bob, c, 6); line(4, -28 + bob, 13, -24 + bob, '#d9b54a', 3); }
  else if (type === 'staff') { line(12, 0, 14, -60 + bob, '#5a3a20', 3); circ(14, -63 + bob, 5, c, '#2a5a8a', 1.2); }
  else if (type === 'bow') { ctx.strokeStyle = '#6b4320'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(8, -30 + bob, 17, -1.3, 1.3); ctx.stroke(); line(13, -46 + bob, 13, -14 + bob, c, 1); }
  else if (type === 'relic') { poly([[11, -34 + bob], [21, -37 + bob], [22, -25 + bob], [12, -22 + bob]], '#7a3a2a'); circ(17, -42 + bob, 3, c, null); }
  else if (type === 'seal') { circ(15, -32 + bob, 6, '#d9b54a'); circ(15, -32 + bob, 2.5, c, null); }
  else if (type === 'claws') for (const d of [0, 4, 8]) line(10 + d * 0.5, -24 + bob, 18 + d, -16 + bob, c, 2);
  else if (type === 'gadget') { circ(15, -24 + bob, 7, '#3a3a40'); line(15, -31 + bob, 19, -37 + bob, c, 2); }
  else if (type === 'cannon') { line(2, -28 + bob, 24, -32 + bob, '#4a4a52', 8); circ(25, -32 + bob, 3, c, null); }
  else { line(6, -30 + bob, 20, -34 + bob, '#5a3a20', 4); line(16, -40 + bob, 22, -28 + bob, '#3a2614', 3); }
}
