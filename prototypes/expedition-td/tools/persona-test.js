// PROTOTYPE - NOT FOR PRODUCTION
// node tools/persona-test.js <speed|quit|cheat|kid> [seed]: four kinds of player, using only clicks and keys.
const { load } = require('./run'), { build } = require('../build');
const who = process.argv[2] || 'kid', seed = +(process.argv[3] || 1), html = build('dev');
let store = new Map();
const open = () => { const g = load(html, 'seed=' + seed); for (const [k, v] of store) g.store.set(k, v); g.run(PAGE); return g; };
// runs inside the game
const PAGE = `
  var P = { seen: {}, bad: [], acts: 0, rnd: ${seed} };
  P.r = () => (P.rnd = (P.rnd * 48271) % 2147483647) / 2147483647;
  P.look = what => { const s = state, n = [];
    if (!scenes[scene]) n.push('unknown scene ' + scene);
    if (s && (!Number.isFinite(s.gold) || s.gold < 0)) n.push('gold ' + s.gold);
    if (s && !Number.isFinite(s.gate)) n.push('gate ' + s.gate);
    if (camp && (!Number.isFinite(camp.crowns) || camp.crowns < 0)) n.push('crowns ' + camp.crowns);
    if (hero && !(hero.points >= 0)) n.push('points ' + hero.points);
    if (s && s.units.some(u => !Number.isFinite(u.x) || !Number.isFinite(u.hp))) n.push('unit not a number');
    for (const x of n) if (P.bad.length < 20 && !P.bad.some(b => b.startsWith(x))) P.bad.push(x + ' after ' + what + ' in ' + scene); };
  P.go = what => { P.acts++; P.seen[scene] = (P.seen[scene] || 0) + 1;
    try { step(); drawFrame(); } catch (e) { const m = e.message + ' @ ' + String(e.stack).split('\\n')[1].trim(); if (!P.bad.some(b => b.includes(e.message))) P.bad.push('CRASH ' + m + ' after ' + what + ' in ' + scene); hit.clear(); clicks.length = 0; }
    P.look(what); };
  P.click = (x, y, right) => { mouse.x = x; mouse.y = y; clicks.push({ x, y, right: !!right }); P.go('click ' + Math.round(x) + ',' + Math.round(y)); };
  P.key = k => { hit.add(k); P.go('key ' + k); };
  P.press = b => P.click(b.x + b.w / 2, b.y + b.h / 2);
  P.wait = n => { for (let i = 0; i < n; i++) { try { step(); } catch (e) { P.bad.push('CRASH ' + e.message + ' while waiting in ' + scene); return; } if (i % 30 === 0) P.go('waiting'); } };
`;
const report = (g, extra) => { const P = JSON.parse(g.run('JSON.stringify(P)')); console.log(`[${who}] ${P.acts} actions, screens: ${Object.keys(P.seen).join(' ')}`); for (const l of extra) console.log('  ' + l);
  console.log(P.bad.length ? '  PROBLEMS:\n   - ' + P.bad.join('\n   - ') : '  no crashes or impossible numbers'); return P.bad.length; };
let g = open(), bad = 0;
const run = c => g.run(c);

