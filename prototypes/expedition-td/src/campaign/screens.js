// PROTOTYPE - NOT FOR PRODUCTION
// ---- Stage 7: story scenes, the route map and the campfire ---------------------------------
let storyLines = [], storyAt = 0, storyThen = null, routePage = 1, campTab = 'fire', holdT = 0, cordeliaLine = '';
function drawStory() {
  buttons = []; clear('#17120c');
  text(storyLines[storyAt] || '', W / 2, 300, 24, '#f2ead2', 'center');
  text(T.story_next(storyAt + 1, storyLines.length), W / 2, 420, 14, '#a89880', 'center');
}
function storyStep() { if (clicks.length || pressed('Enter') || pressed('Space')) { clicks.length = 0; if (++storyAt >= storyLines.length) { const f = storyThen; storyThen = null; f(); } } if (pressed('Escape') && storyThen) { const f = storyThen; storyThen = null; f(); } }
function drawBear() {
  buttons = []; clear('#17120c');
  text(T.bear_q, W / 2, 280, 24, '#f2ead2', 'center');
  btn(W / 2 - 320, 360, 300, 60, T.bear_spare, () => { camp.flags.spared = true; saveCamp(); playStop('edge'); }, { hot: true });
  btn(W / 2 + 20, 360, 300, 60, T.bear_fight, () => { camp.flags.spared = false; saveCamp(); playStop('edge'); });
}
function drawRoute() {
  buttons = []; clear('#241d14');
  text(T.route_title, 40, 46, 30, '#ffe2a0', 'left', true);
  text(T.route_line(camp.crowns, camp.joined.length, cp_slots()), 40, 72, 15, '#d8c8a8', 'left');
  [1, 2, 3, 4, 5, 6].forEach(r => { const open = r === 1 || regionDone(r - 1); btn(40 + (r - 1) * 200, 86, 190, 38, T.region_name[r], () => { routePage = r; }, { hot: routePage === r, off: !open }); });
  const list = STOPS.filter(s => Math.floor(s.region) === routePage);
  [list.filter(s => !s.side), list.filter(s => s.side && (stopOpen(s) || !s.hidden))].forEach((col, c) => {
    text(c ? T.side_stops : T.main_road, 40 + c * 610, 152, 17, '#9ee7ff', 'left', true);
    col.forEach((s, i) => {
      const y = 162 + i * 60, x = 40 + c * 610, open = stopOpen(s), done = camp.done[s.id];
      btn(x, y, 590, 54, '', () => { if (open) goStop(s.id); }, { off: !open, hot: open && !done });
      text((done ? '✓ ' : '') + s.name, x + 14, y + 22, 16, open ? '#fff4d8' : '#8a7a62', 'left', true);
      text(T.stop_line(s.waves, s.boss), x + 576, y + 22, 13, '#c9b48a', 'right');
      const q = s.join && !camp.joined.includes(s.join) && (open && (s.quest || s.hidden) ? s.quest || '' : '');
      if (q) text(q, x + 14, y + 42, 12, questOpen(s) ? '#ffb070' : '#9ad08a', 'left');
    });
  });
  if (regionDone(routePage)) btn(650, 556, 200, 46, T.hunt_button, () => hunt(routePage));
  btn(40, 556, 200, 46, T.to_camp, () => { campTab = 'fire'; scene = 'campfire'; }, { hot: true });
  btn(260, 556, 240, 46, T.continue_battle, () => resumeBattle(), { off: !campSaveWaiting() });
  btn(520, 556, 120, 46, T.free_play, startFreePlay, { off: !camp.done.road });
  btn(1060, 556, 180, 46, T.back, leaveCamp);
  (campNote || []).forEach((s, i) => text(s, 40, 626 + i * 18, 14, '#ffd75a', 'left'));
}
function drawCampfire() {
  buttons = []; const region = Math.floor((nextMain() || { region: 6 }).region);
  clear(['#241d14', '#3a2c14', '#14241a', '#1c2428', '#2e2414', '#1c1a28', '#26282c'][region]);
  text(T.camp_title, W / 2, 46, 30, '#ffe2a0', 'center', true);
  text(T.route_line(camp.crowns, camp.joined.length, cp_slots()), W / 2, 72, 14, '#d8c8a8', 'center');
  ctx.fillStyle = '#ff9a3a'; ctx.beginPath(); ctx.ellipse(W / 2, 330, 40 + Math.sin(clock.now() * 6) * 4, 24, 0, 0, 7); ctx.fill();
  ['mc', ...camp.joined.filter(k => !company.gone[k])].forEach((k, i, a) => { const ang = i / a.length * 6.283; drawPerson(k, W / 2 + Math.cos(ang) * 290, 350 + Math.sin(ang) * 130, 1, clock.now()); });
  const spots = [[T.spot_smith, () => openHero('campfire')], [T.spot_fire, () => { fitSquad(); scene = 'campsquad'; }], [T.spot_leaders, openCompany], [T.spot_trader, () => { scene = 'trader'; }], [T.spot_journal, () => { scene = 'journal'; }],
    [T.spot_cordelia, () => { cordeliaLine = CORDELIA_LINES[camp.won % CORDELIA_LINES.length]; scene = 'cordelia'; }], [T.spot_quests(questList().length), () => { scene = 'quests'; }], [T.spot_map, () => { scene = 'route'; }]];
  spots.forEach(([s, f], i) => btn(22 + i * 155, 556, 150, 54, s, f, { hot: i === 7 }));
}
function drawCampSquad() {
  buttons = []; clear('#241d14');
  text(T.camp_squad(cp_slots()), W / 2, 50, 26, '#ffe2a0', 'center', true);
  const n = Object.values(camp.squad).filter(Boolean).length;
  CLASS_ORDER.forEach((c, col) => {
    text(T.class_name[c], 152 + col * 244, 118, 20, '#9ee7ff', 'center', true);
    camp.joined.filter(k => KINDS[k].cls === c).forEach((k, row) => {
      const x = 40 + col * 244, y = 132 + row * 138, on = camp.squad[c] === k, out = unavailable(k);
      btn(x, y, 224, 128, '', () => { if (out) return; if (on) delete camp.squad[c]; else if (camp.squad[c] || n < cp_slots()) camp.squad[c] = k; else sfx.deny(); saveCamp(); }, { hot: on, off: !!out });
      drawPerson(k, x + 36, y + 90, 1, clock.now(), { scale: 1.1 });
      text(KINDS[k].short, x + 76, y + 40, 17, on ? '#ffe2a0' : '#fff4d8', 'left', true);
      if (out) text(T['is_' + out], x + 76, y + 66, 13, '#ff8a7a', 'left', true);
    });
  });
  btn(1060, 556, 180, 46, T.back, () => { scene = 'campfire'; });
}
function drawTrader() {
  buttons = []; clear('#241d14');
  text(T.trader_title(camp.crowns), W / 2, 80, 26, '#ffe2a0', 'center', true);
  const hub = camp.done.greyback;
  const goods = [['potion', T.buy_potion(camp.potions), () => camp.potions++, false], ['lantern', T.buy_lantern(camp.lanterns), () => camp.lanterns++, !hub], ['amulet', camp.amulet ? T.have_amulet : T.buy_amulet, () => { camp.amulet = true; }, !hub || camp.amulet]];
  goods.forEach(([k, label, give, off], i) => btn(340, 150 + i * 90, 600, 70, label, () => { if (camp.crowns >= CAMP_PRICE[k]) { camp.crowns -= CAMP_PRICE[k]; give(); saveCamp(); sfx.gold(); } else sfx.deny(); }, { off: off || camp.crowns < CAMP_PRICE[k], size: 17, sub: T.price(CAMP_PRICE[k]) }));
  btn(1060, 556, 180, 46, T.back, () => { scene = 'campfire'; });
}
function drawJournal() {
  buttons = []; clear('#241d14');
  text(T.spot_journal, W / 2, 50, 28, '#ffe2a0', 'center', true);
  (camp.journal.length ? camp.journal.slice(-18) : [T.journal_empty]).forEach((s, i) => text(s, 60, 100 + i * 25, 14, '#f2ead2', 'left'));
  btn(1060, 556, 180, 46, T.back, () => { scene = 'campfire'; });
}
function drawCordelia() {
  buttons = []; clear('#140d08');
  ctx.fillStyle = '#ff9a3a'; ctx.beginPath(); ctx.ellipse(W / 2, 460, 36 + Math.sin(clock.now() * 4) * 3, 20, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#7a4a5a'; ctx.beginPath(); ctx.ellipse(W / 2, 360, 90, 70, 0, 0, 7); ctx.fill();
  text(cordeliaLine, W / 2, 200, 22, '#f2ead2', 'center');
  text(T.get_up, W / 2, 620, 13, '#8a7a62', 'center');
}
