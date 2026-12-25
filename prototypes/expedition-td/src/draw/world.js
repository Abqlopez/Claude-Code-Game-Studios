// PROTOTYPE - NOT FOR PRODUCTION
function drawWorld() {
  ctx.save();
  if (state.shake > 0) ctx.translate((rng.view() - 0.5) * 32 * state.shake, (rng.view() - 0.5) * 32 * state.shake);
  drawGround();
  const tp = tidePhase();
  if (M.tide && tp !== 'low') { // the tide: water creeping over the flats (the tell), then covering them
    const p = state.tideT % (tune.tide_low + tune.tide_warn + tune.tide_high);
    const k = tp === 'warn' ? (p - tune.tide_low) / tune.tide_warn : 1;
    ctx.fillStyle = `rgba(70,140,190,${tp === 'warn' ? 0.25 + 0.25 * k : 0.6})`;
    ctx.beginPath(); ctx.ellipse(M.tide.x, M.tide.y + M.tide.ry * (1 - k) * 0.6, M.tide.rx * (0.4 + 0.6 * k), M.tide.ry * (0.4 + 0.6 * k), 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(230,245,255,0.7)'; ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) { const x = M.tide.x - 200 + i * 100, y = M.tide.y + Math.sin(state.t * 2 + i) * 10; ctx.beginPath(); ctx.moveTo(x - 20, y); ctx.quadraticCurveTo(x, y - 6, x + 20, y); ctx.stroke(); }
  }
  for (const t of state.traps) { // Hask's traps
    if (t.big) { ell(t.x, t.y, 26, 26 * PERSP, '#2a2016', '#6a5030', 2); for (let i = 0; i < 5; i++) line(t.x - 16 + i * 8, t.y, t.x - 16 + i * 8, t.y - 7, '#a89070', 2); }
    else { ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(t.x, t.y, 12, 12 * PERSP, 0, 0, 7); ctx.stroke(); line(t.x - 9, t.y - 2, t.x + 9, t.y + 2, '#8a6a3a', 2); }
  }
  for (const u of state.units) if (u.sh && u.b >= 3) { ell(u.sh.x, u.sh.y, spikeR(u), spikeR(u) * PERSP, 'rgba(160,170,190,0.22)', 'rgba(200,210,225,0.7)', 1.5); for (let i = 0; i < 6; i++) { const a = i * 1.047; line(u.sh.x, u.sh.y - 10, u.sh.x + Math.cos(a) * 17, u.sh.y - 10 + Math.sin(a) * 11, '#c8ccd4', 3); } drawKite(u.sh.x, u.sh.y + 6, '#33373e', 1.05); }
  for (const f of state.flares) { const k = Math.min(1, f.t); ctx.globalAlpha = k; ell(f.x, f.y, f.r, f.r * PERSP, 'rgba(255,190,90,0.22)', 'rgba(255,220,140,0.8)', 1.5); circ(f.x, f.y - 6, 4 + Math.sin(state.t * 20), '#fff2c0', '#ff9a3a', 2); ctx.globalAlpha = 1; }
  for (const u of state.units) if (u.kind === 'cassia' && u.b >= 5 && u.down <= 0) { const R = stats(u).range; ell(u.x, u.y, R, R * PERSP, 'rgba(255,190,90,0.08)', null); }
  for (const z of state.hz) ell(z.x, z.y, z.r, z.r * PERSP, z.c + '44', z.c, 1.5);
  for (const z of state.zones) { // frost fields
    ctx.fillStyle = `rgba(190,230,255,${0.25 + 0.15 * Math.sin(state.t * 6)})`; ctx.strokeStyle = 'rgba(220,245,255,0.9)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(z.x, z.y, z.r, z.r * PERSP, 0, 0, 7); ctx.fill(); ctx.stroke();
  }
  for (const e of state.enemies) if (e.mode === 'tell') { // burrower: the ground rumbles and cracks
    const k = 1 - e.t / (e.tmax || tune.burrower_tell);
    ctx.strokeStyle = `rgba(50,30,15,${0.5 + 0.5 * k})`; ctx.lineWidth = 2.5;
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9 + 0.3, len = 8 + 26 * k;
      ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x + Math.cos(a) * len, e.y + Math.sin(a) * len * 0.5);
      ctx.lineTo(e.x + Math.cos(a + 0.3) * len * 1.3, e.y + Math.sin(a + 0.3) * len * 0.65); ctx.stroke();
    }
    ell(e.x, e.y, 10 + 18 * k, (10 + 18 * k) * 0.45, `rgba(110,80,50,${0.4 + 0.4 * k})`, null);
    for (let i = 0; i < 4; i++) { const a = e.t * 9 + i * 1.6; circ(e.x + Math.cos(a) * 14 * k, e.y - 4 - Math.abs(Math.sin(a * 2)) * 10, 2, 'rgba(140,110,70,0.8)', null); }
    text('!', e.x, e.y - 30 - Math.sin(state.t * 12) * 3, 26, '#ff6a3a', 'center', true);
  }
  for (const e of state.enemies) if (e.mode === 'shadow') { // flyer: a shadow sweeps over the ground first
    const k = 1 - e.t / (e.tmax || tune.flyer_tell), sx = 20 + k * 90;
    ctx.fillStyle = `rgba(20,10,30,${0.2 + 0.35 * k})`;
    ctx.beginPath(); ctx.moveTo(sx + 14, e.y); ctx.lineTo(sx - 26, e.y - 10 * (0.6 + k)); ctx.lineTo(sx - 18, e.y); ctx.lineTo(sx - 26, e.y + 10 * (0.6 + k)); ctx.closePath(); ctx.fill();
    text('!', sx, e.y - 24 - Math.sin(state.t * 12) * 3, 22, '#c8a0ff', 'center', true);
  }
  for (const e of state.enemies) if (e.windup > 0) {
    const k = 1 - e.windup / e.wmax;
    ctx.fillStyle = `rgba(255,60,30,${0.12 + 0.25 * k})`; ctx.beginPath(); ctx.ellipse(e.sx, e.sy, tune.alpha_slam_radius, tune.alpha_slam_radius * PERSP, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#ff4a2a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(e.sx, e.sy, tune.alpha_slam_radius * (1.4 - 0.4 * k), tune.alpha_slam_radius * PERSP * (1.4 - 0.4 * k), 0, 0, 7); ctx.stroke();
  }
  // bonds: dashed gold lines between people who fight better together
  const drawn = new Set();
  for (const u of state.units) for (const b of u.bonds || []) {
    const key = [u.id, b.partner.id].sort().join('-') + b.name; if (drawn.has(key)) continue; drawn.add(key);
    const lv = state.mode === 'journey' ? bondLevel(u.pid, b.partner.pid) : 1;
    bondLine(u, b.partner, (state.selected === u || state.selected === b.partner) ? b.name + (lv > 1 ? T.lv + lv : '') : null);
  }
  const sel = state.selected;
  if (sel) {
    const st = stats(sel);
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(sel.x, sel.y, st.range, st.range * PERSP, 0, 0, 7); ctx.fill(); ctx.stroke();
  }
  for (const l of state.units) if (isLeader(l.kind) && l.down <= 0 && (state.selected === l || isFollower(state.placing))) {
    const r = auraRange(l); ctx.save(); ctx.setLineDash([8, 6]); ctx.strokeStyle = 'rgba(255,215,90,0.9)'; ctx.fillStyle = 'rgba(255,215,90,0.07)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(l.x, l.y, r, r * PERSP, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  const placing = scene === 'play' && state.placing && mouse.y < BOTTOM;
  if (placing) {
    const prob = spotProblem(mouse.x, mouse.y), hg = onHill(mouse.x, mouse.y);
    const st = stats({ kind: state.placing, high: hg, a: 0, b: 0, bonds: [] });
    ctx.strokeStyle = prob ? 'rgba(255,90,70,0.9)' : 'rgba(255,255,255,0.9)'; ctx.fillStyle = prob ? 'rgba(255,60,40,0.12)' : 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(mouse.x, mouse.y, st.range, st.range * PERSP, 0, 0, 7); ctx.fill(); ctx.stroke();
    if (!prob) for (const b of bondsAt(state.placing, mouse.x, mouse.y, null)) bondLine({ x: mouse.x, y: mouse.y }, b.partner, b.name);
  }
  drawCrewGround(); drawRuin(); drawTwist();
  const items = [];
  for (const p of PROPS) items.push({ y: p.y, draw: () => drawProp(p) });
  for (const b of M.buildings) items.push({ y: b.y, draw: () => drawBuilding(b) });
  for (const s of state.stalls) items.push({ y: s.y, draw: () => drawStall(s) });
  items.push({ y: M.gate.y + 30, draw: drawWall });
  crewItems(items);
  for (const u of state.units) items.push({ y: u.y, draw: () => drawUnit(u) });
  items.push({ y: H, draw: drawSupports });
  for (const v of state.villagers) items.push({ y: v.y, draw: () => drawPerson('villager', v.x, v.y, v.face, v.anim) });
  for (const e of state.enemies) if (!hidden(e) && !isAir(e)) items.push({ y: e.y, draw: () => drawFoe(e) });
  if (placing) items.push({ y: mouse.y, draw: () => { ctx.globalAlpha = 0.65; drawPerson(state.placing, mouse.x, mouse.y, 1, state.t, { hero }); ctx.globalAlpha = 1; } });
  items.sort((a, b) => a.y - b.y).forEach(i => i.draw());
  for (const e of state.enemies) if (isAir(e)) drawFoe(e); // flyers above everything
  for (const s of state.shots) {
    const a = s.ang || 0;
    if (s.kind === 'bolt') { line(s.x - Math.cos(a) * 10, s.y - Math.sin(a) * 10, s.x, s.y, '#9ee7ff', 3); circ(s.x, s.y, 2.5, '#e8fbff', null); }
    else if (s.kind === 'orb') circ(s.x, s.y, 5, '#bfe6ff', '#4a8ac8', 1.5);
    else if (s.kind === 'star') { ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(state.t * 20); line(-4, 0, 4, 0, '#d8dde6', 2); line(0, -4, 0, 4, '#d8dde6', 2); ctx.restore(); }
    else if (s.kind === 'bolt2') line(s.x - Math.cos(a) * 9, s.y - Math.sin(a) * 9, s.x, s.y, '#ffd0a0', 2.5);
    else if (s.kind === 'blast') { circ(s.x, s.y, s.payload ? 9 : 5, '#ff9a3a', '#5a2a10', 2); }
    else if (s.kind === 'net') { circ(s.x, s.y, 7, 'rgba(230,220,190,0.4)', '#e8dcb8', 1.5); line(s.x - 5, s.y - 5, s.x + 5, s.y + 5, '#e8dcb8', 1); line(s.x + 5, s.y - 5, s.x - 5, s.y + 5, '#e8dcb8', 1); }
    else if (s.kind === 'snipe') line(s.x - Math.cos(a) * 26, s.y - Math.sin(a) * 26, s.x, s.y, '#fff2a0', 3);
    else line(s.x - Math.cos(a) * 12, s.y - Math.sin(a) * 12, s.x, s.y, s.crit ? '#ffd75a' : s.net ? '#bfe6ff' : '#f2ead2', 2);
  }
  for (const f of state.fx) {
    const k = f.t / f.max;
    if (f.type === 'text') text(f.s, f.x, f.y - (1 - k) * 22, 15, f.c, 'center', true);
    else if (f.type === 'ring') {
      ctx.strokeStyle = f.c; ctx.globalAlpha = k; ctx.lineWidth = 3;
      const rr = f.r * (1.1 - 0.3 * k);
      ctx.beginPath(); ctx.ellipse(f.x, f.y, rr, rr * PERSP, 0, 0, 7); ctx.stroke();
      if (f.fill) { ctx.fillStyle = f.c; ctx.globalAlpha = k * 0.2; ctx.fill(); }
      ctx.globalAlpha = 1;
    } else if (f.type === 'puff') { ctx.globalAlpha = k; ell(f.x, f.y - 6, f.r * (1.4 - k), f.r * 0.6 * (1.4 - k), '#c8b890', null); ctx.globalAlpha = 1; }
    else if (f.type === 'heal') { ctx.globalAlpha = k; text('+', f.x, f.y - (1 - k) * 18, 20, '#7dff7d', 'center', true); ctx.globalAlpha = 1; }
    else if (f.type === 'spear') { ctx.globalAlpha = k; line(f.x, f.y - 26, f.x2, f.y2 - 12, '#6a4a28', 4); circ(f.x2, f.y2 - 12, 4, '#d8dde6'); ctx.globalAlpha = 1; }
    else if (f.type === 'swing') { ctx.strokeStyle = `rgba(255,255,255,${k})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(f.x + f.face * 14, f.y - 24, 18, f.face > 0 ? -1.2 : 1.9, f.face > 0 ? 1.2 : 4.3); ctx.stroke(); }
    else if (f.type === 'beam') { ctx.globalAlpha = k; line(f.x, f.y, f.x2, f.y2, f.c || '#bff4ff', (f.w || 6) * k + 1); ctx.globalAlpha = 1; }
    else if (f.type === 'storm') {
      for (let i = 0; i < 10; i++) {
        const a = (i * 2.39 + f.t * 3) % 6.28, rr = f.r * ((i * 0.37 + f.t) % 1);
        const x = f.x + Math.cos(a) * rr, y = f.y + Math.sin(a) * rr * 0.6;
        line(x - 3, y - 24, x, y - 4, '#f2ead2', 2);
      }
    }
  }
  if (placing) { // what the spot gives, or why it is blocked
    const prob = spotProblem(mouse.x, mouse.y), hg = onHill(mouse.x, mouse.y), fl = onFlats(mouse.x, mouse.y);
    const label = prob || (hg ? T.range_high_ground_sees_over(Math.round(tune.high_ground_range * 100))
      : fl ? T.the_flats_flooded_at_high : T.click_or_enter_to_place(KINDS[state.placing].name));
    ctx.font = `15px ${FONT}`; const tw = ctx.measureText(label).width + 20;
    ctx.fillStyle = 'rgba(20,16,10,0.85)'; ctx.fillRect(mouse.x - tw / 2, mouse.y + 14, tw, 26);
    text(label, mouse.x, mouse.y + 27, 15, prob ? '#ff9a8a' : hg ? '#bff0a0' : fl ? '#9ad0ff' : '#fff');
  }
  ctx.restore();
}
function drawUnit(u) {
  if (u === state.selected) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(u.x, u.y, 20, 8, 0, 0, 7); ctx.stroke(); }
  if (u.unbreakT > 0 || (u.kind === 'mc' && state.guardT > 0)) { ctx.fillStyle = 'rgba(255,226,138,0.35)'; ctx.beginPath(); ctx.ellipse(u.x, u.y - 24, 26, 34, 0, 0, 7); ctx.fill(); }
  if (u.rallyT > 0) { ctx.strokeStyle = 'rgba(255,207,106,0.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(u.x, u.y, 22, 9, 0, 0, 7); ctx.stroke(); }
  drawPerson(u.kind, u.x, u.y - (u.down > 0 ? 6 : 0), u.face, u.anim, { down: u.down > 0, flash: u.flash > 0, tiers: [u.a, u.b, u.c || 0], hero });
  if (flooded(u) && u.down <= 0) { ctx.fillStyle = 'rgba(70,140,190,0.75)'; ctx.beginPath(); ctx.ellipse(u.x, u.y - 8, 20, 9, 0, 0, 7); ctx.fill(); }
  else if (M.tide && tidePhase() === 'warn' && onFlats(u.x, u.y)) text('~', u.x + 16, u.y - 56, 20, '#9ad0ff', 'center', true);
  const st = stats(u);
  if (u.down > 0) {
    const k = u.down / u.downMax;
    ctx.strokeStyle = '#ff8a7a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(u.x, u.y - 40, 10, -Math.PI / 2, -Math.PI / 2 + k * 6.283); ctx.stroke();
    text(Math.ceil(u.down) + '', u.x, u.y - 40, 13, '#fff', 'center', true);
  } else if (u.hp < st.maxhp) hpBar(u.x, u.y - (u.kind === 'mc' ? 74 : 64), u.hp / st.maxhp, 30, '#6ad04a');
  if (u.blind && u.down <= 0) { // enemies in range, but trees or buildings block every shot
    ctx.fillStyle = 'rgba(30,20,10,0.8)'; ctx.fillRect(u.x - 40, u.y - 92, 80, 18);
    text(T.no_line_of_sight, u.x, u.y - 83, 13, '#ffd0a0', 'center', true);
  }
  if (u.kind === 'mc') text(T.lv_2 + state.mcLevel, u.x, u.y + 14, 13, '#9ee7ff', 'center', true);
  else if (u.name) text(u.name + (u.a + u.b > 0 ? ` ${u.a}-${u.b}` : ''), u.x, u.y + 14, 13, '#fff', 'center', true);
  else if (isLeader(u.kind)) text(`${KINDS[u.kind].short} ${u.a}-${u.b}-${u.c}`, u.x, u.y + 14, 13, '#ffd75a', 'center', true);
  else if (u.a + u.b > 0) text(`${u.a}-${u.b}`, u.x, u.y + 14, 13, '#fff', 'center', true);
  if (isFollower(u.kind) && u.down <= 0 && leaderFor(u)) { ctx.strokeStyle = 'rgba(255,215,90,0.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(u.x, u.y, 16, 6, 0, 0, 7); ctx.stroke(); }
  if (u.down > 0 && u.pid && state.mode === 'journey') {
    ctx.fillStyle = 'rgba(60,10,10,0.85)'; ctx.fillRect(u.x - 52, u.y - 76, 104, 18);
    text(T.click_pull_back, u.x, u.y - 67, 13, '#ffb0a0', 'center', true);
  }
}
function drawFoe(e) {
  if (e.mode === 'gather') ctx.globalAlpha = 0.9;
  if (camo(e)) ctx.globalAlpha = 0.4; // camo: you can see it, your towers can't
  drawEnemy(e.kind, e.x, e.y, e.face, e.anim, { e, flash: e.flash > 0, grounded: e.grounded || e.groundT > 0 });
  ctx.globalAlpha = 1;
  if (e.caughtT > 0 && e.catcher) { line(e.catcher.x, e.catcher.y - 24, e.x, e.y - 12, '#6a4a28', 3); ctx.strokeStyle = '#c8c8d0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(e.x, e.y - 12, ENEMY[e.kind].r * 0.8, 5, 0, 0, 7); ctx.stroke(); }
  const top = isAir(e) ? ALT + 26 : ENEMY[e.kind].boss ? 116 : ENEMY[e.kind].r * 2 + 8;
  if (e.stun > 0) text('*', e.x, e.y - top - 10, 18, '#ffe28a', 'center', true);
  if (e.markT > 0) text(T.v, e.x + 14, e.y - top - 8, 15, '#ff8a3a', 'center', true);
  if (e.bounty) text('$', e.x - (ENEMY[e.kind].boss ? 48 : 24), e.y - top, 17, '#ffd75a', 'center', true);
  const tags = [];
  if (e.weak > 0) tags.push(['W' + e.weak, '#c89cff']);
  if (e.bleed > 0) tags.push(['B' + e.bleed, '#ff6a6a']);
  if (e.snareT > 0) tags.push([T.sn, '#bff0a0']);
  if (e.sunderT > 0 && e.res.length) tags.push([T.sd, '#d8d8d8']);
  if (e.staggerT > 0) tags.push(['!', '#ffe28a']);
  if (e.lowT > 0) tags.push([T.lo, '#ffb060']);
  if (e.burnT > 0) tags.push(['F', '#ff8a3a']);
  if (e.poisonT > 0) tags.push(['P', '#9ee07a']);
  if (e.hushT > 0) tags.push(['H', '#8fb4ff']);
  tags.forEach((t, i) => text(t[0], e.x - (tags.length - 1) * 11 + i * 22, e.y - top - 14, 12, t[1], 'center', true));
  if (e.hp < e.maxhp) hpBar(e.x, e.y - top, e.hp / e.maxhp, ENEMY[e.kind].boss ? 70 : 26, '#e05a4a');
  const rs = e.res.length && e.res;
  if (rs && !hidden(e)) { // a small shield in the resisted type's colour
    const bw = ENEMY[e.kind].boss ? 70 : 26, sx = e.x - bw / 2 - 9, sy = e.y - top - 4;
    ctx.fillStyle = DTYPES[rs[0]].c; ctx.strokeStyle = '#2a2118'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(sx - 6, sy - 6); ctx.lineTo(sx + 6, sy - 6); ctx.lineTo(sx + 6, sy + 1); ctx.lineTo(sx, sy + 7); ctx.lineTo(sx - 6, sy + 1); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
}
