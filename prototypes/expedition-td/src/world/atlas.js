// PROTOTYPE - NOT FOR PRODUCTION
// ---- Stage 6: every map on one screen --------------------------------------------------------
function openAtlas() { scene = 'atlas'; }
function fightOn(i) { if (pickedClasses().length) { testSquad = SQUAD; shopTab = pickedClasses()[0]; } startMap(i); }
function drawAtlas() {
  buttons = []; clear('#241d14');
  text(T.atlas_title, W / 2, 48, 30, '#ffe2a0', 'center', true);
  text(T.atlas_sub, W / 2, 74, 14, '#d8c8a8', 'center');
  const order = MAPS.map((m, i) => i).sort((a, b) => MAPS[a].region - MAPS[b].region || MAPS[a].waves_n - MAPS[b].waves_n);
  order.forEach((i, n) => {
    const m = MAPS[i], x = 28 + (n % 4) * 308, y = 92 + Math.floor(n / 4) * 92;
    btn(x, y, 296, 84, '', () => fightOn(i));
    text(m.name, x + 148, y + 26, 17, '#fff4d8', 'center', true);
    text(T.atlas_line(m.region, m.campaign ? m.waves_n : 20), x + 148, y + 48, 13, '#9ee7ff', 'center');
    text(m.blurb[1], x + 148, y + 68, 11, '#c9b48a', 'center');
  });
  btn(28, 556, 200, 46, T.squad_button, openSquad);
  btn(240, 556, 240, 46, T.continue_battle, () => resumeBattle(), { off: !savedBattle() });
  btn(1052, 556, 200, 46, T.back, () => { scene = freeLeaders ? 'title' : 'maps'; });
}
