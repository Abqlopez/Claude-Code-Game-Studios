// PROTOTYPE - NOT FOR PRODUCTION
// node tools/stage6-test.js [map id]: the bot on every campaign map, plus save and resume.
const { load } = require('./run'), { build } = require('../build');
const page = build('dev'), only = process.argv[2];
const ids = JSON.parse(load(page, 'seed=1').run(`JSON.stringify(MAPS.map(m => m.id))`));
let bad = 0;
const SETUP = `classPick = { martial: 'ryo', ranger: 'hask', arcane: 'aldous', engineer: 'kestrane', wildborn: 'osric' }; shopTab = 'martial'; testSquad = SQUAD;`;
const PLAY = `bot.on = true; bot.path = 0; for (let i = 0; i < 60 * 60 * 60 && scene === 'play'; i++) { botStep(); simStep(1 / 60); }`;
for (const [i, id] of ids.entries()) {
  if (only && id !== only) continue;
  const g = load(page, 'seed=1');
  try { console.log(id.padEnd(11), g.run(`${SETUP} startMap(${i}); ${PLAY} (state.won ? 'won' : scene === 'over' ? 'lost w' + state.wave : 'STUCK w' + state.wave) + ' g' + Math.ceil(state.gate) + ' of ' + state.waves.length`)); }
  catch (e) { bad++; console.log(id, 'ERROR', (e.stack || String(e)).split('\n').slice(0, 5).join(' | ')); }
}
if (!only) {
  const g = load(page, 'seed=1');
  const ok = g.run(`let store = {}; localStorage.setItem = (k, v) => { store[k] = v; }; localStorage.getItem = k => store[k] ?? null; localStorage.removeItem = k => { delete store[k]; };
    ${SETUP} startMap(MAPS.findIndex(m => m.id === 'hall')); state.gold = 1500; bot.on = true; for (let i = 0; i < 60 * 600 && state.wave < 5; i++) { botStep(); simStep(1 / 60); }
    const before = [state.wave - 1, state.units.length].join(); bot.on = false; startMap(0); resumeBattle(); const after = [state.wave, state.units.length].join();
    before === after && state.waves.length === 50 && M.id === 'hall' ? 'ok' : 'FAIL ' + before + ' / ' + after`);
  console.log('save/resume', ok); if (ok !== 'ok') bad++;
}
console.log(bad ? bad + ' FAILED' : 'no errors'); process.exit(bad ? 1 : 0);
