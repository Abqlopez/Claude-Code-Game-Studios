// PROTOTYPE - NOT FOR PRODUCTION
// node tools/supports-test.js  ->  the same bot, squads, maps and seeds, with the class support and without it.
const { fork } = require('child_process'), { load } = require('./run.js'), { build } = require('../build.js');
const SQUADS = { 1: 'Ryo + Bannerman', 2: 'Hask + Cook', 3: 'Cassia + Cook', 5: 'Vanguard + Bannerman', 6: 'Brynja + Bannerman' };
const SEEDS = 3;
function battle(squad, map, seed, without) {
  const g = load(build('test'), `test=${squad}&map=${map + 1}&seed=${seed}`);
  g.run(`var downs = 0; bot.path = ${seed % 3}; bot.noSupport = ${without}; startMap(${map});
    for (let i = 0; i < 216000 && scene === 'play'; i++) { botStep(); step(); }`);
  return JSON.parse(g.run(`JSON.stringify({ won: state.won, wave: state.wave, gate: Math.ceil(state.gate), downs: state.units.length && state.downs || 0, sup: state.units.filter(u => isSupport(u.kind)).length })`));
}
if (process.argv[2]) {
  const s = +process.argv[2];
  for (let map = 0; map < 3; map++) for (let seed = 1; seed <= SEEDS; seed++) for (const without of [false, true]) process.send(Object.assign(battle(s, map, seed, without), { s, map, seed, without }));
  process.exit(0);
} else {
  const rows = [];
  let left = Object.keys(SQUADS).length;
  for (const s of Object.keys(SQUADS)) { const w = fork(__filename, [s]); w.on('message', r => rows.push(r)); w.on('exit', () => { if (!--left) report(rows); }); }
}
function report(rows) {
  const line = (name, list) => { const n = list.length, avg = k => (list.reduce((a, r) => a + r[k], 0) / n).toFixed(1); console.log(`${name.padEnd(34)} won ${list.filter(r => r.won).length}/${n}  wave ${avg('wave')}  gate ${avg('gate')}  downs ${avg('downs')}`); };
  for (const [s, name] of Object.entries(SQUADS)) for (const without of [false, true]) line(`${name}${without ? ' (without)' : ''}`, rows.filter(r => r.s == s && r.without === without));
  for (const without of [false, true]) line(`ALL ${without ? 'without' : 'with'}`, rows.filter(r => r.without === without));
}
