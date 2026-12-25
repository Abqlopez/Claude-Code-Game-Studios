// PROTOTYPE - NOT FOR PRODUCTION
// node tools/maps-test.js: the bot plays each map with each squad; reports how far it gets, and fails on any error.
const { load } = require('./run'), { build } = require('../build');
const page = build('dev');
for (const map of [0, 1, 2]) {
  const out = [];
  for (const squad of [0, 1, 2, 3, 4, 5, 6]) {
    const g = load(page, 'seed=1');
    out.push(g.run(`testSquad = ${squad}; startMap(${map}); bot.on = true; for (let i = 0; i < 60 * 60 * 25 && scene === 'play' && state.gate > 0; i++) { botStep(); simStep(1 / 60); } (state.won ? 'won' : 'w' + state.wave)`));
  }
  console.log('map', map, out.join(' '));
}
