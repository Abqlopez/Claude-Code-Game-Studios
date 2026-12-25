// PROTOTYPE - NOT FOR PRODUCTION
// node tools/smoke-all.js: the bot plays every side stop, quest, trial and the fuse battle, looking for crashes. Slow.
const { load } = require('./run'), { build } = require('../build');
const g = load(build('dev'), 'seed=3'), run = c => g.run(c);
run(`let store = {}; localStorage.setItem = (k, v) => { store[k] = v; }; localStorage.getItem = k => store[k] ?? null; localStorage.removeItem = k => { delete store[k]; };
  const ready = () => { enterCamp(true); for (const k of LEADERS()) { addLeader(k); camp.fought[k] = 3; } for (const s of STOPS) camp.done[s.id] = s.id !== 'climb'; delete camp.done.climb; hero.stats.might = hero.stats.grit = 25; };
  const play = () => { let t = 0; while (scene === 'story' && t++ < 30) { clicks.push({ x: 1, y: 1 }); storyStep(); } while (scene === 'search') findSpot(finds.indexOf(false)); bot.on = true; let k = 0; for (; k < 60 * 2500 && scene === 'play'; k++) { botStep(); simStep(1 / 60); } bot.on = false; return (scene === 'play' ? 'STUCK ' : state.won ? 'won ' : 'lost ') + 'w' + state.wave; };`);
const jobs = [...run(`STOPS.filter(s => s.side).map(s => ['side ' + s.id, "playStop('" + s.id + "')"])`), ...run(`Object.keys(QUESTS).map(k => ['quest ' + k, "playQuest('" + k + "')"])`), ['fuse', 'fuseBattle()'], ['hunt', 'hunt(3)']];
for (const [name, start] of jobs) {
  try { console.log(name.padEnd(20), run(`ready(); ${start}; play()`)); } catch (e) { console.log(name.padEnd(20), 'CRASH', e.message, (e.stack || '').split('\n')[1]); }
}
