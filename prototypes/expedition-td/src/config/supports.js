// PROTOTYPE - NOT FOR PRODUCTION
// Class supports (Followers page) and Stage 1 statuses. First guesses: a tester can change every number.
// [base, growth]: the value at tier 1, then it grows again at every later tier (golden rule).
const SUP = {
  bannerman: { none: 3, heal: [6, 0.5], elite: 4, rise: 1, last: 45, lastAt: 0.3, lastCd: 30, cut: [0.1, 0.35], closePer: 0.02, closeMax: 0.08, war: 1.4, warDmg: 0.2 },
  cook: { none: 15, meal: [35, 0.5], second: 60, rations: 18, rationsEvery: 8, range: [0.08, 0.35], coffee: 0.15, coffeeTime: 8, pepper: 0.15 },
  wardweaver: { none: 15, ward: [30, 0.5], every: 6, quick: 4, push: 40, pushR: 60, rate: [0.08, 0.35], recharge: 0.2, echo: 5, borrowEvery: 20, borrowTime: 4 },
  medic: { none: 1.5, heal: [3, 0.4], stationR: 75, rise: 2, boost: [0.25, 0.35], boostEvery: 12, boostTime: 6, coolTime: 9, recharge: 0.2 },
  herbalist: { none: 2, heal: [3.5, 0.4], every: 3, time: 5, hurtAt: 0.4, hurtMul: 1.6, dmg: [0.1, 0.35], cut: 0.1, rate: 0.15 },
};
const GOLDEN = { brynjaFury: 0.1, haskTraps: 0.2, cassiaTricks: 0.18, houndHidden: 0.4 };
Object.assign(CONFIG, (() => {
  const v = (value, min, max, step) => ({ value, min, max, step });
  const out = {};
  for (const [k, cost, hp] of [['bannerman', 150, 120], ['cook', 150, 100], ['wardweaver', 170, 90], ['medic', 170, 100], ['herbalist', 150, 100]]) Object.assign(out, {
    ['cost_' + k]: v(cost, 50, 400, 5), [k + '_hp']: v(hp, 20, 400, 10), [k + '_range']: v(120, 50, 300, 5), [k + '_damage']: v(3, 0, 30, 1), [k + '_rate']: v(0.8, 0.1, 4, 0.1),
  });
  return Object.assign(out, {
    burn_dps: v(3, 0, 40, 1), burn_grow: v(2, 0, 20, 0.5), burn_max: v(14, 1, 100, 1), burn_out: v(3, 0.5, 10, 0.5),
    poison_dps: v(3, 0, 30, 1), poison_time: v(10, 1, 30, 1), hush_time: v(5, 0.5, 20, 0.5), hush_boss: v(0.4, 0, 1, 0.05),
  });
})());
