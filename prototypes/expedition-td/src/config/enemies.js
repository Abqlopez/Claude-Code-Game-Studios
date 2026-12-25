// PROTOTYPE - NOT FOR PRODUCTION
// ---- Enemy numbers (Stage 2). First guesses: change them here. ---------------------------
// [hp, speed, damage per second to people, gold, gate damage, size]
const FOE_NUM = {
  brushhare: [14, 46, 4, 2, 1, 8], tuskback: [40, 42, 8, 5, 2, 14], fieldrats: [9, 95, 4, 2, 1, 7], badger: [80, 44, 10, 10, 3, 13],
  kite: [30, 70, 6, 6, 3, 12], greyback: [3000, 22, 30, 100, 75, 34], scalecurl: [75, 36, 8, 9, 3, 14], greymane: [34, 80, 9, 5, 2, 11],
  broodspinner: [45, 60, 7, 6, 2, 12], thornback: [110, 40, 10, 12, 4, 16], hollowhare: [32, 50, 5, 4, 2, 9], glasswing: [55, 62, 6, 9, 3, 13],
  mireslug: [130, 28, 6, 12, 4, 17], cairnback: [320, 26, 14, 30, 8, 22], veilmoth: [50, 52, 4, 9, 3, 12], hoarback: [380, 30, 16, 32, 8, 23],
  crab: [95, 34, 10, 10, 3, 15], bogleech: [60, 55, 9, 8, 2, 10], lanternfry: [10, 80, 3, 2, 1, 6], petrel: [60, 85, 6, 10, 3, 13],
  tortoise: [300, 24, 12, 30, 8, 22], scorpion: [70, 62, 8, 9, 2, 13], vulture: [55, 66, 4, 8, 3, 13], basilisk: [140, 32, 6, 16, 4, 17],
  jackal: [40, 85, 7, 6, 2, 11], scarab: [260, 28, 12, 30, 8, 20], bats: [16, 90, 3, 3, 1, 8], gravehound: [55, 75, 9, 7, 2, 11],
  crawler: [130, 34, 10, 13, 4, 16], toad: [120, 26, 5, 16, 4, 16], aurochs: [300, 34, 16, 34, 8, 23], lion: [420, 40, 20, 36, 8, 22],
  spiderling: [8, 80, 3, 1, 1, 5], harekit: [8, 85, 3, 1, 1, 5], crablet: [14, 60, 5, 1, 1, 7], shard: [28, 45, 6, 2, 1, 8],
};
const FOE_RULE = {
  boss_hp_journey: 1700, boss_gate_journey: 40,
  regrow_wait: 1.5, regrow: 0.06, // seconds without a hit, then this share of health each second
  crack_time: 4, hole_time: 4,    // how long Warded and Hollow stay broken
  charge_tell: 0.8, charge_hit: 22, knock_time: 1.5,
  dig_at: 0.45,                   // the badger surfaces this far along the road
  curl_time: 1.6, curl_speed: 1.9, curl_cd: 4,
  roar_every: 6, roar_r: 170, roar_speed: 1.4, roar_time: 3,
  dive_dmg: 14, dive_r: 260,
  trail_r: 90, trail_heal: 6, veil_r: 95,
  guard_r: 75, claw_half: 0.5, claw_every: 6,
  stare_every: 7, stare_tell: 1.2, stone_time: 3, stare_r: 260,
  sting_time: 6, down_slow: 0.5,
  rise_wait: 2, rise_hp: 0.5, rise_fast: 1.4, big_hit: 0.25,
  wake_every: 6, wake_r: 200, wake_hp: 0.4,
  boulder_hp: 150, boulder_reach: 60,
  dizzy_r: 110, miss: 0.5,
  still_every: 4, still_time: 3, still_take: 0.1,
};
