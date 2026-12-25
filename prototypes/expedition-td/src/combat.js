// PROTOTYPE - NOT FOR PRODUCTION
// ---- Simulation -------------------------------------------------------------------------
function enemiesInRange(u, r, air) {
  return state.enemies.filter(e => e.hp > 0 && !hidden(e) && e.mode !== 'gather' && !(e.charmT > 0) && (air || !isAir(e))
    && (rdist(e, u) <= r || (state.huntOn && e.markT > 0 && rdist(e, u) <= r * NUM.enemiesInRange.rdist_limit)) && detects(u, e));
}
const aimY = e => e.y - (isAir(e) ? ALT : 10);
function progress(e) {
  if (e.mode === 'walk') return e.d / M.roadPaths[e.ri].total;
  if (isAir(e)) return 1 - dist(e, M.gate) / NUM.progress.amount;
  return NUM.progress.amount_2;
}
function shoot(u, e, kind, dmg, extra = {}) {
  state.shots.push(Object.assign({ x: u.x, y: u.y - 34, e, kind, dmg, src: u, type: dtypeOf(u), speed: kind === 'snipe' ? NUM.shoot.speed_snipe : NUM.shoot.speed }, extra));
}
