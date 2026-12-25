// PROTOTYPE - NOT FOR PRODUCTION
// node tools/stage10-test.js: Free Play leaves the campaign alone, settings stick, save slots work.
const { load } = require('./run'), { build } = require('../build');
const g = load(build('dev'), 'seed=1'), run = c => g.run(c);
let bad = 0; const check = (n, ok) => { console.log((ok === true ? 'ok   ' : 'FAIL ') + n + (ok === true ? '' : ' ' + ok)); if (ok !== true) bad++; };
run(`let store = {}; localStorage.setItem = (k, v) => { store[k] = String(v); }; localStorage.getItem = k => store[k] ?? null; localStorage.removeItem = k => { delete store[k]; };
  titleAction('new'); finishCreate(); addLeader('vanguard'); addLeader('hask'); camp.done.road = true; saveCamp(); saveHero();`);
check('title has settings', run(`titleItems().some(i => i.id === 'settings')`));
check('Free Play shows only joined leaders', run(`startFreePlay(); CLASS_ORDER.flatMap(leadersOf).sort().join() === 'hask,vanguard' || CLASS_ORDER.flatMap(leadersOf).join()`));
check('a Free Play battle changes nothing', run(`const before = store['xtd-camp'] + store['expedition-td-hero']; fightOn(0); gainPoints(5); state.won = true; companyEnd(true); saveHero(); store['xtd-camp'] + store['expedition-td-hero'] === before`));
check('back to the title ends Free Play', run(`titleAction('settings'); freeLeaders === null && CLASS_ORDER.flatMap(leadersOf).length === 15 || CLASS_ORDER.flatMap(leadersOf).length`));
check('save slot round trip', run(`drawSettings(); saveSlot(1); const c = JSON.parse(store['xtd-camp']); c.crowns = 999; store['xtd-camp'] = JSON.stringify(c); loadSlot(1); JSON.parse(store['xtd-camp']).crowns === 0`));
check('speed setting is used', run(`prefs.speed = 3; savePrefs(); startMap(0); state.speed === 3`));
check('a quest battle resumes with its own waves', run(`titleAction('continue'); playQuest('hask'); while (scene === 'search') findSpot(finds.indexOf(false)); const n = state.waves.length; addUnit('mc', 500, 300); startWave(); scene = 'route'; const ok = campSaveWaiting() && resumeBattle(); ok && state.quest === 'hask' && state.waves.length === n && n === 12 || [ok, state.quest, state.waves.length, n].join()`));
console.log(bad ? bad + ' FAILED' : 'all Stage 10 checks pass'); process.exit(bad ? 1 : 0);
