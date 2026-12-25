// PROTOTYPE - NOT FOR PRODUCTION
// ---- Hero numbers (Stage 3). From Hero Stats and Hero Weapons; first guesses. -----------
const HERO = {
  hp: 480, down: 12,
  // type: [range, rate, basic dmg, rare dmg, legendary dmg, basic cooldown, rare cooldown, hits flyers, group, block]
  types: {
    sword: [80, 1.8, 9, 10, 12, 12, 16, false, 'close', 1], greatsword: [70, 0.8, 22, 26, 30, 18, 18, false, 'close', 2],
    bow: [210, 1.3, 8, 9, 10, 14, 16, true, 'ranged', 0], crossbow: [175, 0.7, 14, 17, 20, 12, 18, true, 'ranged', 0],
    staff: [240, 1.0, 5, 6, 7, 16, 20, true, 'magic', 0], relic: [120, 2.0, 3, 4, 4.6, 16, 18, true, 'magic', 0],
    seal: [170, 1.0, 6, 9, 10, 18, 18, true, 'magic', 0], claws: [65, 2.0, 6, 7, 8, 16, 14, false, 'close', 1],
    gadget: [160, 0.5, 14, 16, 18, 14, 20, false, 'ranged', 0], cannon: [230, 0.4, 20, 24, 28, 16, 18, true, 'ranged', 0],
  },
  // soft caps: up to this stat level, this much per point [one-stat, two-stat, grit]
  caps: [[30, 0.02, 0.012, 0.03], [50, 0.01, 0.006, 0.015], [60, 0.003, 0.002, 0.005]], statMax: 60, base: 8, gritBase: 10,
  // permanent levels
  levelCost: 100, levelGrow: 1.08, battlePoints: 200, pointsPerWave: 10, resetCost: 50,
  // battle level: kill gold needed for level n is xpBase + xpStep * (n - 1)
  xpBase: 30, xpStep: 11, maxLevel: 20, lvDmg: 0.03, lvRate: 0.03, lv5Range: 0.1, lv10Dmg: 0.15, lv15Hp: 0.2, lv20Dmg: 0.25,
  wlvDmg: 0.1, wlvMax: 5, wlvBattles: [1, 1, 2, 4, 6], killsPerBattle: 80, wlvGold: [20, 30, 45, 60, 80], copyGold: 30,
  buyWeapon: 60, buyArmor: 60, buyAccessory: 40,
  echoMax: 10, echoUses: 6.6, echoPer: 0.05, rampTime: 4, clawTop: 3.5,
};
