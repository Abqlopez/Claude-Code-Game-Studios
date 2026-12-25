// PROTOTYPE - NOT FOR PRODUCTION
// node tools/balance.js [from] [seed]: the bot plays the main road in order; a loss is settled as a win so the run goes on. Slow.
const { load } = require('./run'), { build } = require('../build');
const g = load(build('dev'), 'seed=' + (process.argv[3] || 1)), run = c => g.run(c), from = +(process.argv[2] || 0);
run(`let store = {}; localStorage.setItem = (k, v) => { store[k] = v; }; localStorage.getItem = k => store[k] ?? null; localStorage.removeItem = k => { delete store[k]; }; enterCamp(true); camp.amulet = true;`);
const n = run(`mainOrder().length`);
for (let i = 0; i < n; i++) {
  const settle = `state.gate = 100; state.tally = { any: 0, followers: 0 }; state.won = true; companyEnd(true); delete camp.pendingRemnant; delete camp.loot;`;
  run(`{ const s = mainOrder()[${i}]; if (s.join && s.when === 'before') addLeader(s.join); if (s.potion) camp.potions++; for (const k of camp.joined) addLeader(k); camp.company.hurt = {}; let used = 0; for (const c of CLASS_ORDER) { delete camp.squad[c]; const k = camp.joined.find(k => KINDS[k].cls === c && !company.gone[k]); if (k && used < cp_slots()) { camp.squad[c] = k; used++; } }
    for (let t = 0; t < 40 && hero.points > 0; t++) { if (!spendPoint(['might', 'grit', 'finesse'][t % 3])) break; } }`);
  if (i < from) { run(`playStop(mainOrder()[${i}].id); ${settle}`); continue; }
  const t0 = Date.now();
  const r = run(`{ const s = mainOrder()[${i}]; playStop(s.id); bot.on = true; for (let k = 0; k < 60 * 4000 && scene === 'play'; k++) { botStep(); simStep(1 / 60); } bot.on = false;
    s.id.padEnd(11) + ' r' + s.region + ' ' + (state.won ? 'won ' : 'LOST') + ' w' + state.wave + '/' + s.waves + ' gate ' + Math.round(state.gate) + ' units ' + state.units.length + ' squad ' + Object.values(camp.squad).join(',') }`);
  console.log(r, Math.round((Date.now() - t0) / 1000) + 's');
  run(`{ const s = mainOrder()[${i}]; if (!camp.done[s.id]) { playStop(s.id); ${settle} } }`);
}
