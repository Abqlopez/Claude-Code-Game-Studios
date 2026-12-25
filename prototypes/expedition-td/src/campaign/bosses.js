// PROTOTYPE - NOT FOR PRODUCTION
// ---- Stage 8: the six region bosses (Region Bosses page). Numbers are first guesses -------
// [hp, speed, damage per second to people, gold, gate damage, size]
const BOSS_NUM = { scorched: [3600, 22, 34, 120, 100, 36], solwolf: [3800, 30, 32, 140, 100, 32], lighthouse: [3600, 18, 30, 160, 100, 38], decoylight: [3000, 26, 0, 0, 0, 14],
  warden: [6000, 16, 40, 180, 100, 38], singer: [1100, 20, 14, 30, 20, 20], unchanging: [9000, 16, 40, 300, 100, 40] };
const BOSS_RULE = { burnR: 90, burn: 12, season: 14, switchFor: 3, summer: 1.7, alone: 90, loneDmg: 30, winter: 0.7, winterArmor: 0.7, chill: 150, chillK: 0.3, weakK: 1.5,
  decoyEvery: 9, step: 7, warn: 2, crack: 80, crackFor: 5, rise: 4, choir: 4, freezeEvery: 9, freezeFor: 3, turnEvery: 16, turnBack: 5 };
const boss_ = (key, name, body, c, c2, x = {}) => { ENEMY[key] = creature(name, body, c, c2, Object.assign({ boss: true, unshakable: true }, x)); const [hp, speed, dps, bounty, gate, r] = BOSS_NUM[key]; FOE_NUM[key] = BOSS_NUM[key]; Object.assign(ENEMY[key], { hp, speed, dps, bounty, gate, r }); };
boss_('scorched', 'Scorched Greyback', 'bear', '#3a2a24', '#e8702a', { roar: true });
boss_('solwolf', 'The Solstice Wolf', 'wolf', '#8a9a6a', '#e8f0ff');
boss_('lighthouse', 'The False Lighthouse', 'toad', '#24404a', '#ffe98a', { hidden: true });
boss_('decoylight', 'A light in the fog', 'fish', '#ffe98a', '#fff6c0', { boss: false, decoy: true });
boss_('warden', 'The Buried Warden', 'ox', '#8a7a60', '#c8b088', { res: ['finesse'] });
boss_('singer', 'The Unburied Choir', 'crab', '#b86a8a', '#f0c0d0', { res: ['devotion'] });
boss_('unchanging', 'The Unchanging', 'lion', '#e8e8f0', '#ffd75a', { still: true });
const BOSS_OF = { smolder: 'scorched', solstice: 'solwolf', wreckers: 'lighthouse', sunder: 'warden', cathedral: 'singer', hall: 'unchanging' };
Object.assign(T.sign, { scorched: 'smoke over the wheat', solwolf: 'leaves fall on snow', lighthouse: 'a light that breathes', decoylight: 'a light', warden: 'sand drains away', singer: 'singing under water', unchanging: 'the dust stops' });
Object.assign(T.tip, { scorched: 'He burns whoever stands close. Fight from range.', solwolf: 'Summer: stay together. Winter: it freezes and hardens. Hit it on the switch.', lighthouse: 'The body is Hidden. Mark or detect it; ignore the light.',
  decoylight: 'A fake. It barely matters.', warden: 'Armored. Its steps crack the ground: spread out.', singer: 'A fallen singer rises while others still sing. Drop them together, or Hush them.', unchanging: 'It freezes people and undoes damage. Save big hits for right after it turns back.' });
