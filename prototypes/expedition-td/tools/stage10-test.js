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
check('three slots save themselves and load back', run(`store['xtd-camp-slot1'] = store['xtd-camp-slot2'] = store['xtd-camp-slot3'] = undefined; for (const n of [1, 2, 3]) delete store['xtd-camp-slot' + n]; delete store['xtd-camp'];
  camp = null; scene = 'title'; const fresh = titleItems().map(i => i.id).join(); titleAction('new'); const made = scene === 'create' && camp.slot === 1; finishCreate(); camp.crowns = 77; saveCamp(); leaveCamp();
  titleAction('new'); finishCreate(); const second = camp.slot === 2; camp.crowns = 5; saveCamp(); leaveCamp(); loadGame(1); const back = camp.crowns === 77 && camp.slot === 1; leaveCamp();
  titleAction('new'); leaveCamp(); titleAction('new'); const full = scene === 'slots'; drawFrame(); scene = 'title'; drawFrame();
  fresh === 'new,settings' && made && second && back && full || [fresh, made, second, back, full, scene].join(' / ')`));
check('quitting mid-prologue and mid-build loses nothing', run(`for (const n of [1, 2, 3]) delete store['xtd-camp-slot' + n]; delete store['xtd-camp']; camp = null; scene = 'title';
  titleAction('new'); finishCreate(); while (scene === 'story') { clicks.push({ x: 1, y: 1 }); storyStep(); } pro.seen.add('desk'); pro.seen.add('window'); enterArea('village'); leaveCamp(); loadGame(1); const where = scene === 'walk' && pro.area === 'village' && pro.seen.has('desk');
  endPrologue(); while (scene === 'talk') { clicks.push({ x: 1, y: 1 }); talkStep(); } startMap(mapIndex); playStop('road'); while (scene === 'talk') { clicks.push({ x: 1, y: 1 }); talkStep(); }
  state.gold = 500; let didPut = false; for (let y = 120; y < 560 && !didPut; y += 20) for (let x = 200; x < 1100 && !didPut; x += 20) { state.placing = 'mc'; mouse.x = x; mouse.y = y; clicks.push({ x, y }); scenes.play.update(1 / 60); didPut = !!heroUnit(); }
  for (let i = 0; i < 200; i++) companyTick(1 / 60); leaveCamp(); state.units = []; loadGame(1); const resumed = scene === 'play' && !!heroUnit() && state.stop === 'road';
  where && didPut && resumed || [where, didPut, resumed, scene].join(' / ')`));
console.log(bad ? bad + ' FAILED' : 'all Stage 10 checks pass'); process.exit(bad ? 1 : 0);
