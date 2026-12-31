// PROTOTYPE - NOT FOR PRODUCTION
// ---- Making the hero, and the campfire screen where the build is changed. ----------------
let heroTab = 'stats', heroBack = 'journey', draft = null, buttons = [], heroNote = '', page = 0;
function btn(x, y, w, h, label, act, o = {}) { // drawn now, clickable until the next frame
  panelBox({ x, y, w, h }, !o.off, !!o.hot);
  text(label, x + w / 2, y + h / 2 + (o.sub ? -5 : 5), o.size || 14, o.off ? '#8a7a62' : o.hot ? '#ffe2a0' : '#fff4d8', 'center', true);
  if (o.sub) text(o.sub, x + w / 2, y + h / 2 + 13, 11, '#c9b48a');
  buttons.push({ x, y, w, h, act: o.off ? () => sfx.deny() : act }); // greyed out means it does nothing
}
function clickButtons() { while (clicks.length) { const c = clicks.shift(), b = buttons.find(b => inR(b, c.x, c.y)); if (b) { b.act(); sfx.place(); } } }
function openCreate() { draft = newHero('martial', 'wayfarer', ''); draft.name = T.default_name; scene = 'create'; }
const lookRows = () => Object.keys(LOOKS);
const lookLabel = (k, i) => typeof LOOKS[k][i] === 'string' && LOOKS[k][i][0] !== '#' ? LOOKS[k][i] : `${i + 1} / ${LOOKS[k].length}`;
function pickClass(c) { const d = newHero(c, CLASSES[c].weapons[0], draft.name); d.look = draft.look; draft = d; }
function finishCreate() {
  if (practice) { hero = unlockAll(draft); saveHero(); scene = 'maps'; return; }
  if (camp) { hero = draft; saveHero(); scene = 'route'; return; }
  hero = draft; newJourney(); J.hero = hero; saveHero(); scene = 'journey'; }
