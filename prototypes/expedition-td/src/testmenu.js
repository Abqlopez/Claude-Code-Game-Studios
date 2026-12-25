// PROTOTYPE - NOT FOR PRODUCTION
// The menu (top right, or the ` key): save slots, and tools for testing. The game waits while it is open.
let menuOpen = false, menuNote = '';
const make = (tag, css, label) => { const e = document.createElement(tag); e.style.cssText = css; if (label) e.textContent = label; return e; };
const MENU_CSS = 'position:fixed;top:4px;right:4px;font:13px Georgia,serif;color:#f2ead2;text-align:right';
const PANE_CSS = 'display:none;margin-top:4px;padding:10px;width:440px;max-height:90vh;overflow:auto;background:#2a2118;border:2px solid #c9a46a;text-align:left';
const BTN_CSS = 'margin:2px;padding:3px 8px;font:13px Georgia,serif;background:#4a3a22;color:#fff4d8;border:1px solid #7a6a4a;cursor:pointer';
const root = make('div', MENU_CSS), pane = make('div', PANE_CSS);
function button(label, act) { const b = make('button', BTN_CSS, label); b.onclick = () => { act(); drawMenu(); b.blur(); }; return b; }
function row(title, ...buttons) { const d = make('div', 'margin:4px 0'); if (title) d.appendChild(make('b', 'margin-right:6px', title)); for (const b of buttons) d.appendChild(b); pane.appendChild(d); }
function toBattle() { if (scene !== 'play') startMap(M ? mapIndex : 0); }
function toWave(n) { toBattle(); Object.assign(state, { wave: n - 1, phase: 'build', queue: [], enemies: [], shots: [], villagers: [] }); state.gold += n * 100; }
const journey = () => { if (!J) J = loadJ(); if (!J) newJourney(); return J; };
function drawMenu() {
  pane.textContent = ''; pane.style.display = menuOpen ? 'block' : 'none';
  if (!menuOpen) return;
  row(T.saves, button(T.export_current, () => { const s = readSave(SAVE_KEY); s ? exportSave(s) : menuNote = T.nothing_to_save; }),
    button(T.import_file, () => importSave(ok => { menuNote = ok ? T.loaded : T.not_a_save; drawMenu(); })));
  for (let n = 1; n <= SLOTS; n++) row(`${n}. ${slotInfo(n)}`,
    button(T.save_here, () => { const s = readSave(SAVE_KEY); menuNote = s && writeSave(slotKey(n), s) ? T.save_done : T.nothing_to_save; }),
    button(T.load, () => { menuNote = useSave(readSave(slotKey(n))) ? T.loaded : T.slot_empty; }),
    button(T.erase, () => writeSave(slotKey(n), null)));
  row(T.test_map, ...MAPS.map((m, i) => button(m.name, () => startMap(i))));
  row(T.test_journey, ...NODES.filter(n => n.type === 'battle').map(n => button(n.name, () => {
    journey().target = n.id; squadPick = J.roster.filter(r => !r.dead).slice(0, slots()).map(r => r.pid); startJourneyBattle(); })));
  row(T.test_wave, ...[1, 5, 10, 15, 20].map(n => button(String(n), () => toWave(n))),
    button('-1', () => toWave(Math.max(1, state.wave))), button('+1', () => toWave(Math.min(state.waves.length, state.wave + 2))));
  row(T.test_squad, ...T.squads.map((s, i) => button(s, () => { testSquad = i; startMap(mapIndex); })));
  row(T.test_weapon, ...Object.keys(HWEAPONS).map(w => button(HWEAPONS[w].name, () => { hero.weapon = w; hero.owned[w] = true; saveHero(); })));
  row(T.test_hero, button(T.unlock_all, () => { for (const k of [...Object.keys(HWEAPONS), ...Object.keys(HARMOR), ...Object.keys(HACC), ...Object.keys(KEEPSAKES)]) hero.owned[k] = true; for (const k in ECHOES) hero.echoes[k] = true; saveHero(); }),
    button(T.add_levels, () => { hero.level += 10; hero.points += 10; saveHero(); }), button(T.fill_bars, () => { for (const k in hero.owned) if (HWEAPONS[k]) hero.fill[k] = 99; saveHero(); }),
    button(T.tabs.stats, () => { journey(); openHero(scene === 'hero' ? heroBack : scene); toggleMenu(); }));
  row(T.test_ending, ...[true, false].map((won, i) => button(T.endings[i], () => { Object.assign(journey(), { over: true, victory: won }); scene = 'end'; })));
  row(T.test_add, button(T.add_gold, () => { toBattle(); state.gold += 1000; }),
    button(T.add_supplies, () => { journey().supplies += 100; saveJ(); }), button(T.add_crowns, () => { journey().crowns = (J.crowns || 0) + 100; saveJ(); }));
  row(T.test_enemy, ...Object.keys(ENEMY).filter(k => !ENEMY[k].small).map(k => button(ENEMY[k].name, () => {
    toBattle(); Object.assign(state, { phase: 'wave', wave: Math.max(1, state.wave), queue: [] }); const f = ENEMY[k].flock || (k === 'fieldrats' ? 8 : 1);
    for (let i = 0; i < f; i++) { const e = spawn(k, 0); e.d = i * 14; } say(T.foe_tip(ENEMY[k].name, T.tip[k]), 6); })));
  row(T.test_status, ...[['Burn', addBurn], ['Poison', addPoison], ['Hushed', addHush]].map(([label, add]) => button(label, () => { toBattle(); state.enemies.forEach(e => add(e)); })));
  row(T.test_bot, button(bot.on ? T.bot_on : T.bot_off, () => { bot.on = !bot.on; if (bot.on) toBattle(); }),
    ...[1, 2, 8].map(k => button('x' + k, () => { toBattle(); state.speed = k; })));
  if (menuNote) row(menuNote);
}
function toggleMenu() { menuOpen = !menuOpen; menuNote = ''; drawMenu(); }
const opener = make('button', BTN_CSS, T.menu); opener.onclick = () => { toggleMenu(); opener.blur(); };
root.appendChild(opener); root.appendChild(pane); document.body.appendChild(root);
addEventListener('keydown', e => { if (e.code === 'Backquote') toggleMenu(); });