const bossUnits = (e, r) => state.units.filter(u => u.down <= 0 && Math.hypot(u.x - e.x, (u.y - e.y) / PERSP) <= r);
function tickBosses(dt) {
  const R = BOSS_RULE;
  for (const e of state.enemies) {
    if (e.hp <= 0 || !BOSS_NUM[e.kind]) continue;
    const hush = e.hushT > 0;
    e.bt = (e.bt || 0) + dt;
    if (e.kind === 'scorched') for (const u of bossUnits(e, R.burnR)) hurtUnit(u, R.burn * dt);
    if (e.kind === 'solwolf') {
      const k = Math.floor(e.bt / R.season) % 2, summer = k === 0;
      if (e.season !== k) { if (e.season !== undefined) { e.turnT = R.switchFor; say(summer ? T.summer_now : T.winter_now, 2.5); } e.season = k; }
      e.turnT = Math.max(0, (e.turnT || 0) - dt);
      if (summer) { if (e.mode === 'walk' && !hush) e.d += e.d0speed * (R.summer - 1) * dt; if (!hush) for (const u of state.units) if (u.down <= 0 && !state.units.some(o => o !== u && o.down <= 0 && Math.hypot(o.x - u.x, o.y - u.y) < R.alone) && Math.hypot(u.x - e.x, u.y - e.y) < 260) { hurtUnit(u, R.loneDmg * dt); if (rng() < dt) fx({ type: 'text', x: u.x, y: u.y - 60, s: T.hunted_word, c: '#ff8a7a', t: 0.8 }); } }
      else { e.slowT = 0.2; e.slowK = Math.max(e.slowK, 1 - R.winter); for (const u of bossUnits(e, R.chill)) u.chilledT = state.t + 0.2; }
    }
    if (e.kind === 'lighthouse' && !hush && e.bt > (e.nextDecoy || 1)) { e.nextDecoy = e.bt + R.decoyEvery; for (const o of state.enemies) if (o.kind === 'decoylight' && o.hp > 0) o.hp = 0; const d = spawn('decoylight', e.ri); d.d = Math.min(e.d + 160, M.roadPaths[d.ri].total - 120); const q = posAt(M.roadPaths[d.ri], d.d); d.x = q.x; d.y = q.y; d.life = R.decoyEvery; }
    if (e.kind === 'warden') {
      if (e.bt > (e.nextStep || R.step)) { const st = state.units.filter(u => u.down <= 0); if (e.spot) { for (const u of st) if (Math.hypot(u.x - e.spot.x, (u.y - e.spot.y) / PERSP) <= R.crack) u.crackedT = state.t + R.crackFor; fx({ type: 'ring', x: e.spot.x, y: e.spot.y, r: R.crack, t: 0.5, c: '#c8a060', fill: true }); sfx.slam(); e.spot = null; e.nextStep = e.bt + R.step - R.warn; } else if (st.length) { const u = st[Math.floor(rng() * st.length)]; e.spot = { x: u.x, y: u.y }; e.nextStep = e.bt + R.warn; } }
    }
    if (e.kind === 'unchanging') {
      (e.past || (e.past = [])).push({ t: e.bt, hp: e.hp }); while (e.past.length && e.past[0].t < e.bt - R.turnBack) e.past.shift();
      if (e.bt > (e.nextTurn || R.turnEvery)) { e.nextTurn = e.bt + R.turnEvery; if (!hush && e.past.length) { e.hp = Math.max(e.hp, e.past[0].hp); say(T.turns_back, 2.5); fx({ type: 'ring', x: e.x, y: e.y, r: 120, t: 0.6, c: '#ffffff' }); } }
      if (e.bt > (e.nextStill || R.freezeEvery)) { e.nextStill = e.bt + R.freezeEvery; if (!hush) for (const u of state.units.filter(u => u.down <= 0).sort((a, b) => dist(a, e) - dist(b, e)).slice(0, 2)) u.frozenT = state.t + R.freezeFor; }
    }
  }
  for (const e of state.enemies) if (e.kind === 'decoylight' && (e.life -= dt) <= 0) e.hp = 0;
  const q = state.choir || (state.choir = []); // fallen singers rise while any other still sings
  for (const s of q) s.t -= dt;
  const singing = state.enemies.some(e => e.kind === 'singer' && e.hp > 0);
  if (!singing) q.length = 0;
  for (const s of q.filter(s => s.t <= 0)) { const e = spawn('singer', s.ri); e.d = s.d; const p = posAt(M.roadPaths[e.ri], e.d); e.x = p.x; e.y = p.y; e.hp = e.maxhp * 0.6; e.rose = true; fx({ type: 'text', x: e.x, y: e.y - 40, s: T.it_rises, c: '#ff8ac0', t: 1 }); }
  state.choir = q.filter(s => s.t > 0);
}
killEnemy = (orig => e => { if (e.kind === 'singer' && !(e.hushT > 0) && state.enemies.some(o => o !== e && o.kind === 'singer' && o.hp > 0)) (state.choir || (state.choir = [])).push({ t: BOSS_RULE.rise, ri: e.ri, d: e.d }); return orig(e); })(killEnemy);
spawn = (orig => (kind, ri = 0) => { const e = orig(kind, ri); if (e && BOSS_NUM[kind]) e.d0speed = BOSS_NUM[kind][1]; return e; })(spawn);
hurtEnemy = (orig => (e, dmg, crit = false, type = null, punct = false) => {
  if (e.kind === 'solwolf') dmg *= e.turnT > 0 ? BOSS_RULE.weakK : e.season === 1 ? BOSS_RULE.winterArmor : 1;
  return orig(e, dmg, crit, type, punct);
})(hurtEnemy);
stats = (orig => u => { const st = orig(u); if (state && st.rate) { if (u.chilledT > state.t) st.rate *= 1 - BOSS_RULE.chillK; if (u.crackedT > state.t) st.rate *= 0.5; if (u.frozenT > state.t && !M.campaign) st.rate *= 0.001; } return st; })(stats);
function drawBossTells() {
  for (const e of state.enemies) {
    if (e.hp <= 0 || !BOSS_NUM[e.kind] || e.kind === 'decoylight') continue;
    if (e.spot) { ctx.strokeStyle = '#ff3a2a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(e.spot.x, e.spot.y, BOSS_RULE.crack, BOSS_RULE.crack * PERSP, 0, 0, 7); ctx.stroke(); }
  }
  const b = state.enemies.filter(e => e.hp > 0 && BOSS_NUM[e.kind] && ENEMY[e.kind].boss);
  if (!b.length) return;
  const hp = b.reduce((a, e) => a + e.hp, 0), max = b.reduce((a, e) => a + e.maxhp, 0);
  ctx.fillStyle = '#120e09'; ctx.fillRect(W / 2 - 200, BOTTOM - 24, 400, 12); ctx.fillStyle = '#d8604a'; ctx.fillRect(W / 2 - 200, BOTTOM - 24, 400 * hp / max, 12);
  text(ENEMY[b[0].kind].name, W / 2, BOTTOM - 30, 15, '#fff', 'center', true);
}
companyTick = (orig => dt => { orig(dt); tickBosses(dt); })(companyTick);
drawTwist = (orig => () => { orig(); drawBossTells(); })(drawTwist);
// ---- which boss walks in a boss battle ---------------------------------------------------
campaignWaves = (orig => (m, opt = {}) => {
  const out = orig(m, opt), kind = BOSS_OF[m.id];
  if (kind && (m.bosses || []).length) out.forEach((w, i) => {
    if (i < out.length - 1) { // only the farm region sends a plain Greyback ahead; elsewhere the boss waits for the end
      if (kind !== 'scorched' && w.groups.length > 1) w.groups = w.groups.filter(g => g.kind !== 'greyback');
      return;
    }
    for (const g of w.groups) if (g.kind === 'greyback') { g.kind = kind; if (kind === 'singer') { g.count = BOSS_RULE.choir; g.gap = 1; } }
  });
  return out;
})(campaignWaves);
