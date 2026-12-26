// PROTOTYPE - NOT FOR PRODUCTION
// node tools/stage7-test.js: the whole route stop by stop (battles settled by hand), two real battles, every screen.
const { load } = require('./run'), { build } = require('../build');
const g = load(build('dev'), 'seed=1'), run = c => g.run(c);
let bad = 0; const check = (n, ok) => { console.log((ok === true ? 'ok   ' : 'FAIL ') + n + (ok === true ? '' : ' ' + ok)); if (ok !== true) bad++; };
run(`let store = {}; localStorage.setItem = (k, v) => { store[k] = v; }; localStorage.getItem = k => store[k] ?? null; localStorage.removeItem = k => { delete store[k]; }; enterCamp(true);`);
check('only recruited followers can be placed', run(`addLeader('vanguard'); playStop('lastmarch'); supportShelf = true; const one = shopEntries().map(e => e.kind).join(); toggleShelf();
  addLeader('ryo'); const two = shopEntries().map(e => e.kind).join(); supportShelf = false; enterCamp(true);
  one === 'mc,vanguard,knight,spearman,bannerman' && two === 'mc,vanguard,knight,spearman,ninja,monk,bannerman' || one + ' / ' + two`));
check('every leader unlocks only their own two followers', run(`const bad = LEADERS().filter(k => { enterCamp(true); addLeader(k); playStop('lastmarch');
  const want = ['mc', k, ...KINDS[k].followers, ...SUPPORT_KINDS.filter(s => KINDS[s].cls === KINDS[k].cls)]; return shopEntries().map(e => e.kind).join() !== want.join(); });
  enterCamp(true); LEADERS().length === 15 && !bad.length || bad.join()`));
check('counts: 28 main and 14 side', run(`STOPS.filter(s => !s.side).length === 28 && STOPS.filter(s => s.side).length === 14 || STOPS.filter(s => !s.side).length + '/' + STOPS.filter(s => s.side).length`));
for (const id of ['road', 'lastmarch']) check('bot wins ' + id, run(`goStop('${id}'); while (scene === 'story') { clicks.push({ x: 1, y: 1 }); storyStep(); } bot.on = true; for (let i = 0; i < 60 * 1500 && (scene === 'play' || scene === 'story'); i++) { if (scene === 'story') { clicks.push({ x: 1, y: 1 }); storyStep(); continue; } botStep(); simStep(1 / 60); } bot.on = false; state.won === true || 'wave ' + state.wave + ' gate ' + state.gate`));
check('the intro brings Voss in before wave 5', run(`enterCamp(true); goStop('road'); while (scene === 'story') { clicks.push({ x: 1, y: 1 }); storyStep(); }
  const before = shopEntries().map(e => e.kind).join(); state.wave = 4; state.phase = 'wave'; endWave(); const talking = scene === 'story' && storyLines === INTRO_LINES; while (scene === 'story') { clicks.push({ x: 1, y: 1 }); storyStep(); }
  const after = shopEntries().map(e => e.kind).join(); drawFrame(); before === 'mc' && talking && after === 'mc,vanguard,knight,spearman,bannerman' && state.gold >= 800 && scene === 'play' || [before, talking, after, state.gold, scene].join(' / ')`));
check('every stop can be played to the end', run(`let fails = []; camp.amulet = true; camp.potions = 3; camp.flags.spared = true;
  for (let pass = 0; pass < 3; pass++) for (const s of STOPS) { if (camp.done[s.id] && !questOpen(s)) continue; if (!stopOpen(s)) continue; playStop(s.id); if (!state.waves.length || state.waves.some(w => !w.groups.length)) fails.push('waves ' + s.id); state.gate = 100; state.tally = { any: 0, followers: 0 }; state.won = true; companyEnd(true); }
  const left = STOPS.filter(s => !camp.done[s.id]).map(s => s.id); left.length || fails.length ? 'left ' + left + ' ' + fails : true`));
check('all 15 leaders joined', run(`camp.joined.length === 15 || LEADERS().filter(k => !camp.joined.includes(k)).join()`));
check('5 leader slots', run(`cp_slots() === 5`));
check('losing drops a fifth and winning returns it', run(`camp.crowns = 100; playStop('road'); companyEnd(false); const a = camp.crowns; playStop('road'); state.won = true; companyEnd(true); a === 80 && camp.crowns >= 100 + 20 || a + ' ' + camp.crowns`));
check('screens draw', run(`for (const f of [drawRoute, drawCampfire, drawCampSquad, drawTrader, drawJournal, drawCordelia, drawBear]) f(); storyLines = ['a']; storyAt = 0; drawStory(); openCompany(); drawCompany(); true`));
check('leaving restores the skirmish squad', run(`leaveCamp(); !camp && scene === 'title'`));
console.log(bad ? bad + ' FAILED' : 'all Stage 7 checks pass'); process.exit(bad ? 1 : 0);
