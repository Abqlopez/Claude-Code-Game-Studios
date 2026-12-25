// PROTOTYPE - NOT FOR PRODUCTION
// Ancient tech in ruins: one dead turret per map wakes at wave 6 and shoots for anyone.
// Only an Engineer on the field can pay to repair it (level 2) and improve it (level 3).
const RUIN_AT = { village: [610, 205], tide: [620, 195], market: [765, 205] };
const ruinEngineer = () => { const eng = [...leadersOf('engineer'), ...followersOf('engineer')]; return state.units.some(u => u.down <= 0 && eng.includes(u.kind)); };
const ruinHere = () => M && RUIN_AT[M.id];
function tickRuin(dt) {
  if (!ruinHere() || state.wave < CREW_RULE.ruin_wave) return;
  const r = state.ruin || (state.ruin = { lv: 1, cool: 0, aim: 0 });
  r.cool -= dt; r.aim -= dt;
  if (r.cool > 0 || state.phase !== 'wave') return;
  const [x, y] = ruinHere(), L = CREW_RULE.ruin_levels[r.lv - 1];
  let best = null;
  for (const e of state.enemies) if (e.hp > 0 && !(e.charmT > 0) && !e.d.hidden && Math.hypot(e.x - x, e.y - y) < L.range && (!best || e.hp > best.hp)) best = e;
  if (!best) return;
  r.cool = L.rate; r.aim = 0.12; r.tx = best.x; r.ty = best.y - 10;
  const was = SRC; SRC = null; hurtEnemy(best, L.dmg, false, 'artifice', r.lv === 3); SRC = was;
}
function ruinClick(x, y) {
  if (state.placing || !ruinHere() || !state.ruin) return false;
  const [rx, ry] = ruinHere();
  if (Math.hypot(rx - x, ry - 20 - y) > 30) return false;
  const r = state.ruin;
  if (r.lv >= CREW_RULE.ruin_levels.length) say(T.ruin_best, 2);
  else if (!ruinEngineer()) { say(T.ruin_need, 3); sfx.deny(); }
  else if (state.gold < CREW_RULE.ruin_repair) { say(T.ruin_cost(CREW_RULE.ruin_repair), 2); sfx.deny(); }
  else { state.gold -= CREW_RULE.ruin_repair; r.lv++; say(T.ruin_fixed, 2); sfx.gold(); }
  return true;
}
function drawRuin() {
  if (!ruinHere()) return;
  const [x, y] = ruinHere(), r = state.ruin;
  ctx.save();
  ctx.fillStyle = '#6b665c'; ctx.fillRect(x - 18, y - 12, 36, 14);
  ctx.fillStyle = r ? ['#7a8f8a', '#4fa59a', '#e0b34a'][r.lv - 1] : '#55524c'; ctx.fillRect(x - 11, y - 34, 22, 22);
  if (r) {
    ctx.fillStyle = '#d8fff4'; ctx.fillRect(x - 4, y - 28, 8, 8);
    if (r.aim > 0) { ctx.strokeStyle = '#8fffe0'; ctx.lineWidth = 2 + r.lv; ctx.beginPath(); ctx.moveTo(x, y - 24); ctx.lineTo(r.tx, r.ty); ctx.stroke(); }
  }
  ctx.restore();
  text(r ? T.ruin_name + ' ' + r.lv : T.ruin_dead, x, y + 14, 11, '#fff', 'center', true);
}
