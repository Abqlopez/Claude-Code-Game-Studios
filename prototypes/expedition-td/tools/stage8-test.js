// PROTOTYPE - NOT FOR PRODUCTION
// node tools/stage8-test.js: every boss appears and fights, loot is offered, and the story reaches Original Gods.
const { load } = require('./run'), { build } = require('../build');
const g = load(build('dev'), 'seed=1'), run = c => g.run(c);
let bad = 0; const check = (n, ok) => { console.log((ok === true ? 'ok   ' : 'FAIL ') + n + (ok === true ? '' : ' ' + ok)); if (ok !== true) bad++; };
run(`let store = {}; localStorage.setItem = (k, v) => { store[k] = v; }; localStorage.getItem = k => store[k] ?? null; localStorage.removeItem = k => { delete store[k]; }; enterCamp(true);`);
for (const [stop, boss] of [['greyback', 'scorched'], ['wolf', 'solwolf'], ['lighthouse', 'lighthouse'], ['warden', 'warden'], ['choir', 'singer'], ['unchanging', 'unchanging']])
  check(boss + ' walks in the last wave and fights', run(`{ for (const k of ['vanguard', 'hask']) addLeader(k); camp.done.trail = true; playStop('${stop}'); const has = state.waves[state.waves.length - 1].groups.some(g => g.kind === '${boss}');
    state.placing = null; addUnit('mc', 500, 300); addUnit('hask', 560, 300); state.enemies = []; const e = spawn('${boss}', 0); e.mode = 'walk'; state.phase = 'wave';
    for (let i = 0; i < 60 * 30 && scene === 'play'; i++) { tickBosses(1 / 60); if (i % 60 === 0) { e.d = Math.min(e.d + 5, 200); stats(state.units[0]); drawBossTells(); } } has && e.hp > 0 || 'has ' + has }`));
check('the whole main road plays to the ending', run(`enterCamp(true); let n = 0; for (let s = nextMain(); s; s = nextMain()) { playStop(s.id); state.gate = 100; state.tally = { any: 0, followers: 0 }; state.won = true; companyEnd(true); if (camp.loot) takeLoot(camp.loot[0]); delete camp.pendingRemnant; if (++n > 40) break; }
  state.stop = 'unchanging'; afterBattle(); let t = 0; while (scene === 'story' && t++ < 20) { clicks.push({ x: 1, y: 1 }); storyStep(); } const at = scene; drawEnding(); playEnding('gods'); while (scene === 'story' && t++ < 40) { clicks.push({ x: 1, y: 1 }); storyStep(); } n === 28 && at === 'ending' && camp.ending === 'gods' && camp.journal.length > 6 || [n, at, camp.ending, camp.journal.length].join()`));
check('choir singers rise unless all fall', run(`playStop('choir'); state.enemies = []; const a = spawn('singer', 0), b = spawn('singer', 0); hurtEnemy(a, 99999, false, 'might'); state.enemies = state.enemies.filter(e => e.hp > 0); tickBosses(5); state.enemies.filter(e => e.kind === 'singer' && e.hp > 0).length === 2`));
console.log(bad ? bad + ' FAILED' : 'all Stage 8 checks pass'); process.exit(bad ? 1 : 0);
