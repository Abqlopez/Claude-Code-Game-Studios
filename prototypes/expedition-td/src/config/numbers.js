// PROTOTYPE - NOT FOR PRODUCTION
// Every tuning value lives here, each with value, min, max and step. The game reads them live
// through tune.<name> (index.html); the tweak panel, an add-on, writes them back here.
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this (or ?seed= in the address)
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },

  // Economy (gold) — from the doc
  start_gold: { value: 450, min: 0, max: 1000, step: 10 },
  gate_hp: { value: 100, min: 10, max: 300, step: 5 },
  resist_mul: { value: 0.25, min: 0, max: 1, step: 0.05 }, // v4: a resisted hit does this much damage (never zero)
  // v6 leaders + followers (Build Timeline Step 4): test dummies, rough numbers
  cost_captain: { value: 300, min: 50, max: 800, step: 10 },
  cost_footman: { value: 80, min: 20, max: 300, step: 5 },
  captain_hp: { value: 420, min: 50, max: 1000, step: 10 },
  captain_damage: { value: 22, min: 1, max: 80, step: 1 },
  captain_rate: { value: 1, min: 0.2, max: 4, step: 0.1 },
  captain_range: { value: 70, min: 30, max: 200, step: 5 },
  captain_block: { value: 2, min: 0, max: 6, step: 1 },
  footman_hp: { value: 110, min: 20, max: 500, step: 10 },
  footman_damage: { value: 6, min: 1, max: 40, step: 1 },
  footman_rate: { value: 1, min: 0.2, max: 4, step: 0.1 },
  footman_range: { value: 60, min: 30, max: 200, step: 5 },
  footman_block: { value: 1, min: 0, max: 4, step: 1 },
  aura_range: { value: 150, min: 50, max: 400, step: 10 },  // leader aura reaches followers this close
  aura_dmg: { value: 0.5, min: 0, max: 2, step: 0.05 },    // followers in the aura: +damage
  aura_rate: { value: 0.3, min: 0, max: 2, step: 0.05 },   // followers in the aura: +attack speed
  follower_cap: { value: 8, min: 1, max: 20, step: 1 },     // followers per battle (Decisions Log 2026-12-06)
  lead_t1: { value: 120, min: 10, max: 2000, step: 10 },
  lead_t2: { value: 180, min: 10, max: 2000, step: 10 },
  lead_t3: { value: 320, min: 10, max: 2000, step: 10 },
  lead_t4: { value: 520, min: 10, max: 3000, step: 10 },
  lead_t5: { value: 900, min: 10, max: 5000, step: 10 },
  follower_up_mul: { value: 0.5, min: 0.1, max: 2, step: 0.05 }, // follower upgrades cost this much of a normal one
  // v7 Ryo + Ninja + Monk (Build Timeline Step 5): rough numbers
  cost_ryo: { value: 320, min: 50, max: 900, step: 10 },
  ryo_hp: { value: 420, min: 50, max: 1500, step: 10 },
  ryo_damage: { value: 21, min: 1, max: 100, step: 1 },
  ryo_rate: { value: 1.1, min: 0.2, max: 5, step: 0.1 },
  ryo_range: { value: 75, min: 30, max: 300, step: 5 },
  ryo_block: { value: 2, min: 0, max: 6, step: 1 },
  iai_strike: { value: 0.62, min: 0.1, max: 2, step: 0.05 },   // v10: each strike of the Iaijutsu combo (0.8 in v9, 0.45 in v10): a good second choice for bosses
  ryo_cleave: { value: 0.35, min: 0, max: 1, step: 0.05 },     // v10: every swing also hits what stands next to the target
  ryo_low_hp: { value: 0.3, min: 0, max: 1, step: 0.05 },     // Executioner: bonus below this HP
  twin_charge: { value: 6, min: 2, max: 40, step: 1 },       // hits to charge Twin Execution
  army_every: { value: 40, min: 5, max: 120, step: 5 },       // Spiritual Army cooldown (fires on its own for now)
  army_time: { value: 5, min: 1, max: 20, step: 1 },
  army_dps: { value: 15, min: 0, max: 100, step: 1 },
  cost_ninja: { value: 130, min: 20, max: 400, step: 5 },
  ninja_hp: { value: 70, min: 10, max: 400, step: 5 },
  ninja_damage: { value: 5, min: 1, max: 40, step: 1 },
  ninja_rate: { value: 1.3, min: 0.2, max: 6, step: 0.1 },
  ninja_camo: { value: 3, min: 1, max: 10, step: 0.25 },         // v10: he is the camo answer, so he has to kill it
  ninja_range: { value: 120, min: 40, max: 400, step: 5 },
  cost_monk: { value: 100, min: 20, max: 400, step: 5 },
  monk_hp: { value: 150, min: 20, max: 600, step: 10 },
  monk_damage: { value: 10, min: 1, max: 60, step: 1 },
  monk_rate: { value: 1.1, min: 0.2, max: 5, step: 0.1 },
  monk_range: { value: 65, min: 30, max: 300, step: 5 },
  monk_block: { value: 1, min: 0, max: 4, step: 1 },
  // v8 Hask + Ranger followers (Build Timeline Step 6): rough numbers
  cost_hask: { value: 320, min: 50, max: 900, step: 10 },
  hask_hp: { value: 260, min: 50, max: 1500, step: 10 },
  hask_damage: { value: 24, min: 1, max: 150, step: 1 },
  hask_rate: { value: 0.65, min: 0.1, max: 4, step: 0.05 },
  hask_range: { value: 175, min: 50, max: 500, step: 5 },
  // v12: every leader of a class gives the same buff to their own two followers
  martial_buff: { value: 0.4, min: 0, max: 2, step: 0.05 },      // Martial leaders: + this much damage
  ranger_buff: { value: 0.3, min: 0, max: 2, step: 0.05 },       // Ranger leaders: + this much range
  hask_instinct: { value: 1.5, min: 1, max: 3, step: 0.1 },      // Hunter's Instinct: enemy tells last this much longer
  apex_crit: { value: 3, min: 1, max: 10, step: 0.25 },          // v10 Apex Hunter: crits on the boss do this much (normal crit is 2)
  hask_mark_time: { value: 5, min: 1, max: 20, step: 0.5 },
  heartseeker_mul: { value: 1.5, min: 1, max: 10, step: 0.25 },  // Heartseeker damage (before its guaranteed crit)
  called_every: { value: 14, min: 2, max: 40, step: 1 },
  trap_every: { value: 2, min: 1, max: 30, step: 0.5 },
  trap_damage: { value: 80, min: 0, max: 300, step: 5 },
  pit_every: { value: 12, min: 2, max: 60, step: 1 },
  pit_swallow: { value: 6, min: 1, max: 30, step: 1 },           // small enemies one pit can swallow
  trap_bonus: { value: 0.35, min: 0, max: 1, step: 0.05 },       // Master Trapper: Snared enemies take this much more from everyone
  cost_houndmaster: { value: 120, min: 20, max: 400, step: 5 },
  houndmaster_hp: { value: 70, min: 10, max: 400, step: 5 },
  hound_leash: { value: 90, min: 30, max: 400, step: 5 },       // how far his hounds run from him (Long Leash: more)
  hound_speed: { value: 140, min: 20, max: 400, step: 10 },
  hound_hp: { value: 80, min: 20, max: 600, step: 10 },
  hound_damage: { value: 3, min: 1, max: 60, step: 1 },
  hound_rate: { value: 1.3, min: 0.2, max: 5, step: 0.1 },
  hound_range: { value: 55, min: 30, max: 200, step: 5 },
  hound_block: { value: 1, min: 0, max: 4, step: 1 },
  cost_rarcher: { value: 100, min: 20, max: 400, step: 5 },
  rarcher_hp: { value: 70, min: 10, max: 400, step: 5 },
  rarcher_damage: { value: 6, min: 1, max: 40, step: 1 },
  rarcher_rate: { value: 1.35, min: 0.2, max: 6, step: 0.1 },
  rarcher_range: { value: 150, min: 40, max: 400, step: 5 },
  hound_count: { value: 3, min: 1, max: 6, step: 1 },            // v9: hounds at Pack tier 4 (was 4)
  pack_bonus: { value: 1.5, min: 1, max: 4, step: 0.1 },         // v10: three hounds on one enemy (was 1.8)
  long_leash: { value: 1.5, min: 1, max: 3, step: 0.1 },         // v9: Long Leash multiplier (was 1.6)
  // v11 The Vanguard + Knight + Spearman + Greymane wolves: rough numbers
  cost_vanguard: { value: 320, min: 50, max: 900, step: 10 },
  vanguard_hp: { value: 420, min: 50, max: 1500, step: 10 },
  vanguard_damage: { value: 16, min: 1, max: 100, step: 1 },
  vanguard_rate: { value: 1.1, min: 0.2, max: 5, step: 0.1 },
  vanguard_range: { value: 78, min: 30, max: 300, step: 5 },
  vanguard_block: { value: 2, min: 0, max: 6, step: 1 },
  presence: { value: 150, min: 50, max: 400, step: 10 },  // Command Presence: his Knights and Spearmen this close get his buffs
  call_every: { value: 18, min: 4, max: 60, step: 1 },  // Guardian's Call
  call_time: { value: 5, min: 1, max: 20, step: 0.5 },
  call_radius: { value: 170, min: 50, max: 400, step: 10 },
  fort_stacks: { value: 10, min: 2, max: 60, step: 1 },  // Living Fortress: seconds of enemies held per shockwave
  fort_damage: { value: 150, min: 0, max: 400, step: 5 },
  fort_push: { value: 70, min: 0, max: 300, step: 5 },
  spike_dps: { value: 11, min: 0, max: 100, step: 1 },  // Shield Deployment: contact damage per second
  spike_radius: { value: 36, min: 10, max: 150, step: 2 },
  spike_slow: { value: 0.35, min: 0, max: 0.9, step: 0.05 },
  finisher_hits: { value: 8, min: 2, max: 30, step: 1 },  // Unrelenting Fury: hits per finishing strike
  finisher_mul: { value: 5, min: 1, max: 30, step: 0.5 },
  order_every: { value: 24, min: 4, max: 90, step: 1 },  // Command Order
  order_time: { value: 7, min: 1, max: 30, step: 0.5 },
  toss_spear_every: { value: 6, min: 1, max: 30, step: 0.5 },  // Spear Toss
  toss_spear_mul: { value: 5, min: 1, max: 30, step: 0.5 },
  // v15 Brynja + Berserker + Axe Thrower: rough numbers
  cost_brynja: { value: 320, min: 50, max: 900, step: 10 },
  brynja_hp: { value: 560, min: 50, max: 1500, step: 10 },
  brynja_damage: { value: 23, min: 1, max: 100, step: 1 },
  brynja_rate: { value: 1.2, min: 0.2, max: 5, step: 0.1 },
  brynja_range: { value: 68, min: 30, max: 300, step: 5 },
  brynja_block: { value: 2, min: 0, max: 6, step: 1 },
  brynja_boss: { value: 2.5, min: 1, max: 6, step: 0.1 },        // her job: this much more on elites and bosses
  brynja_finisher: { value: 1.8, min: 1, max: 6, step: 0.1 },  // the last hit of her combo
  brynja_burst: { value: 70, min: 0, max: 600, step: 10 },     // Bloodstorm: full Bleed explodes
  rematch_time: { value: 10, min: 1, max: 40, step: 1 },       // Rematch: seconds after getting back up
  rematch_bonus: { value: 0.25, min: 0, max: 2, step: 0.05 },  // and how much harder she hits
  cost_berserker: { value: 160, min: 20, max: 400, step: 5 },
  berserker_hp: { value: 220, min: 20, max: 900, step: 10 },
  berserker_damage: { value: 9, min: 1, max: 60, step: 1 },
  berserker_rate: { value: 1, min: 0.2, max: 5, step: 0.1 },
  berserker_range: { value: 62, min: 30, max: 300, step: 5 },
  berserker_block: { value: 1, min: 0, max: 4, step: 1 },
  frenzy_speed: { value: 0.6, min: 0, max: 3, step: 0.05 },    // attack speed at full Frenzy
  cost_axethrower: { value: 150, min: 20, max: 400, step: 5 },
  axethrower_hp: { value: 80, min: 10, max: 400, step: 5 },
  axethrower_damage: { value: 10, min: 1, max: 60, step: 1 },
  axethrower_rate: { value: 0.9, min: 0.2, max: 5, step: 0.1 },
  axethrower_range: { value: 130, min: 40, max: 400, step: 5 },
  cost_knight: { value: 120, min: 20, max: 400, step: 5 },
  knight_hp: { value: 200, min: 20, max: 900, step: 10 },
  knight_damage: { value: 9, min: 1, max: 60, step: 1 },
  knight_rate: { value: 0.9, min: 0.2, max: 5, step: 0.1 },
  knight_range: { value: 62, min: 30, max: 300, step: 5 },
  knight_block: { value: 1, min: 0, max: 6, step: 1 },
  guard_range: { value: 115, min: 20, max: 400, step: 5 },  // Bodyguard: enemies attacking someone this close to a Knight attack him instead
  cost_spearman: { value: 110, min: 20, max: 400, step: 5 },
  spearman_hp: { value: 85, min: 10, max: 400, step: 5 },
  spearman_damage: { value: 12, min: 1, max: 60, step: 1 },
  spearman_rate: { value: 1, min: 0.2, max: 5, step: 0.1 },
  spearman_range: { value: 100, min: 30, max: 300, step: 5 },
  spear_armor: { value: 4, min: 1, max: 10, step: 0.25 },  // extra damage to Armored enemies (his job), on top of Puncture
  wolf_hp: { value: 34, min: 5, max: 300, step: 2 },
  wolf_speed: { value: 80, min: 20, max: 250, step: 5 },
  wolf_dps: { value: 9, min: 0, max: 60, step: 1 },
  wolf_circle: { value: 1.6, min: 0, max: 10, step: 0.2 },  // seconds they circle before they bite
  wolf_hunt_time: { value: 10, min: 1, max: 40, step: 1 },
  bounty_wolf: { value: 5, min: 0, max: 30, step: 1 },
  gate_dmg_wolf: { value: 2, min: 0, max: 20, step: 1 },
  // v9 Cassia + Catchpole + Arbalist (Build Timeline Step 7): rough numbers
  cost_cassia: { value: 320, min: 50, max: 900, step: 10 },
  cassia_hp: { value: 240, min: 50, max: 1500, step: 10 },
  cassia_damage: { value: 13, min: 1, max: 100, step: 1 },
  cassia_range: { value: 165, min: 50, max: 500, step: 5 },
  cassia_pierce: { value: 3, min: 0, max: 10, step: 1 },         // v10: light bolts go through this many more enemies
  cassia_mag: { value: 5, min: 1, max: 30, step: 1 },            // bolts per burst
  cassia_gap: { value: 0.16, min: 0.05, max: 1, step: 0.01 },    // seconds between bolts
  cassia_reload: { value: 1.5, min: 0.1, max: 6, step: 0.1 },
  slippery_dmg: { value: 0.8, min: 0.1, max: 1, step: 0.05 },    // Slippery: damage she takes
  slippery_up: { value: 1.5, min: 1, max: 4, step: 0.1 },        // and how much faster she gets back up
  suppress_slow: { value: 0.25, min: 0, max: 0.9, step: 0.05 },
  suppress_hits: { value: 5, min: 1, max: 20, step: 1 },         // bolts on one enemy per Stagger
  flare_every: { value: 8, min: 1, max: 30, step: 0.5 },
  flare_time: { value: 5, min: 1, max: 20, step: 0.5 },
  flare_radius: { value: 85, min: 20, max: 250, step: 5 },
  net_every: { value: 6, min: 1, max: 30, step: 0.5 },
  net_time: { value: 2.5, min: 0.5, max: 10, step: 0.5 },
  blast_shots: { value: 6, min: 1, max: 20, step: 1 },           // every this many bolts one explodes
  blast_mul: { value: 1.75, min: 0.5, max: 10, step: 0.25 },
  blast_radius: { value: 55, min: 20, max: 200, step: 5 },
  payload_mul: { value: 7, min: 1, max: 50, step: 1 },
  payload_radius: { value: 110, min: 30, max: 300, step: 5 },
  payload_bursts: { value: 4, min: 1, max: 20, step: 1 },
  pocket_gold: { value: 1, min: 0, max: 20, step: 1 },           // Pocket Change: per kill of hers
  bounty_gold: { value: 8, min: 0, max: 100, step: 1 },          // Wanted: x2 for a Burrower, x5 for the Alpha
  bounty_cap: { value: 100, min: 0, max: 1000, step: 10 },       // flat cap on her gold per wave (decided 2026-12-06)
  bounty_repost: { value: 4, min: 0, max: 30, step: 0.5 },       // seconds before a new Wanted poster
  bounty_hurt: { value: 0.4, min: 0, max: 3, step: 0.1 },        // Dead or Alive: her bonus on bounty targets
  wanted_per: { value: 0.03, min: 0, max: 0.5, step: 0.01 },     // Most Wanted: damage per bounty collected, for the whole battle
  wanted_max: { value: 1.5, min: 0, max: 10, step: 0.1 },        // and its limit
  cost_catchpole: { value: 140, min: 20, max: 400, step: 5 },
  catchpole_hp: { value: 150, min: 20, max: 600, step: 10 },
  catchpole_damage: { value: 12, min: 1, max: 60, step: 1 },
  catchpole_rate: { value: 1, min: 0.2, max: 5, step: 0.1 },
  catchpole_range: { value: 70, min: 30, max: 300, step: 5 },
  catchpole_block: { value: 1, min: 0, max: 4, step: 1 },
  catch_every: { value: 6, min: 1, max: 30, step: 0.5 },
  catch_time: { value: 2.5, min: 0.5, max: 10, step: 0.5 },
  catch_bonus: { value: 0.3, min: 0, max: 2, step: 0.05 },       // extra damage a caught enemy takes
  toss_every: { value: 8, min: 1, max: 30, step: 0.5 },
  toss_dist: { value: 160, min: 20, max: 500, step: 10 },
  cost_arbalist: { value: 175, min: 20, max: 400, step: 5 },
  arbalist_hp: { value: 90, min: 10, max: 400, step: 5 },
  arbalist_damage: { value: 30, min: 1, max: 200, step: 1 },
  arbalist_rate: { value: 0.35, min: 0.1, max: 3, step: 0.05 },
  arbalist_armor: { value: 3, min: 1, max: 10, step: 0.25 },     // v10 Armor Piercer: extra damage to Armored enemies (his job)
  arbalist_range: { value: 170, min: 40, max: 500, step: 5 },
  // v5 status effects (Build Timeline Step 2): rough numbers
  weak_base: { value: 0.15, min: 0, max: 1, step: 0.05 },   // Weakened: +damage taken, first stack
  weak_per: { value: 0.05, min: 0, max: 0.5, step: 0.01 },  // each extra stack
  weak_max: { value: 4, min: 1, max: 10, step: 1 },
  weak_fade: { value: 3, min: 0.5, max: 10, step: 0.5 },    // seconds before one extra stack fades
  bleed_dps: { value: 4, min: 0, max: 30, step: 1 },        // per stack
  bleed_time: { value: 4, min: 0.5, max: 10, step: 0.5 },
  bleed_max: { value: 5, min: 1, max: 20, step: 1 },
  stagger_time: { value: 0.5, min: 0.1, max: 2, step: 0.1 },
  snare_time: { value: 2, min: 0.5, max: 6, step: 0.5 },
  snare_every: { value: 5, min: 1, max: 20, step: 1 },      // Hunter snare trap cooldown
  sunder_time: { value: 4, min: 0.5, max: 10, step: 0.5 },
  puncture_mul: { value: 0.6, min: 0, max: 1, step: 0.05 }, // a Puncture hit on a resistant enemy does this much
  mark_time_hunter: { value: 4, min: 0.5, max: 15, step: 0.5 }, // Mark lasts this long when the Hunter applies it
  hero_detect: { value: 90, min: 0, max: 300, step: 10 },   // the hero sees camo this close
  badger_hp: { value: 55, min: 5, max: 300, step: 5 },      // Delver Badger: Hidden (camo)
  badger_speed: { value: 46, min: 10, max: 150, step: 2 },
  badger_dps: { value: 6, min: 0, max: 50, step: 1 },
  bounty_badger: { value: 9, min: 0, max: 60, step: 1 },
  gate_dmg_badger: { value: 2, min: 0, max: 20, step: 1 },
  cost_archer: { value: 150, min: 50, max: 400, step: 5 },
  cost_shield: { value: 200, min: 50, max: 400, step: 5 },
  cost_support: { value: 175, min: 50, max: 400, step: 5 },
  cost_hunter: { value: 160, min: 50, max: 400, step: 5 },   // v2 Specialist (guessed)
  cost_merchant: { value: 120, min: 50, max: 400, step: 5 }, // v2 Economy (guessed)
  bounty_pip: { value: 2, min: 0, max: 30, step: 1 },
  bounty_walker: { value: 5, min: 0, max: 30, step: 1 },
  bounty_swarm: { value: 2, min: 0, max: 30, step: 1 },
  bounty_burrower: { value: 15, min: 0, max: 60, step: 1 },
  bounty_flyer: { value: 6, min: 0, max: 30, step: 1 },
  bounty_alpha: { value: 100, min: 0, max: 300, step: 5 },
  wave_clear_base: { value: 80, min: 0, max: 200, step: 5 },
  wave_clear_per_wave: { value: 15, min: 0, max: 50, step: 1 },
  villager_gold: { value: 25, min: 0, max: 100, step: 5 },
  sell_refund: { value: 0.7, min: 0, max: 1, step: 0.05 },
  upgrade_t1: { value: 90, min: 10, max: 500, step: 5 },
  upgrade_t2: { value: 140, min: 10, max: 500, step: 5 },
  upgrade_t3: { value: 220, min: 10, max: 800, step: 5 },
  upgrade_t4: { value: 350, min: 10, max: 1000, step: 5 },

  // Gate damage by size — from the doc (Alpha's and Flyer's guessed)
  gate_dmg_pip: { value: 1, min: 0, max: 20, step: 1 },
  gate_dmg_walker: { value: 2, min: 0, max: 20, step: 1 },
  gate_dmg_swarm: { value: 1, min: 0, max: 20, step: 1 },
  gate_dmg_burrower: { value: 5, min: 0, max: 30, step: 1 },
  gate_dmg_flyer: { value: 3, min: 0, max: 30, step: 1 },
  gate_dmg_alpha: { value: 75, min: 0, max: 200, step: 5 }, // v9: only a nearly untouched gate survives one leak
  gate_dmg_alpha_journey: { value: 40, min: 0, max: 200, step: 5 },

  // Hero (MC). px = logical pixels on a 1280x720 field
  mc_hp: { value: 240, min: 50, max: 600, step: 10 },
  mc_down_time: { value: 12, min: 10, max: 15, step: 0.5 },    // seconds, doc: 10 to 15
  strike_radius: { value: 120, min: 40, max: 250, step: 5 },
  strike_damage: { value: 35, min: 5, max: 150, step: 5 },
  strike_knockback: { value: 70, min: 0, max: 200, step: 5 },
  strike_cooldown: { value: 14, min: 2, max: 40, step: 1 },
  mc_xp_level: { value: 30, min: 5, max: 200, step: 5 },
  mc_level_bonus: { value: 0.08, min: 0, max: 0.3, step: 0.01 },
  mc_max_level: { value: 10, min: 1, max: 20, step: 1 },
  // Hero gear (v2): the weapon changes what the hero does and what W does
  crossbow_range: { value: 175, min: 80, max: 320, step: 5 },
  crossbow_damage: { value: 8, min: 1, max: 40, step: 1 },
  crossbow_rate: { value: 1.2, min: 0.2, max: 4, step: 0.1 },
  bolt_damage: { value: 70, min: 10, max: 300, step: 5 },      // W: piercing bolt through a line
  bolt_cooldown: { value: 12, min: 2, max: 40, step: 1 },
  sword_range: { value: 70, min: 30, max: 140, step: 5 },
  sword_damage: { value: 22, min: 1, max: 80, step: 1 },
  sword_rate: { value: 0.8, min: 0.2, max: 4, step: 0.1 },
  sword_cleave: { value: 50, min: 0, max: 120, step: 5 },      // px around the target also hit
  sword_block: { value: 2, min: 0, max: 6, step: 1 },          // the hero holds enemies like a shield
  guard_time: { value: 6, min: 1, max: 15, step: 0.5 },        // W: guard stance
  guard_block: { value: 4, min: 1, max: 8, step: 1 },
  guard_reduction: { value: 0.6, min: 0, max: 0.9, step: 0.05 },
  guard_cooldown: { value: 18, min: 2, max: 40, step: 1 },
  staff_range: { value: 240, min: 100, max: 360, step: 5 },
  staff_damage: { value: 5, min: 1, max: 40, step: 1 },
  staff_rate: { value: 1.0, min: 0.2, max: 4, step: 0.1 },
  staff_slow: { value: 0.3, min: 0, max: 0.8, step: 0.05 },    // each hit slows for 1 s
  frost_radius: { value: 90, min: 30, max: 200, step: 5 },     // W: frost field at the cursor
  frost_slow: { value: 0.6, min: 0, max: 0.9, step: 0.05 },
  frost_time: { value: 5, min: 1, max: 15, step: 0.5 },
  frost_cooldown: { value: 16, min: 2, max: 40, step: 1 },
  plate_hp: { value: 1.6, min: 1, max: 3, step: 0.1 },         // plate armor: HP multiplier
  plate_rate: { value: 0.9, min: 0.5, max: 1, step: 0.05 },    // and attack-rate multiplier

  // Companions
  companion_down_time: { value: 15, min: 3, max: 40, step: 1 },
  archer_hp: { value: 70, min: 10, max: 300, step: 5 },
  archer_range: { value: 190, min: 80, max: 350, step: 5 },
  archer_damage: { value: 9, min: 1, max: 50, step: 1 },
  archer_rate: { value: 1.0, min: 0.2, max: 4, step: 0.1 },
  shield_hp: { value: 260, min: 20, max: 500, step: 10 },
  shield_range: { value: 48, min: 20, max: 120, step: 2 },
  shield_damage: { value: 9, min: 1, max: 40, step: 1 },
  shield_rate: { value: 1.0, min: 0.2, max: 4, step: 0.1 },
  shield_block: { value: 2, min: 1, max: 6, step: 1 },
  support_hp: { value: 80, min: 10, max: 300, step: 5 },
  support_range: { value: 135, min: 50, max: 300, step: 5 },
  support_heal: { value: 8, min: 1, max: 60, step: 1 },
  support_rate: { value: 0.5, min: 0.1, max: 3, step: 0.05 },
  hunter_hp: { value: 70, min: 10, max: 300, step: 5 },
  hunter_range: { value: 200, min: 80, max: 350, step: 5 },
  hunter_damage: { value: 7, min: 1, max: 50, step: 1 },
  hunter_rate: { value: 1.2, min: 0.2, max: 4, step: 0.1 },
  hunter_air_mult: { value: 3, min: 1, max: 6, step: 0.5 },    // damage multiplier against flyers
  merchant_hp: { value: 60, min: 10, max: 300, step: 5 },
  merchant_range: { value: 150, min: 50, max: 300, step: 5 },
  merchant_income: { value: 8, min: 0, max: 40, step: 1 },     // gold per tick during a wave
  merchant_tick: { value: 6, min: 1, max: 20, step: 0.5 },     // seconds
  high_ground_range: { value: 0.25, min: 0, max: 1, step: 0.05 },

  // Bonds (v2): people who trust each other fight better side by side
  bond_range: { value: 130, min: 40, max: 300, step: 5 },
  bond_cover_fire: { value: 0.2, min: 0, max: 1, step: 0.05 },     // Archer + Shield: archer damage
  bond_old_friends: { value: 0.2, min: 0, max: 0.8, step: 0.05 },  // Shield + Support: shield damage taken down
  bond_sworn: { value: 0.2, min: 0, max: 1, step: 0.05 },          // Hero + Shield: hero damage
  bond_hunting: { value: 0.15, min: 0, max: 1, step: 0.05 },       // Archer + Hunter: both attack rate
  bond_family: { value: 0.25, min: 0, max: 1, step: 0.05 },        // Merchant + Support: income

  // Enemies
  enemy_hp_growth: { value: 0.08, min: 0, max: 0.5, step: 0.01 },
  pip_hp: { value: 14, min: 2, max: 100, step: 1 },        // the weakest monster: early waves
  pip_speed: { value: 46, min: 10, max: 150, step: 2 },
  walker_hp: { value: 40, min: 5, max: 300, step: 5 },
  walker_speed: { value: 42, min: 10, max: 150, step: 2 },
  walker_dps: { value: 8, min: 0, max: 50, step: 1 },
  swarm_hp: { value: 9, min: 1, max: 60, step: 1 },
  swarm_speed: { value: 95, min: 20, max: 250, step: 5 },
  swarm_gather: { value: 1.6, min: 0, max: 5, step: 0.1 },
  burrower_hp: { value: 110, min: 10, max: 500, step: 5 },
  burrower_speed: { value: 40, min: 10, max: 150, step: 2 },
  burrower_dps: { value: 14, min: 0, max: 60, step: 1 },
  burrower_tell: { value: 2.5, min: 2, max: 3, step: 0.1 },
  burrower_attack_time: { value: 4, min: 1, max: 10, step: 0.5 },
  flyer_hp: { value: 30, min: 5, max: 200, step: 5 },
  flyer_speed: { value: 70, min: 20, max: 200, step: 5 },
  flyer_tell: { value: 2, min: 0.5, max: 5, step: 0.1 },       // seconds its shadow shows first
  alpha_hp: { value: 3000, min: 200, max: 20000, step: 50 },     // v9: the wall (like BTD's first MOAB). Skirmish only
  alpha_hp_journey: { value: 1700, min: 200, max: 20000, step: 50 }, // Journey battles are 6 waves: the old boss until Step 8
  alpha_speed: { value: 22, min: 5, max: 80, step: 1 },
  boss_hold: { value: 3, min: 0.5, max: 10, step: 0.5 },
  alpha_slam_damage: { value: 60, min: 0, max: 300, step: 5 },
  alpha_slam_radius: { value: 100, min: 30, max: 250, step: 5 },
  alpha_slam_windup: { value: 1.4, min: 0.3, max: 4, step: 0.1 },
  alpha_slam_every: { value: 5, min: 1, max: 15, step: 0.5 },
  mud_slow: { value: 0.45, min: 0, max: 0.9, step: 0.05 },
  villager_speed: { value: 34, min: 10, max: 100, step: 2 },
  villagers_per_wave: { value: 4, min: 0, max: 12, step: 1 },

  // Map twists (v2)
  tide_low: { value: 18, min: 3, max: 60, step: 1 },     // seconds of low tide
  tide_warn: { value: 4, min: 1, max: 10, step: 0.5 },   // the tell: water creeping in
  tide_high: { value: 9, min: 2, max: 30, step: 1 },     // flooded: people there cannot act
  tide_slow: { value: 0.5, min: 0, max: 0.9, step: 0.05 },
  stall_hp: { value: 60, min: 10, max: 300, step: 5 },
  stall_reach: { value: 70, min: 20, max: 150, step: 5 }, // px: enemies this close wreck a stall
  stall_dps: { value: 10, min: 0, max: 50, step: 1 },
  stall_gold: { value: 30, min: 0, max: 150, step: 5 },   // each stall that survives a wave

  // Journey (v3): the campaign skeleton
  journey_waves: { value: 6, min: 3, max: 10, step: 1 },     // waves per campaign battle
  squad_start: { value: 3, min: 1, max: 6, step: 1 },        // people per battle at the start
  squad_max: { value: 5, min: 1, max: 6, step: 1 },          // grows by 1 every 2 battles won
  ally_gold: { value: 20, min: 0, max: 100, step: 5 },       // + starting gold per saved settlement
  win_supplies: { value: 40, min: 0, max: 200, step: 5 },    // + half the gate HP left
  loss_supplies: { value: 10, min: 0, max: 100, step: 5 },
  injury_battles: { value: 1, min: 1, max: 3, step: 1 },     // battles a hurt companion sits out
  medic_cost: { value: 30, min: 0, max: 200, step: 5 },      // supplies to heal one injury at a shop
  gear_weapon_cost: { value: 80, min: 0, max: 300, step: 5 },
  gear_plate_cost: { value: 100, min: 0, max: 300, step: 5 },

  // Waves per map: groups of { kind, count, gap (s), delay (s), road (entry index; omit to alternate) }.
  // Not sliders.
  maps_waves: {
    village: [
      { groups: [{ kind: 'pip', count: 10, gap: 1.2, delay: 0 }] },
      { groups: [{ kind: 'pip', count: 10, gap: 1.0, delay: 0 }, { kind: 'walker', count: 4, gap: 2, delay: 6 }] },
      { villagers: true, groups: [{ kind: 'walker', count: 9, gap: 1.3, delay: 0 }, { kind: 'pip', count: 8, gap: 0.8, delay: 3 }] },
      { groups: [{ kind: 'swarm', count: 10, delay: 0 }, { kind: 'swarm', count: 10, delay: 9 }, { kind: 'badger', count: 2, gap: 2.4, delay: 5 }] },
      { groups: [{ kind: 'walker', count: 8, gap: 1.4, delay: 0 }, { kind: 'swarm', count: 10, delay: 6 }] },
      { villagers: true, groups: [{ kind: 'walker', count: 10, gap: 1.2, delay: 0 }, { kind: 'swarm', count: 10, delay: 4 }, { kind: 'swarm', count: 12, delay: 12 }, { kind: 'badger', count: 3, gap: 2.4, delay: 5 }] },
      { groups: [{ kind: 'walker', count: 8, gap: 1.5, delay: 0 }, { kind: 'burrower', count: 2, gap: 8, delay: 4 }, { kind: 'wolf', count: 4, gap: 0.35, delay: 10, road: 0 }] },
      { groups: [{ kind: 'walker', count: 12, gap: 1.1, delay: 0 }, { kind: 'swarm', count: 10, delay: 5 }, { kind: 'burrower', count: 2, gap: 6, delay: 8 }, { kind: 'swarm', count: 12, delay: 15 }, { kind: 'badger', count: 4, gap: 2.4, delay: 5 }] },
      { villagers: true, groups: [{ kind: 'walker', count: 14, gap: 1.0, delay: 0 }, { kind: 'swarm', count: 12, delay: 4 }, { kind: 'burrower', count: 3, gap: 5, delay: 7 }, { kind: 'swarm', count: 12, delay: 14 }, { kind: 'swarm', count: 10, delay: 20 }, { kind: 'badger', count: 3, gap: 2.4, delay: 5 }, { kind: 'wolf', count: 5, gap: 0.35, delay: 16, road: 0 }] },
      { groups: [{ kind: 'walker', count: 8, gap: 1.4, delay: 0 }, { kind: 'alpha', count: 1, delay: 6 }, { kind: 'swarm', count: 10, delay: 12 }, { kind: 'burrower', count: 2, gap: 6, delay: 16 }] },
    ],
    tide: [
      { groups: [{ kind: 'pip', count: 10, gap: 1.1, delay: 0, road: 0 }] },
      { groups: [{ kind: 'pip', count: 7, gap: 1.1, delay: 0, road: 0 }, { kind: 'pip', count: 7, gap: 1.1, delay: 4, road: 1 }, { kind: 'walker', count: 3, gap: 2, delay: 8 }] },
      { groups: [{ kind: 'walker', count: 6, gap: 1.4, delay: 0, road: 1 }, { kind: 'pip', count: 8, gap: 0.9, delay: 2, road: 0 }, { kind: 'flyer', count: 3, gap: 2, delay: 6 }] },
      { groups: [{ kind: 'swarm', count: 10, delay: 0, road: 0 }, { kind: 'swarm', count: 10, delay: 8, road: 1 }, { kind: 'badger', count: 2, gap: 2.4, delay: 5 }] },
      { groups: [{ kind: 'walker', count: 10, gap: 1.2, delay: 0 }, { kind: 'flyer', count: 5, gap: 1.6, delay: 5 }] },
      { groups: [{ kind: 'walker', count: 8, gap: 1.3, delay: 0, road: 0 }, { kind: 'swarm', count: 12, delay: 5, road: 1 }, { kind: 'burrower', count: 2, gap: 7, delay: 8 }, { kind: 'badger', count: 3, gap: 2.4, delay: 5 }] },
      { groups: [{ kind: 'flyer', count: 8, gap: 1.2, delay: 0 }, { kind: 'walker', count: 10, gap: 1.2, delay: 3 }, { kind: 'wolf', count: 4, gap: 0.35, delay: 10, road: 0 }] },
      { groups: [{ kind: 'walker', count: 12, gap: 1.1, delay: 0 }, { kind: 'swarm', count: 10, delay: 4, road: 0 }, { kind: 'swarm', count: 10, delay: 10, road: 1 }, { kind: 'flyer', count: 4, gap: 1.5, delay: 12 }, { kind: 'burrower', count: 2, gap: 6, delay: 8 }, { kind: 'badger', count: 4, gap: 2.4, delay: 5 }] },
      { groups: [{ kind: 'walker', count: 14, gap: 1.0, delay: 0 }, { kind: 'swarm', count: 12, delay: 5, road: 1 }, { kind: 'flyer', count: 8, gap: 1.2, delay: 8 }, { kind: 'burrower', count: 3, gap: 5, delay: 10 }, { kind: 'badger', count: 3, gap: 2.4, delay: 5 }, { kind: 'wolf', count: 5, gap: 0.35, delay: 16, road: 0 }] },
      { groups: [{ kind: 'walker', count: 8, gap: 1.4, delay: 0, road: 0 }, { kind: 'alpha', count: 1, delay: 5, road: 1 }, { kind: 'flyer', count: 6, gap: 1.5, delay: 10 }, { kind: 'swarm', count: 10, delay: 14, road: 0 }] },
    ],
    market: [
      { groups: [{ kind: 'pip', count: 6, gap: 1.3, delay: 0, road: 0 }, { kind: 'pip', count: 6, gap: 1.3, delay: 3, road: 1 }] },
      { groups: [{ kind: 'pip', count: 5, gap: 1.2, delay: 0, road: 0 }, { kind: 'pip', count: 5, gap: 1.2, delay: 2, road: 1 }, { kind: 'pip', count: 5, gap: 1.2, delay: 4, road: 2 }, { kind: 'walker', count: 3, gap: 2, delay: 8 }] },
      { groups: [{ kind: 'swarm', count: 10, delay: 0, road: 2 }, { kind: 'walker', count: 6, gap: 1.4, delay: 3, road: 0 }, { kind: 'flyer', count: 3, gap: 2, delay: 7 }] },
      { groups: [{ kind: 'walker', count: 6, gap: 1.4, delay: 0, road: 1 }, { kind: 'swarm', count: 10, delay: 4, road: 0 }, { kind: 'swarm', count: 10, delay: 10, road: 2 }, { kind: 'badger', count: 2, gap: 2.4, delay: 5 }] },
      { groups: [{ kind: 'burrower', count: 2, gap: 6, delay: 2 }, { kind: 'walker', count: 10, gap: 1.2, delay: 0 }, { kind: 'flyer', count: 4, gap: 1.6, delay: 6 }] },
      { groups: [{ kind: 'swarm', count: 12, delay: 0, road: 1 }, { kind: 'swarm', count: 12, delay: 6, road: 2 }, { kind: 'walker', count: 8, gap: 1.3, delay: 2, road: 0 }, { kind: 'badger', count: 3, gap: 2.4, delay: 5 }] },
      { groups: [{ kind: 'flyer', count: 10, gap: 1.1, delay: 0 }, { kind: 'walker', count: 10, gap: 1.2, delay: 2 }, { kind: 'burrower', count: 2, gap: 6, delay: 6 }, { kind: 'wolf', count: 4, gap: 0.35, delay: 10, road: 1 }] },
      { groups: [{ kind: 'walker', count: 15, gap: 1.0, delay: 0 }, { kind: 'swarm', count: 10, delay: 4, road: 0 }, { kind: 'swarm', count: 10, delay: 9, road: 1 }, { kind: 'burrower', count: 3, gap: 5, delay: 7 }, { kind: 'badger', count: 4, gap: 2.4, delay: 5 }] },
      { groups: [{ kind: 'walker', count: 16, gap: 0.9, delay: 0 }, { kind: 'flyer', count: 10, gap: 1.1, delay: 4 }, { kind: 'swarm', count: 12, delay: 8, road: 2 }, { kind: 'burrower', count: 3, gap: 5, delay: 10 }, { kind: 'swarm', count: 12, delay: 15, road: 1 }, { kind: 'badger', count: 3, gap: 2.4, delay: 5 }, { kind: 'wolf', count: 5, gap: 0.35, delay: 16, road: 1 }] },
      { groups: [{ kind: 'walker', count: 10, gap: 1.3, delay: 0 }, { kind: 'alpha', count: 1, delay: 5, road: 0 }, { kind: 'flyer', count: 8, gap: 1.3, delay: 9 }, { kind: 'burrower', count: 2, gap: 6, delay: 12 }, { kind: 'swarm', count: 12, delay: 16, road: 2 }] },
    ],
  },
};
