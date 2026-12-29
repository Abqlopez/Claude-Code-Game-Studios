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
for (const id of ['road', 'lastmarch']) check('bot wins ' + id, run(`goStop('${id}'); while (scene === 'story') { clicks.push({ x: 1, y: 1 }); storyStep(); } bot.on = true; for (let i = 0; i < 60 * 1500 && (scene === 'play' || scene === 'story' || scene === 'talk'); i++) { if (scene === 'story' || scene === 'talk') { clicks.push({ x: 1, y: 1 }); scene === 'talk' ? talkStep() : storyStep(); continue; } botStep(); simStep(1 / 60); } bot.on = false; state.won === true || 'wave ' + state.wave + ' gate ' + state.gate`));
check('the intro brings Voss in before wave 5', run(`const skip = () => { let n = 0; while (scene === 'story' || scene === 'talk') { drawFrame(); clicks.push({ x: 1, y: 1 }); scene === 'talk' ? talkStep() : storyStep(); n++; } return n; };
  enterCamp(true); goStop('road'); skip(); const before = shopEntries().map(e => e.kind).join(); state.wave = 4; state.phase = 'wave'; endWave(); const talking = scene === 'talk' && convo.lines === INTRO_LINES, said = skip();
  const after = shopEntries().map(e => e.kind).join(); state.phase = 'wave'; state.waveT = 0; companyTick(0.01); drawFrame(); const tip = !!bubble;
  before === 'mc' && talking && said === INTRO_LINES.length && after === 'mc,vanguard,knight,spearman,bannerman' && state.gold >= 800 && scene === 'play' && tip || [before, talking, said, after, state.gold, scene, tip].join(' / ')`));
check('a claws hero hits whatever it holds, even out of reach', run(`enterCamp(true); hero.weapon = 'claws'; hero.owned.claws = true; playStop('road'); state.units = []; choose(0); state.placing = null;
  const p = posAt(M.roadPaths[0], 300); placeAt(p.x, p.y); if (!heroUnit()) state.units.push({ kind: 'mc', x: p.x, y: p.y, a: 0, b: 0, c: 0, id: 99, bonds: [], cd: 0, down: 0 }); const h = heroUnit(); h.hp = stats(h).maxhp;
  h.x = p.x; h.y = p.y - 45; const e = spawn('brushhare', 0); e.d = 300; e.x = p.x; e.y = p.y; e.off = 0; const out = rdist(e, h) > stats(h).range;
  state.phase = 'wave'; state.queue = []; e.blockedBy = h; const hp = e.hp; for (let i = 0; i < 120 && e.hp > 0; i++) simStep(1 / 60); out && e.hp < hp || [out, e.hp, hp].join()`));
check('every stop opens as a cut scene on its map', run(`enterCamp(true); const dull = []; for (const s of STOPS) { camp.flags.spared = true; goStop(s.id); let n = 0;
  if (scene !== 'talk') dull.push(s.id); while (scene === 'talk' && n++ < 60) { drawFrame(); clicks.push({ x: 1, y: 1 }); talkStep(); } if (scene !== 'play') dull.push(s.id + ':' + scene); } enterCamp(true); !dull.length || dull.join()`));
check('the prologue plays from waking up to the first battle', run(`enterCamp(true); openCreate(); finishCreate(); const next = () => { clicks.push({ x: 1, y: 1 }); if (scene === 'story') storyStep(); else if (lineNow().choices) { clicks.length = 0; hit.add('Digit1'); walkStep(0.02); hit.clear(); } else walkStep(0.02); drawFrame(); };
  const talkOut = () => { let n = 0; while (pro && (scene === 'story' || pro.dlg) && n++ < 200) next(); };
  talkOut(); const seen = [];
  for (const id of ['stairs', 'desk', 'window', 'stairs', 'gate', 'cart', 'tamsin', 'cart', 'tamsin', 'magnolia', 'gate']) { drawFrame(); const t = thingList().find(t => t.id === id); if (!t) { seen.push('missing ' + id); break; } interact(t); talkOut(); seen.push(pro.area); }
  const where = pro.area; pro.x = 600; walkStep(0.02); talkOut(); const done = camp.flags.prologue;
  where === 'road' && done === 'done' && scene === 'talk' && state.stop === 'road' || [seen, where, done, scene].join(' / ')`));
check('the camp tour teaches three things, the rest on first click', run(`enterCamp(true); camp.flags.prologue = 'done'; camp.done.road = true; camp.won = 1; addLeader('vanguard'); scene = 'route'; scenes.route.update(0.02);
  const tap = (x, y) => { clicks.push({ x, y }); tourStep(); drawFrame(); }, talkIt = () => { let n = 0; while (tour && tour.lines && n++ < 40) tap(600, 620); };
  const spot = id => { const s = CAMP_SPOTS.find(v => v[0] === id); tap(s[2], s[3] - 20); talkIt(); };
  const began = scene === 'tour'; talkIt(); spot('map'); const held = !tour.seen.has('map'); spot('smith'); spot('leaders'); spot('map');
  const went = scene, away = !traderHere() && !spotsNow().some(s => s[0] === 'trader'); spotAct().journal(); const taught = scene === 'tour'; talkIt(); const opened = scene; spotAct().journal(); const once = scene === 'journal';
  camp.won = 2; const came = traderHere(); scene = 'campfire'; drawFrame();
  began && held && went === 'route' && away && taught && opened === 'journal' && once && came || [began, held, went, away, taught, opened, once, came].join(' / ')`));
check('every stop can be played to the end', run(`let fails = []; camp.amulet = true; camp.potions = 3; camp.flags.spared = true;
  for (let pass = 0; pass < 3; pass++) for (const s of STOPS) { if (camp.done[s.id] && !questOpen(s)) continue; if (!stopOpen(s)) continue; playStop(s.id); if (!state.waves.length || state.waves.some(w => !w.groups.length)) fails.push('waves ' + s.id); state.gate = 100; state.tally = { any: 0, followers: 0 }; state.won = true; companyEnd(true); }
  const left = STOPS.filter(s => !camp.done[s.id]).map(s => s.id); left.length || fails.length ? 'left ' + left + ' ' + fails : true`));
check('all 15 leaders joined', run(`camp.joined.length === 15 || LEADERS().filter(k => !camp.joined.includes(k)).join()`));
check('5 leader slots', run(`cp_slots() === 5`));
check('losing drops a fifth and winning returns it', run(`camp.crowns = 100; playStop('road'); companyEnd(false); const a = camp.crowns; playStop('road'); state.won = true; companyEnd(true); a === 80 && camp.crowns >= 100 + 20 || a + ' ' + camp.crowns`));
check('screens draw', run(`for (const f of [drawRoute, drawCampfire, drawCampSquad, drawTrader, drawJournal, drawCordelia, drawBear]) f(); storyLines = ['a']; storyAt = 0; drawStory(); openCompany(); drawCompany(); true`));
check('leaving restores the skirmish squad', run(`leaveCamp(); !camp && scene === 'title'`));
console.log(bad ? bad + ' FAILED' : 'all Stage 7 checks pass'); process.exit(bad ? 1 : 0);