if (who === 'kid') { // smashes everything, everywhere
  const KEYS = ['Space', 'Enter', 'Escape', 'KeyU', 'KeyI', 'KeyO', 'KeyX', 'KeyT', 'KeyF', 'KeyG', 'KeyH', 'KeyE', 'KeyQ', 'Delete', 'Tab', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit9', 'ArrowLeft', 'ArrowUp'];
  run(`window.prompt = () => 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa'; window.confirm = () => true; importSave = () => {}; exportSave = () => {};`);
  for (let round = 0; round < 60; round++) {
    run(`for (let i = 0; i < 700; i++) { const d = P.r();
      if (d < 0.35 && buttons.length) P.press(buttons[Math.floor(P.r() * buttons.length)]);
      else if (d < 0.75) P.click(P.r() * W, P.r() * H, P.r() < 0.08);
      else if (d < 0.95) P.key(${JSON.stringify(KEYS)}[Math.floor(P.r() * ${KEYS.length})]);
      else P.wait(120); }`);
    // drop the kid somewhere new now and then, so every part gets smashed
    if (round % 6 === 5) run(`enterCamp(false); camp.flags.prologue = 'done'; camp.flags.tour = true; camp.done.road = true; for (const k of LEADERS().slice(0, ${round / 3 + 1} | 0)) addLeader(k); camp.meet = []; P.r() < 0.5 ? playStop(mainOrder()[Math.floor(P.r() * 6)].id) : (scene = 'campfire');`);
    if (round % 11 === 10) { store = g.store; const prev = JSON.parse(run('JSON.stringify(P)')); g = open(); run(`Object.assign(P, ${JSON.stringify(prev)}); titleAction('continue')`); }
  }
  bad = report(g, ['closed and reopened the game 5 times mid-mashing']);
}

if (who === 'speed') { // the fastest route: skip, take the highlighted button, start every wave at once
  run(`titleAction('new'); drawFrame();`);
  const counts = run(`(() => { const out2 = { inputs: 0, stuck: '' }; let same = 0, last = '';
    for (let i = 0; i < 4000 && !(scene === 'play' && state.stop === 'road'); i++) {
      if (scene === 'walk') P.click(SKIP_RECT.x + 5, SKIP_RECT.y + 5);
      else if (scene === 'talk' || scene === 'tour') P.key('Escape');
      else if (scene === 'story' || scene === 'meet' || scene === 'cordelia') P.key('Enter');
      else if (scene === 'create') { finishCreate(); P.go('begin'); }
      else if (buttons.length) P.press(buttons[buttons.length - 1]); else P.key('Enter');
      out2.inputs++; const now2 = scene + buttons.length; same = now2 === last ? same + 1 : 0; last = now2;
      if (same > 300) { out2.stuck = 'stuck on ' + scene; break; } }
    return JSON.stringify({ ...out2, at: scene, stop: state && state.stop }); })()`);
  const fights = run(`(() => { const rows = []; camp.flags.tour = true;
    for (const s of mainOrder().slice(0, 4)) { camp.meet = []; playStop(s.id); state.speed = 3; state.auto = true; bot.on = true; let ticks = 0, idle = 0, longest = 0;
      while (ticks < 60 * 3000 && (scene === 'play' || scene === 'talk')) { if (scene === 'talk') P.key('Escape'); else { if (state.phase === 'build' && state.wave > 0 && heroUnit()) P.key('Space'); else P.go('playing'); }
        ticks++; }
      bot.on = false; rows.push(s.id + ': ' + (state.won ? 'won' : 'lost') + ' wave ' + state.wave + '/' + state.waves.length + ', about ' + (state.t / 60 / 3).toFixed(1) + ' min at x3, gate ' + Math.round(state.gate));
      if (!state.won) { state.gate = 100; state.tally = { any: 0, followers: 0 }; state.won = true; companyEnd(true); } }
    return rows.join('|'); })()`);
  bad = report(g, ['New game to first fight: ' + counts, ...fights.split('|')]);
}

if (who === 'quit') { // leaves whenever a moment is dull, comes back, expects to be where they were
  const lost = []; let quits = 0;
  run(`titleAction('new'); drawFrame(); finishCreate(); drawFrame();`);
  const snap = () => run(`JSON.stringify([scene, camp && camp.won, camp && camp.crowns, camp && camp.joined.length, hero.points, scene === 'play' ? [state.stop, state.wave, state.gold, state.units.length, Math.round(state.gate)] : scene === 'walk' ? camp.flags.pro : 0])`);
  const comeBack = label => { const before = snap(); run(`keepBattle()`); store = g.store; g = open(); run(`titleAction('continue'); drawFrame();`); quits++; const after = snap();
    const a = JSON.parse(before), b = JSON.parse(after); const money = x => JSON.stringify(x.slice(1, 5));
    if (label.startsWith('in the middle')) lost.push(`${label}: the wave starts over (by design)`); else if (money(a) !== money(b) || (a[0] === 'play' && (b[0] !== 'play' || JSON.stringify(a[5]) !== JSON.stringify(b[5])))) lost.push(`${label}: left ${before} came back ${after}`); };
  // bored in the prologue
  run(`for (let i = 0; i < 6; i++) P.key('Enter')`); comeBack('during the wake-up talk');
  run(`if (scene === 'walk') P.click(SKIP_RECT.x + 5, SKIP_RECT.y + 5); for (let i = 0; i < 400 && scene !== 'play'; i++) { if (scene === 'talk' || scene === 'tour') P.key('Escape'); else if (scene === 'story') P.key('Enter'); else if (buttons.length) P.press(buttons[buttons.length - 1]); else P.key('Enter'); }`);
  comeBack('at the first build phase');
  run(`bot.on = true`);
  for (let i = 0; i < 6; i++) { run(`bot.on = true; for (let k = 0; k < 2600 && scene === 'play' && !(k > 900 && state.phase === 'build'); k++) P.go('playing'); if (scene === 'talk') P.key('Escape'); bot.on = false;`);
    if (run(`scene`) === 'play') comeBack('between waves, try ' + (i + 1)); }
  run(`bot.on = true; for (let k = 0; k < 500 && scene === 'play'; k++) P.go('playing'); bot.on = false;`);
  if (run(`scene === 'play' && state.phase === 'wave'`)) { const w = run('state.wave'); comeBack('in the middle of a wave ' + w); }
  run(`if (scene === 'play') { state.gate = 100; state.tally = { any: 0, followers: 0 }; state.won = true; companyEnd(true); } camp.meet = []; scene = 'campfire'; drawFrame();`);
  comeBack('at the campfire');
  run(`scene = 'route'; drawFrame();`); comeBack('on the map');
  // how long do the dull parts run?
  const dull = run(`(() => { let lines = AREAS.room.wake.length; const talk = (typeof INTRO_LINES !== 'undefined' ? INTRO_LINES.length : 0); const tourN = Object.values(TOUR).slice(0, 3).reduce((a, l) => a + l.length, 0); return 'lines to read: wake up ' + lines + ', Voss arrives ' + talk + ', camp tour about ' + tourN; })()`);
  bad = report(g, ['quit and came back ' + quits + ' times', dull, ...(lost.length ? lost.map(l => 'LOST PROGRESS ' + l) : ['nothing lost on return'])]) + lost.length;
}

if (who === 'cheat') { // looks for free money, free points and free wins
  const found = [];
  const tryIt = (name, code) => { try { const r = run(`(() => { ${code} })()`); if (r) found.push(name + ': ' + r); } catch (e) { found.push(name + ': CRASH ' + e.message); } };
  const fresh = `store = 0; enterCamp(true); camp.flags.prologue = 'done'; camp.flags.tour = true; camp.done.road = true; addLeader('vanguard'); camp.meet = [];`.replace('store = 0; ', '');
  const fight = fresh + ` playStop('lastmarch'); state.gold = 2000; addUnit('mc', 500, 300);`;
  tryIt('sell and rebuy makes gold', fight + `const g0 = state.gold; for (let i = 0; i < 20; i++) { state.placing = 'vanguard_knight'; const k = shopEntries()[2].kind; state.placing = k; placeAt(620, 420); if (state.selected) sell(); } return state.gold > g0 && 'gained ' + (state.gold - g0);`);
  tryIt('place for free with no gold', fight + `state.gold = 0; state.placing = null; const n = state.units.length; choose(2); if (state.placing) placeAt(620, 420); return state.units.length > n && 'placed with 0 gold';`);
  tryIt('upgrade past the cap by mashing', fight + `state.gold = 99999; const v = addUnit('vanguard', 620, 420); state.selected = v; for (let i = 0; i < 40; i++) { upgrade(0); upgrade(1); upgrade(2); } return (v.a > 2 || v.b > 2 || v.c > 2) && [v.a, v.b, v.c].join('-');`);
  tryIt('same leader twice', fight + `state.gold = 9999; for (const x of [620, 700]) { const i = shopEntries().findIndex(e => e.kind === 'vanguard'); choose(i); placeAt(x, 420); } return state.units.filter(u => u.kind === 'vanguard').length > 1 && 'two Vosses';`);
  tryIt('farm stat points by hunting', fresh + `const p0 = hero.points; for (let i = 0; i < 10; i++) { hunt(1); state.gate = 100; state.won = true; companyEnd(true); state.paid = true; } return hero.points - p0 > 1 && (hero.points - p0) + ' points from 10 easy hunts';`);
  tryIt('replaying a won stop pays points again', fresh + `const win = () => { state.gate = 100; state.tally = { any: 0, followers: 0 }; state.won = true; companyEnd(true); }; playStop('lastmarch'); win(); const p1 = hero.points; playStop('lastmarch'); win(); return hero.points > p1 && 'yes';`);
  tryIt('win paid twice', fresh + `playStop('lastmarch'); state.gate = 100; state.tally = { any: 0, followers: 0 }; state.won = true; companyEnd(true); const c = camp.crowns, p = hero.points; companyEnd(true); campaignEnd(true); return (camp.crowns > c || hero.points > p) && 'yes';`);
  tryIt('press a locked ending', fresh + `scene = 'ending'; drawEnding(); const id = ENDING_LIST.find(e => !endingOpen(e)); const b = buttons.find(b => b.w === 520); if (b) b.act(); return camp.ending === id && 'played ' + id;`);
  tryIt('double tap deletes a save', fresh + `camp.slot = 1; saveCamp(); saveHero(); slotMode = 'load'; slotAsk = null; scene = 'slots'; drawFrame(); const del = () => buttons.find(b => b.x === 850 && b.h === 36); const before = SLOT_COUNT.filter(n => readSlot(n)).length; del().act(); drawFrame(); del().act(); return SLOT_COUNT.filter(n => readSlot(n)).length < before && 'save gone in two quick taps';`);
  tryIt('equip a weapon you cannot use', fresh + `hero.owned.gatekeeper = true; openHero('campfire', 'smith'); shopPick = 'gatekeeper'; drawFrame(); const need = missing(HWEAPONS.gatekeeper); const b = buttons.find(b => b.y === 500); if (b) b.act(); return need.length && hero.weapon === 'gatekeeper' && 'equipped without ' + need;`);
  tryIt('buy with no money', fresh + `camp.crowns = 0; hero.gold = 0; openHero('campfire', 'smith'); shopPick = 'wayfarer'; delete hero.owned.wayfarer; drawFrame(); const b = buttons.find(b => b.y === 500); if (b) b.act(); return !!hero.owned.wayfarer && 'got it free';`);
  tryIt('spend the same stat point twice', fresh + `hero.points = 1; const before = STATS.reduce((a, s) => a + hero.stats[s], 0); spendPoint('might'); spendPoint('might'); spendPoint('grit'); return STATS.reduce((a, s) => a + hero.stats[s], 0) - before > 1 && 'yes';`);
  tryIt('finish one quest twice', fresh + `camp.fought.vanguard = 9; camp.qstep = { vanguard: 2 }; const c0 = () => Object.keys(hero.owned).length; playQuest('vanguard'); while (scene === 'search') findSpot(finds.indexOf(false)); state.gate = 100; state.tally = { any: 0 }; state.won = true; companyEnd(true); afterBattle(); finishQuest('vanguard', 0); return questReady('vanguard') && 'can do it again';`);
  bad = report(g, found.length ? found.map(f => 'EXPLOIT ' + f) : ['no free money, points or wins found']) + found.length;
}
process.exit(bad ? 1 : 0);
