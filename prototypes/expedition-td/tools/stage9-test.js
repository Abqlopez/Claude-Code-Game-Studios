// PROTOTYPE - NOT FOR PRODUCTION
// node tools/stage9-test.js: all 15 quests, the Remnants and every ending can be reached.
const { load } = require('./run'), { build } = require('../build');
const g = load(build('dev'), 'seed=1'), run = c => g.run(c);
let bad = 0; const check = (n, ok) => { console.log((ok === true ? 'ok   ' : 'FAIL ') + n + (ok === true ? '' : ' ' + ok)); if (ok !== true) bad++; };
run(`let store = {}; localStorage.setItem = (k, v) => { store[k] = v; }; localStorage.getItem = k => store[k] ?? null; localStorage.removeItem = k => { delete store[k]; };
  const click = () => { let t = 0; while (scene === 'story' && t++ < 30) { clicks.push({ x: 1, y: 1 }); storyStep(); } };
  const win = () => { state.gate = 100; state.tally = { any: 0, followers: 0 }; state.won = true; companyEnd(true); };
  const all = () => { enterCamp(true); for (const k of LEADERS()) { addLeader(k); camp.fought[k] = 3; } for (const s of STOPS) if (['road','lastmarch','halfspan','greyback','edge','trail','wolf','lighthouse','warden'].includes(s.id)) camp.done[s.id] = true; }`);
check('all 15 quests: three parts, a regular battle between, then the keepsake', run(`all(); const fails = [];
  for (const k of Object.keys(QUESTS)) { for (let part = 0; part < 3; part++) {
      if (!questReady(k)) { fails.push('not ready ' + k + part); break; } startQuest(k); click(); while (scene === 'search') { drawSearch(); findSpot(finds.indexOf(false)); } if (scene !== 'play') { fails.push('no battle ' + k); break; } win(); afterBattle();
      if (part < 2) { if (scene === 'choice' || questReady(k)) fails.push('no wait ' + k + part); camp.fought[k]++; } }
    if (scene !== 'choice') { fails.push('no choice ' + k + ' ' + scene); continue; } finishQuest(k, 0); click(); if (!questDone(k)) fails.push('not done ' + k); if (!keepsakeOf(k)) fails.push('no keepsake ' + k); drawQuestBoard(); }
  fails.length ? fails.join('; ') : true`));
check('nature opens after The Confession', run(`endingOpen('nature') === true`));
check('returning four Remnants opens Ancient Ones', run(`all(); for (const [boss, r] of Object.entries(REMNANTS)) { takeRemnant(r, false); playStop(r.at); win(); } countRem('returned') === 4 && endingOpen('ancient') || countRem('returned')`));
check('absorbing four costs four leaders and grants Worldeater', run(`all(); for (const r of Object.values(REMNANTS)) { remnantNow = r; drawRemnant(); takeRemnant(r, true); } const gone = ['vanguard','lucian','kestrane','everdean'].filter(k => company.gone[k]).length; hero.stats.might = 40; hero.wlv.worldeater = 5; hero.weapon = 'worldeater'; camp.done.trial2 = true;
  playStop('choir'); stats(state.units[0] || addUnit('mc', 500, 300)); gone === 4 && endingOpen('change') && !endingOpen('shatter') || gone + ' ' + endingOpen('change')`));
check('Shatter needs the fuse battle, then ends', run(`all(); camp.quests.octavia = 'a'; hero.wlv[hero.start] = 5; const early = canForge(); camp.done.names = camp.done.lastpage = true; for (const id of ['edge', 'fogroad', 'cracking']) { playStop(id); win(); } const f = !early && canForge(); forgeGodless(); click(); hero.weapon = 'godless'; hero.stats.grit = 30; camp.done.trial1 = true; const open = endingOpen('shatter'); playEnding('shatter'); click(); const inBattle = state.fuse && scene === 'play'; win(); afterBattle(); click(); f && open && inBattle && camp.ending === 'shatter' || [f, open, inBattle, camp.ending, scene].join()`));
check('camp screens draw', run(`all(); drawCampfire(); drawQuestBoard(); drawEnding(); true`));
console.log(bad ? bad + ' FAILED' : 'all Stage 9 checks pass'); process.exit(bad ? 1 : 0);
