// PROTOTYPE - NOT FOR PRODUCTION
// node tools/stage11-test.js: fixes from the first full playtest.
const { load } = require('./run'), { build } = require('../build');
const g = load(build('dev'), 'seed=1'), run = c => g.run(c);
let bad = 0; const check = (n, ok) => { console.log((ok === true ? 'ok   ' : 'FAIL ') + n + (ok === true ? '' : ' ' + ok)); if (ok !== true) bad++; };
run(`enterCamp(true); camp.flags.prologue = 'done'; camp.done.road = true; camp.flags.tour = true; addLeader('vanguard');`);
check('joining asks for a scene first', run(`addLeader('hask'); (camp.meet || []).join() === 'hask' || String(camp.meet)`));
check('every leader can say why', run(`LEADERS().every(k => k === 'vanguard' || JOIN[k]) || LEADERS().filter(k => k !== 'vanguard' && !JOIN[k]).join()`));
check('the meet scene ends at the campfire', run(`camp.meet = ['hask']; startMeet(); let n = 0; while (scene === 'meet' && n++ < 9) { drawFrame(); clicks.push({ x: 1, y: 1 }); meetStep(); } scene === 'campfire' && !camp.meet.length || scene`));
check('winning new ground gives stat points', run(`const had = hero.points; grantPoints(3); hero.points === had + 3 || hero.points`));
check('high ground gives the hero range', run(`playStop('lastmarch'); const hu = addUnit('mc', 500, 300); hu.high = false; const low = stats(hu).range; hu.high = true; stats(hu).range > low || low + ' ' + stats(hu).range`));
check('early tiers are capped at 2', run(`const vu = addUnit('vanguard', 620, 420); vu.a = 2; !canUpLeader(vu, 0) && capReason(vu, 0) === 'Later in the journey' || capReason(vu, 0)`));
check('a chosen target changes who is first', run(`const list = [{ x: 0, y: 0, d: 1, hp: 90 }, { x: 9, y: 9, d: 5, hp: 10 }]; aimSort({ aim: 'strong', x: 0, y: 0 }, list); list[0].hp === 90 || list[0].hp`));
check('clicking the side bar changes the target', run(`const su = state.selected = state.units[0]; const P = layoutSide(su); trySelectOrPlace(AIM_RECT.x + 5, AIM_RECT.y + 5); su.aim === 'front' && state.selected === su || su.aim`));
check('one leader of each class, no slot limit', run(`cp_slots() === 5`));
process.exit(bad ? 1 : 0);
