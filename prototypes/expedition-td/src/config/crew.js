// PROTOTYPE - NOT FOR PRODUCTION
// Stage 4: base numbers for the other ten leaders and their twenty followers. First guesses.
// [cost, health, range, damage, attacks per second, enemies blocked]
const CREW_NUM = {
  lucian: [320, 220, 200, 30, 0.8, 0], stalker: [120, 170, 60, 22, 0.9, 1], drummer: [130, 190, 80, 8, 0.8, 1],
  everdean: [320, 210, 160, 14, 1.3, 0], groundskeeper: [130, 220, 62, 14, 0.9, 2], ghost: [150, 90, 140, 12, 1.0, 0],
  aldous: [320, 260, 140, 60, 0.45, 0], golem: [160, 420, 55, 18, 0.55, 2], stormcaller: [155, 90, 150, 13, 0.9, 0],
  morwenna: [320, 210, 150, 34, 1.15, 0], marionette: [130, 150, 55, 9, 2.0, 1], hexer: [140, 90, 160, 7, 0.9, 0],
  octavia: [320, 230, 150, 24, 0.7, 0], sapper: [125, 210, 60, 13, 1.0, 2], cannoneer: [175, 110, 170, 40, 0.35, 0],
  kestrane: [320, 420, 150, 9, 3.0, 1], stoker: [150, 220, 75, 4, 3.0, 1], harpooner: [160, 100, 180, 30, 0.45, 0],
  rosalind: [320, 200, 140, 16, 0.8, 0], nutcracker: [140, 340, 55, 16, 0.6, 1], tinkerer: [150, 100, 110, 4, 1.0, 0],
  ottoline: [320, 230, 140, 7, 2.6, 0], boarrider: [160, 300, 65, 20, 0.8, 2], sporecaster: [125, 100, 130, 10, 0.8, 0],
  osric: [320, 340, 75, 34, 0.9, 2], wolfkin: [110, 180, 55, 11, 1.4, 1], crowcaller: [145, 90, 160, 5, 1.0, 0],
  wilhelmina: [320, 240, 140, 16, 1.0, 0], treant: [155, 480, 60, 17, 0.5, 2], druid: [150, 100, 150, 12, 1.0, 0],
};
const CREW_RULE = { arcane_buff: 0.3, engineer_off: 0.1, wild_regen: 0.015, hush_cap: 3, noise_max: 1.2, ruin_wave: 6, ruin_repair: 150,
  ruin_levels: [{ dmg: 14, rate: 1.4, range: 150 }, { dmg: 30, rate: 1.1, range: 180 }, { dmg: 55, rate: 0.9, range: 210 }] };
for (const [k, [cost, hp, range]] of Object.entries(CREW_NUM)) {
  window.CONFIG['cost_' + k] = { value: cost, min: 50, max: 900, step: 5 };
  window.CONFIG[k + '_range'] = { value: range, min: 30, max: 500, step: 5 };
  window.CONFIG[k + '_hp'] = { value: hp, min: 20, max: 1500, step: 10 };
}
