// PROTOTYPE - NOT FOR PRODUCTION
// A bot that plays battles by itself: places the hero, buys the squad, upgrades, uses skills, starts waves.
// It draws no random numbers, so the same seed always gives the same battle.
const bot = { on: false, noSupport: false, path: 0, lazy: false, skills: true, wait: 0 };
const BOT_WAIT = 30, BOT_GRID = 24, BOT_CREW = 7; // steps between decisions, spacing of spots it tries, people before it saves for upgrades
const botRange = k => (k === 'mc' ? { value: typeRow()[0] } : CONFIG[k + '_range'] || { value: 100 }).value;
function botSpot(kind) { // the free spot that covers the most road; followers also want their leader
  const R = botRange(kind), lead = isFollower(kind) && state.units.find(l => isLeader(l.kind) && KINDS[l.kind].cls === KINDS[kind].cls);
  const road = []; for (const p of M.roadPaths) for (let d = 60; d < p.total; d += 30) road.push(posAt(p, d));
  let best = null, top = -1;
  const mates = isSupport(kind) && state.units.filter(u => !u.pet && !isSupport(u.kind));
  for (let x = 30; x < 1110; x += BOT_GRID) for (let y = TOP + 30; y < BOTTOM - 10; y += BOT_GRID) {
    if (spotProblem(x, y) || onFlats(x, y)) continue;
    let v = road.filter(q => rdist(q, { x, y }) < R).length;
    if (mates) v = mates.filter(u => rdist(u, { x, y }) < R * 0.9).length * 100 - v; // among the people, back from the road
    if (lead && rdist(lead, { x, y }) <= auraRange(lead) * 0.9) v = v * 1.5 + 2;
    if (v > top) { top = v; best = { x, y }; }
  }
  return best;
}
function botBuy(i) {
  const kind = shopEntries()[i].kind; state.placing = null; choose(i);
  if (state.placing !== kind) return false;
  const p = botSpot(kind); if (!p) { state.placing = null; return false; }
  placeAt(p.x, p.y); return true;
}
function botUpgrade() { // leaders first, one main path and a splash of the next
  const order = state.units.filter(u => u.kind !== 'mc' && !u.pet).sort((a, b) => isLeader(b.kind) - isLeader(a.kind) || a.id - b.id);
  for (const u of order) {
    const n = isLeader(u.kind) ? 3 : 2, main = bot.path % n;
    for (const p of [main, (main + 1) % n]) {
      if (!(isLeader(u.kind) ? canUpLeader(u, p) : canUp(u, p)) || (p !== main && tierOf(u, p) >= 2)) continue;
      if (state.gold < upPrice(u, tierOf(u, p))) return; // save up for it
      state.selected = u; upgrade(p); return;
    }
  }
}
function botSquad(mine) { // a picked squad: a leader from every class first, then followers spread across the classes
  if (mine.length >= 30 || (mine.length >= BOT_CREW + 2 * (pickedClasses().length - 1) && state.gold < 900)) return null;
  const all = [];
  for (const c of pickedClasses()) { shopTab = c; customShop().forEach((e, i) => { if (i) all.push({ c, i, k: e.kind, n: mine.filter(u => u.kind === e.kind).length }); }); }
  const inClass = c => mine.filter(u => KINDS[u.kind] && KINDS[u.kind].cls === c).length;
  return all.filter(e => !(e.n && (isLeader(e.k) || isSupport(e.k))) && !(bot.noSupport && isSupport(e.k)) && !state.gone[e.k])
    .sort((a, b) => isLeader(b.k) - isLeader(a.k) || inClass(a.c) - inClass(b.c) || a.n - b.n || a.i - b.i)[0];
}
function botStep() {
  if (bot.wait-- > 0) return;
  bot.wait = BOT_WAIT;
  const shop = shopEntries(), mine = state.units.filter(u => u.kind !== 'mc' && !u.pet);
  if (!heroUnit()) { botBuy(0); return; }
  const have = k => mine.filter(u => u.kind === k).length;
  const want = shop.map((e, i) => ({ i, k: e.kind, n: have(e.kind), pid: e.pid })).slice(1)
    .filter(e => !(bot.noSupport && (isSupport(e.k) || e.k === 'support')) && !(e.n && (isLeader(e.k) || isSupport(e.k) || e.pid)) && !(e.pid && state.gone[e.pid])).sort((a, b) => a.n - b.n || a.i - b.i)[0];
  if (usingSquad() && pickedClasses().length > 1) {
    const s = botSquad(mine);
    if (s) { shopTab = s.c; if (state.gold >= costOf(s.k) && botBuy(s.i)) return; } else if (!bot.lazy) botUpgrade();
  } else if (want && (bot.lazy || mine.length < BOT_CREW)) { if (state.gold >= costOf(want.k) && botBuy(want.i)) return; }
  else if (!bot.lazy) botUpgrade();
  if (state.phase === 'build') { startWave(); return; }
  if (!bot.skills || !state.enemies.length) return;
  const mc = heroUnit(), foe = state.enemies.filter(e => e.hp > 0 && !hidden(e) && !camo(e)).sort((a, b) => rdist(a, mc) - rdist(b, mc))[0];
  if (!foe || mc.down > 0) return;
  mouse.x = foe.x; mouse.y = aimY(foe);
  if ((state.skillCd <= 0 || state.echoSpare > 0) && rdist(foe, mc) < Math.max(160, botRange('mc'))) { mouse.x = foe.x; mouse.y = foe.y; castEcho(); }
  const i = abils().findIndex(a => a.u.down <= 0 && !(a.u[a.cd] > 0));
  if (i >= 0) useAbility(i);
}
