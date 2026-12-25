// PROTOTYPE - NOT FOR PRODUCTION
// node tools/menu-test.js  ->  save slots, a broken save, every test-menu button, and one menu-driven battle.
const assert = require('assert'), { load } = require('./run.js'), { build } = require('../build.js');
const g = load(build('test'));
g.run(`titleAction('new'); finishCreate(); J.won = 3; saveJ(); writeSave(slotKey(2), readSave(SAVE_KEY))`);
assert(g.run(`newJourney(); J.won === 0 && useSave(readSave(slotKey(2))) && J.won === 3`), 'slot save and load');
assert(g.run(`!useSave('not json') && !useSave('{"roster":[]}') && !useSave(null) && J.won === 3`), 'bad saves are refused');
const n = g.run(`toggleMenu(); importSave = () => {}; exportSave = () => {};
  const walk = e => e.onclick ? [e] : (e.kids || []).flatMap(walk); let count = 0;
  const total = walk(pane).length;
  for (let i = 0; i < total; i++) { drawMenu(); const b = walk(pane)[i]; if (b) { b.onclick(); count++; menuOpen = false; step(); drawFrame(); menuOpen = true; } }
  count`);
assert(n > 40, 'buttons pressed: ' + n);
g.run(`menuOpen = false; testSquad = 1; startMap(0); bot.on = true; state.speed = 8; for (let i = 0; i < 40000 && scene === 'play'; i++) step()`);
assert(g.run(`scene !== 'play' && state.wave > 3`), 'bot plays through the loop');
console.log('menu test passed:', n, 'buttons,', g.run(`scene + ' at wave ' + state.wave`));
