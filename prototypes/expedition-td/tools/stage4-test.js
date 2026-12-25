// PROTOTYPE - NOT FOR PRODUCTION
// node tools/stage4-test.js: every leader on every path, with their followers, fought by the bot. Fails on any error.
const { load } = require('./run'), { build } = require('../build');
const page = build('dev'), quick = process.argv[2] === 'quick', only = process.argv[3];
const info = load(page, 'seed=1').run(`JSON.stringify(CLASS_ORDER.flatMap(c => leadersOf(c).map(k => [c, k])))`);
let bad = 0;
for (const [cls, lead] of JSON.parse(info)) {
  if (only && lead !== only) continue;
  const out = [];
  for (const path of quick ? [0] : [0, 1, 2]) {
    const g = load(page, 'seed=1');
    try {
      out.push(g.run(`classPick = { ${cls}: '${lead}' }; shopTab = '${cls}'; testSquad = SQUAD; startMap(0); bot.on = true; bot.path = ${path}; state.gold = 2500;
        let used = 0; const was = useAbility; for (let i = 0; i < 60 * 60 * 15 && scene === 'play' && state.gate > 0; i++) { botStep(); simStep(1 / 60); if (i % 1200 === 0) drawCrewCheck(); }
        function drawCrewCheck() { crewItems([]); for (const u of state.units) if (u.kind !== 'mc') { stats(u); leaderFor(u); } }
        (state.won ? 'won' : 'w' + state.wave) + ' g' + Math.ceil(state.gate) + ' n' + state.units.length`));
    } catch (e) { bad++; out.push('ERROR ' + (e.stack || e).toString().split('\n').slice(0, 4).join(' | ')); }
  }
  console.log(cls.padEnd(9), lead.padEnd(11), out.join('  '));
}
console.log(bad ? bad + ' FAILED' : 'no errors'); process.exit(bad ? 1 : 0);
