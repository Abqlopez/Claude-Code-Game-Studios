// PROTOTYPE - NOT FOR PRODUCTION
// node tools/parity.js  ->  plays v16 and the current source side by side with the same bot and seed.
// Every number on every person and enemy, and everything drawn, must match. Any argument after -- picks one squad.
const fs = require('fs'), path = require('path'), { fork } = require('child_process'), { load } = require('./run.js'), { build } = require('../build.js');
const OLD_LABEL = 'v16: Brynja group toned down';
const root = path.join(__dirname, '..'), PROBE = `
function probe() { const flat = o => Object.keys(o).sort().filter(k => typeof o[k] !== 'object' || o[k] === null).map(k => k + '=' + o[k]).join();
  return flat(state) + state.units.map(flat) + '|' + state.enemies.map(flat) + '|' + state.shots.length + scene; }
function play(n) { for (let i = 0; i < n && scene === 'play'; i++) { botStep(); step(); } }`;
const pageOld = fs.readFileSync(path.join(root, 'releases/expedition-td-v16.html'), 'utf8');
function pair(q) {
  const a = load(pageOld, q), b = load(build('parity').replace("'parity'", `'${OLD_LABEL}'`), q), bot = fs.readFileSync(path.join(root, 'src/bot.js'), 'utf8');
  a.run(bot); for (const g of [a, b]) g.run(PROBE);
  return [a, b];
}
function battle(squad, map, bp) {
  const both = pair(`test=${squad}&map=${map + 1}&seed=${squad * 10 + map + 1}`);
  for (const g of both) g.run(`bot.path = ${bp}; startMap(${map})`);
  for (let i = 0; ; i++) {
    const [x, y] = both.map(g => { g.run('play(60)'); if (i % 20 === 0) g.run('drawFrame()'); return g.run('probe()'); });
    if (x !== y || both[0].draws() !== both[1].draws()) { let k = 0; while (x[k] === y[k] && k < x.length) k++; return { bad: `squad ${squad} map ${map} second ${i}: ${x.slice(k - 60, k + 60)} <> ${y.slice(k - 60, k + 60)}` }; }
    if (both[0].run('scene') !== 'play' || i > 3000) return { ok: `squad ${squad} map ${map + 1} path ${bp + 1}: ${both[0].run("scene + ' at wave ' + state.wave + ', gate ' + Math.ceil(state.gate)")}, ${i} s` };
  }
}
if (process.argv[2]) { // one worker: the same squad on every map, a different path on each
  const s = +process.argv[2]; for (let m = 0; m < 3; m++) process.send(battle(s, m, m)); process.exit(0);
} else {
  const screens = pair('');
  for (const code of [`drawFrame()`, `titleAction('new'); drawFrame()`, `J.points = 3; J.supplies = 200; scene = 'hero'; drawFrame()`, `heroPerk(0); goNode('millbrook'); drawFrame()`, `startJourneyBattle(); play(1e6); drawFrame()`,
    `finishJourneyBattle(scene === 'results'); drawFrame()`, `scene = 'maps'; drawFrame()`, `scene = 'figures'; drawFrame()`, `J.over = true; scene = 'end'; drawFrame()`, `startMap(1); state.placing = null; hit.add('KeyP'); step(); drawFrame()`, `scene = 'over'; drawFrame()`]) {
    for (const g of screens) g.run(code.includes('drawFrame') && code === 'drawFrame()' ? code.replace('drawFrame()', 'loadMap(0); reset(); drawWorld(); drawHUD()') : code);
    if (screens[0].draws() !== screens[1].draws() || screens[0].run('probe()') !== screens[1].run('probe()')) { console.log('DIFFERENT screen:', code); process.exitCode = 1; break; }
  }
  if (!process.exitCode) console.log('screens and a journey battle: same');
  for (let s = 0; s < 7; s++) { const w = fork(__filename, [String(s)]); w.on('message', r => { console.log(r.ok ? 'same  ' + r.ok : 'DIFFERENT ' + r.bad); if (r.bad) process.exitCode = 1; }); w.on('exit', c => { if (c) process.exitCode = 1; }); }
}