function drawCreate() {
  buttons = []; clear('#241d14');
  text(T.make_your_hero, W / 2, 46, 32, '#ffe2a0', 'center', true);
  btn(60, 74, 300, 36, T.name_is(draft.name), () => { const n = (window.prompt ? window.prompt(T.name_prompt, draft.name) : '') || ''; if (n.trim()) draft.name = n.trim().slice(0, 16); });
  lookRows().forEach((k, i) => {
    const y = 120 + i * 40, n = LOOKS[k].length, v = draft.look[k];
    text(T.look[k], 60, y + 22, 15, '#c9b48a', 'left');
    btn(170, y, 190, 32, lookLabel(k, v), () => { draft.look[k] = (v + 1) % n; });
    if (String(LOOKS[k][v])[0] === '#') circ(190, y + 16, 9, LOOKS[k][v], '#c9a46a', 2);
  });
  drawPerson('mc', 560, 420, 1, clock.now(), { scale: 3.4, hero: draft });
  text(T.choose_class, 820, 92, 16, '#ffd75a', 'left', true);
  Object.entries(CLASSES).forEach(([id, c], i) => btn(820, 104 + i * 40, 380, 34, c.name, () => pickClass(id), { hot: draft.cls === id }));
  text(T.choose_weapon, 820, 330, 16, '#ffd75a', 'left', true);
  CLASSES[draft.cls].weapons.forEach((w, i) => btn(820, 342 + i * 66, 380, 58, HWEAPONS[w].name, () => { const d = newHero(draft.cls, w, draft.name); d.look = draft.look; draft = d; },
    { hot: draft.weapon === w, sub: `${TYPE_NAME[HWEAPONS[w].type]} · ${ECHOES[w].name}` }));
  text(T.armor_is(HARMOR[draft.armor].name, HARMOR[draft.armor].what), 820, 500, 13, '#c9b48a', 'left');
  btn(820, 530, 380, 48, practice ? T.use_hero : T.begin, finishCreate, { hot: true, size: 18 });
  btn(60, 660, 160, 36, T.back, () => { scene = practice ? 'maps' : 'title'; });
}
function openHero(back) { heroBack = back; heroTab = 'stats'; heroNote = ''; page = 0; scene = 'hero'; }
const wallet = () => camp ? camp.crowns : J ? J.supplies : 0;
function pay(n) { if (wallet() < n) { heroNote = T.not_enough_lasting; sfx.deny(); return false; } if (camp) { camp.crowns -= n; saveCamp(); } else { J.supplies -= n; saveJ(); } return true; }
function buyItem(id, price) { if (pay(price)) { hero.owned[id] = true; saveHero(); } }
function pager(list, per) { const pages = Math.ceil(list.length / per) || 1; page %= pages; if (pages > 1) btn(1060, 660, 160, 36, T.more(page + 1, pages), () => { page++; }); return list.slice(page * per, page * per + per); }
const cell = i => ({ x: 60 + (i % 3) * 390, y: 150 + Math.floor(i / 3) * 70 });
function gearGrid(list, worn, wear, priceOf, lines) {
  pager(list, 18).forEach((id, i) => {
    const R = cell(i), L = lines(id), have = hero.owned[id], need = L.needs, price = priceOf(id);
    btn(R.x, R.y, 380, 62, L.name, () => { if (!have) { if (price) buyItem(id, price); else heroNote = T.found_in_the_world; return; } if (need.length) { heroNote = T.needs(need.join(', ')); return; } wear(id); saveHero(); },
      { hot: worn(id), off: !have && !price, sub: have ? (need.length ? T.needs(need.join(', ')) : L.sub) : price ? T.buy_for(price) : T.not_found_yet });
  });
}
let TABS = ['stats', 'weapons', 'echoes', 'armor', 'charms'];
function drawHero() {
  buttons = []; clear('#241d14');
  text(T.hero_title(hero.name, CLASSES[hero.cls].name), 60, 46, 28, '#ffe2a0', 'left', true);
  text(T.hero_line(hero.level, Math.floor(hero.xp), levelCost(hero.level), hero.points, wallet()), 60, 74, 15, '#d8c8a8', 'left');
  (heroTabs || TABS.filter(t => t !== 'outfits')).forEach((t, i) => btn(60 + i * 140, 90, 132, 34, T.tabs[t], () => { heroTab = t; page = 0; heroNote = ''; }, { hot: heroTab === t }));
  drawPerson('mc', 1180, 120, 1, clock.now(), { scale: 1.4, hero });
  if (heroTab === 'outfits') drawOutfits();
  else if (heroTab === 'stats') drawStatsTab();
  else if (heroTab === 'weapons') drawWeaponTab();
  else if (heroTab === 'echoes') drawEchoTab();
  else if (heroTab === 'armor') gearGrid(Object.keys(HARMOR), id => hero.armor === id, id => { hero.armor = id; }, id => HARMOR[id].tier === 0 ? HERO.buyArmor : 0,
    id => ({ name: HARMOR[id].name, needs: missing(HARMOR[id]), sub: HARMOR[id].what }));
  else drawCharmTab();
  if (practice) {
    btn(760, 660, 140, 36, T.add_levels, () => { hero.level += 10; hero.points += 10; saveHero(); });
    btn(910, 660, 140, 36, T.weapon_up, () => { hero.wlv[hero.weapon] = (weaponLevel() + 1) % (HERO.wlvMax + 1); heroNote = T.weapon_now(HWEAPONS[hero.weapon].name, weaponLevel()); saveHero(); });
  }
  text(heroNote, W / 2, 646, 16, '#ffb0a0');
  btn(560, 660, 160, 36, T.done, () => { scene = heroBack; });
}
function drawStatsTab() {
  const gold = wallet();
  STATS.forEach((s, i) => {
    const y = 140 + i * 56, v = hero.stats[s];
    text(T.stat_names[s], 60, y + 26, 18, '#fff4d8', 'left', true); text(String(v), 200, y + 26, 20, '#ffd75a', 'center', true);
    btn(240, y + 4, 44, 36, '+', () => { if (!spendPoint(s)) sfx.deny(); }, { off: hero.points <= 0 || v >= HERO.statMax });
  });
  const st = baseHeroSheet();
  [T.sheet_weapon(HWEAPONS[hero.weapon].name, TYPE_NAME[HWEAPONS[hero.weapon].type]), T.sheet_dmg(st.dmg.toFixed(1), st.rate.toFixed(2)), T.sheet_range(Math.round(st.range), Math.round(st.maxhp)), T.sheet_echo(ECHOES[echoId()] ? ECHOES[echoId()].name : T.no_echo_short)]
    .forEach((s, i) => text(s, 420, 170 + i * 32, 17, '#9ee7ff', 'left'));
  btn(420, 330, 300, 44, T.reset_stats(HERO.resetCost * (hero.resets + 1)), () => { const p = resetStats(wallet()); if (p) { if (camp) { camp.crowns -= p; saveCamp(); } else { J.supplies -= p; saveJ(); } } else heroNote = T.not_enough_lasting; }, { off: gold < HERO.resetCost * (hero.resets + 1) });
}
function baseHeroSheet() { // the hero's numbers outside a battle
  const s = state.mcLevel, hb = state.hb; state.mcLevel = 1; state.hb = {};
  const st = heroStats({ kind: 'mc' }); state.mcLevel = s; state.hb = hb; return st;
}
function drawWeaponTab() {
  pager(Object.keys(HWEAPONS), 15).forEach((id, i) => {
    const R = cell(i), W0 = HWEAPONS[id], have = hero.owned[id], need = missing(W0), lv = weaponLevel(id), price = W0.tier === 0 ? HERO.buyWeapon : 0;
    btn(R.x, R.y, have && (barFull(id) || (lv >= 3 && !hero.echoes['copy_' + id])) ? 270 : 380, 62, `${W0.name}${lv ? ' +' + lv : ''}`, () => {
      if (!have) { if (price) buyItem(id, price); else heroNote = T.found_in_the_world; return; }
      if (need.length) { heroNote = T.needs(need.join(', ')); sfx.deny(); return; }
      hero.weapon = id; saveHero();
    }, { hot: hero.weapon === id, off: !have && !price, sub: !have ? (price ? T.buy_for(price) : T.not_found_yet) : need.length ? T.needs(need.join(', ')) : T.weapon_sub(TYPE_NAME[W0.type], lv < HERO.wlvMax ? Math.min(100, Math.floor((hero.fill[id] || 0) / HERO.wlvBattles[lv] * 100)) : null) });
    if (have && barFull(id)) btn(R.x + 278, R.y, 102, 62, T.smith, () => { if (pay(HERO.wlvGold[lv])) smithUp(id); }, { sub: T.supplies(HERO.wlvGold[lv]), hot: true });
    else if (have && lv >= 3 && !hero.echoes['copy_' + id]) btn(R.x + 278, R.y, 102, 62, T.copy_echo, () => { if (pay(HERO.copyGold)) { hero.echoes['copy_' + id] = hero.echoes[id] = true; saveHero(); } }, { sub: T.supplies(HERO.copyGold) });
  });
}
function drawEchoTab() {
  const have = Object.keys(ECHOES).filter(id => hero.echoes[id] || (hero.owned[id] && ownEcho(id) === id));
  text(T.echo_help(HWEAPONS[hero.weapon].name), 60, 142, 13, '#c9b48a', 'left');
  pager(have, 18).forEach((id, i) => {
    const R = cell(i), E = ECHOES[id], fits = echoFits(id, hero.weapon);
    btn(R.x, R.y + 4, 380, 58, E.name, () => { if (!setEcho(id)) { heroNote = T.does_not_fit; sfx.deny(); } }, { hot: echoId() === id, off: !fits, sub: T.echo_sub(E.fits, E.cd) });
  });
}
function drawCharmTab() {
  const all = [...Object.keys(HACC), ...Object.keys(KEEPSAKES)];
  text(T.charm_help, 60, 142, 13, '#c9b48a', 'left');
  pager(all, 18).forEach((id, i) => {
    const R = cell(i), A = HACC[id] || KEEPSAKES[id], have = hero.owned[id], price = HACC[id] && !HACC[id][2] ? HERO.buyAccessory : 0, slot = hero.acc.indexOf(id);
    btn(R.x, R.y + 4, 380, 58, A[0] + (slot >= 0 ? ` (${slot + 1})` : ''), () => {
      if (!have) { if (price) buyItem(id, price); else heroNote = T.found_in_the_world; return; }
      if (slot >= 0) hero.acc[slot] = null;
      else { const free = hero.acc.indexOf(null), s = KEEPSAKES[id] && hero.acc.some(a => KEEPSAKES[a]) ? hero.acc.findIndex(a => KEEPSAKES[a]) : free >= 0 ? free : 1; if (accessoryFits(id, s)) hero.acc[s] = id; }
      saveHero();
    }, { hot: slot >= 0, off: !have && !price, sub: have ? A[1] : price ? T.buy_for(price) : T.not_found_yet });
  });
}
