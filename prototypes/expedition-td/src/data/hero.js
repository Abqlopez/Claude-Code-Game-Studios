// PROTOTYPE - NOT FOR PRODUCTION
// ---- Hero gear (Stage 3). One row per thing; rules live in hero/combat.js. ---------------
const TYPE_NAME = { sword: 'Sword', greatsword: 'Greatsword', bow: 'Bow', crossbow: 'Crossbow', staff: 'Staff', relic: 'Relic', seal: 'Seal', claws: 'Claws', gadget: 'Gadget', cannon: 'Hand cannon' };
const STATS = ['might', 'finesse', 'arcana', 'devotion', 'artifice', 'grit'];
// class: starting stats [might, finesse, arcana, devotion, artifice, grit], the two basic weapons, the armor
const CLASSES = {
  martial: { name: 'Martial', stats: [12, 12, 8, 8, 8, 10], weapons: ['wayfarer', 'gatekeeper'], armor: 'gatewarden' },
  ranger: { name: 'Ranger', stats: [8, 16, 8, 8, 8, 10], weapons: ['longbow', 'roadwarden'], armor: 'leathers' },
  arcane: { name: 'Arcane', stats: [8, 8, 16, 8, 8, 10], weapons: ['staff', 'grimoire'], armor: 'robes' },
  wildborn: { name: 'Wildborn', stats: [8, 8, 8, 16, 8, 10], weapons: ['seal', 'claws'], armor: 'mantle' },
  engineer: { name: 'Engineer', stats: [8, 8, 8, 8, 16, 10], weapons: ['satchel', 'thunder'], armor: 'apron' },
};
// weapon: [name, type, tier, what it needs, grows by]. The first stat it needs is its damage type.
const weapon = (name, type, tier, needs, grows) => ({ name, type, tier, needs, grows });
const HWEAPONS = {
  wayfarer: weapon("Wayfarer's Edge", 'sword', 0, { finesse: 12 }, { rate: 0.05 }), gatekeeper: weapon('Gatekeeper', 'greatsword', 0, { might: 12 }, { hp: 0.1 }),
  longbow: weapon("Huntsman's Longbow", 'bow', 0, { finesse: 14 }, { range: 0.05 }), roadwarden: weapon('Roadwarden', 'crossbow', 0, { finesse: 14 }, { through: 1 }),
  staff: weapon("Student's Staff", 'staff', 0, { arcana: 14 }, { slow: 0.03 }), grimoire: weapon('Worn Grimoire', 'relic', 0, { arcana: 14 }, { range: 0.05 }),
  seal: weapon("Pilgrim's Seal", 'seal', 0, { devotion: 14 }, { heal: 0.1 }), claws: weapon('Wolfhide Claws', 'claws', 0, { devotion: 14 }, { ramp: 0.12 }),
  satchel: weapon('Powder Satchel', 'gadget', 0, { artifice: 14 }, { blast: 0.06 }), thunder: weapon('Old Thunder', 'cannon', 0, { artifice: 14 }, { blast: 0.06 }),
  emberwake: weapon('Emberwake', 'sword', 1, { finesse: 18, arcana: 14 }, { burn: 0.1 }), comet: weapon("Comet's Grave", 'greatsword', 1, { might: 18, arcana: 14 }, { area: 0.08 }),
  harp: weapon("Widow's Harp", 'bow', 1, { finesse: 18, devotion: 14 }, { poison: 0.1 }), ironmaw: weapon('Ironmaw', 'crossbow', 1, { finesse: 18, might: 14 }, { armor: 0.08 }),
  scepter: weapon('Drowned Scepter', 'staff', 1, { arcana: 24 }, { area: 0.08 }), signet: weapon('Signet of Ashes', 'relic', 1, { arcana: 22 }, { sparks: 2 }),
  thorn: weapon('Thornbound Seal', 'seal', 1, { devotion: 24 }, { thorns: 0.1 }), talons: weapon('Bloodroot Talons', 'claws', 1, { devotion: 18, finesse: 14 }, { bleed: 0.1 }),
  stormjar: weapon('Stormjar', 'gadget', 1, { artifice: 18, arcana: 14 }, { bolt: 0.1 }), argument: weapon('The Last Argument', 'cannon', 1, { artifice: 18, might: 14 }, { blast: 0.06 }),
  cinders: weapon('Harvest of Cinders', 'greatsword', 2, { might: 22, artifice: 16 }, { ground: 0.1 }), roar: weapon("Greyback's Roar", 'cannon', 2, { artifice: 28 }, { blast: 0.06 }),
  fangs: weapon('Solstice Fangs', 'claws', 2, { devotion: 24, finesse: 18 }, { season: 0.05 }), night: weapon('Longest Night', 'bow', 2, { finesse: 24, arcana: 18 }, { frost: 0.08 }),
  lying: weapon('The Lying Light', 'staff', 2, { arcana: 32 }, { light: 0.5 }), fathom: weapon('Fathomhook', 'crossbow', 2, { finesse: 26, artifice: 20 }, { air: 0.08 }),
  lastword: weapon("Earth's Last Word", 'sword', 2, { finesse: 26, might: 20 }, { chip: 0.05 }), faultline: weapon('Faultline Charges', 'gadget', 2, { artifice: 26, might: 20 }, { area: 0.08 }),
  unanswered: weapon('The Unanswered Prayer', 'seal', 2, { devotion: 34 }, { heal: 0.1 }), skull: weapon("Cantor's Skull", 'relic', 2, { arcana: 28, devotion: 20 }, { voice: 0.5 }),
  worldeater: weapon('Worldeater', 'greatsword', 3, { might: 24, devotion: 24 }, {}), godless: weapon('Godless', 'sword', 3, { might: 24, finesse: 24 }, {}),
};
// armor: [name, class, tier, needs, HP multiplier, what it does]
const armor = (name, cls, tier, needs, hp, what) => ({ name, cls, tier, needs, hp, what });
const HARMOR = {
  gatewarden: armor("Gatewarden's Plate", 'martial', 0, { might: 12 }, 1.6, '-15% damage taken, attacks 10% slower'),
  leathers: armor('Trailworn Leathers', 'ranger', 0, { finesse: 14 }, 1.0, '+8% range'),
  robes: armor("Scholar's Robes", 'arcane', 0, { arcana: 14 }, 0.9, 'skill back 12% faster'),
  mantle: armor('Mosswoven Mantle', 'wildborn', 0, { devotion: 14 }, 1.1, 'heals 1% a second'),
  apron: armor("Forgehand's Apron", 'engineer', 0, { artifice: 14 }, 1.2, 'blasts 10% bigger'),
  oathbreaker: armor("Oathbreaker's Warplate", 'martial', 1, { might: 18 }, 1.7, 'up to +30% damage when hurt, 10% slower'),
  duskrunner: armor("Duskrunner's Cloak", 'ranger', 1, { finesse: 18 }, 1.0, 'first hit on each enemy +40%'),
  starfall: armor('Starfall Vestments', 'arcane', 1, { arcana: 18 }, 0.9, '+25% speed for 4 s after the skill'),
  rootbound: armor('Rootbound Hide', 'wildborn', 1, { devotion: 18 }, 1.3, 'gets up twice as fast and heals friends'),
  furnace: armor('Furnace Harness', 'engineer', 1, { artifice: 18 }, 1.3, 'every 10th kill, the next hit explodes'),
  burningking: armor('Hide of the Burning King', 'martial', 2, { might: 24 }, 1.8, 'attackers catch Burn, 10% slower'),
  twowinters: armor('Pelt of Two Winters', 'wildborn', 2, { devotion: 25 }, 1.4, 'over half HP +15% speed, under it -30% damage taken'),
  drowned: armor('Shroud of the Drowned Watch', 'ranger', 2, { finesse: 26 }, 1.1, 'attacked last; +20% damage after 5 s unhurt'),
  wardenstone: armor('Wardenstone Frame', 'engineer', 2, { artifice: 27 }, 1.5, 'every 20 s blocks a hit and bursts'),
  lastchoir: armor('Regalia of the Last Choir', 'arcane', 2, { arcana: 28 }, 1.0, 'first downing: stays up at half HP, skill ready'),
};
const HACC = {
  heartwood: ['Heartwood Charm', '+15% HP', 0], fang: ['Whetted Fang', '+8% damage', 0], falconer: ["Falconer's Band", '+6% range', 0], quickstep: ['Quickstep Cord', '+7% attack speed', 0],
  coin: ["Merchant's Lucky Coin", 'hero kills +10% gold', 0], hourglass: ['Cracked Hourglass', 'first skill each wave comes back', 1], bell: ["Gravekeeper's Bell", '+30% damage for 8 s when a friend falls', 1],
  lantern: ["Wayfinder's Lantern", 'friends nearby +5% damage', 1], knuckle: ["Giant's Knucklebone", '+25% vs bosses and elites, -10% others', 1], medal: ["Veteran's Medal", 'starts two battle levels up', 1],
};
// keepsakes: one per leader, one worn at a time, uses an accessory slot
const KEEPSAKES = {
  swordcord: ['Worn Sword Cord', 'first hit on each enemy Weakens', 'Ryo Sakai'], warbead: ['Varkhan War Bead', '+30% damage for 10 s after getting up', 'Brynja'], insignia: ['Scratched Insignia', 'friends nearby take 8% less', 'Voss'],
  antler: ['Antler Toggle', 'can hit Hidden enemies close by', 'Hask'], poster: ['Unsigned Wanted Poster', 'strongest enemy each wave drops gold', 'Cassia Vane'], spyglass: ['Cracked Spyglass', 'more enemies in range, up to +20%', 'Lucian Farrowgate'],
  bracelet: ['Singed Bracelet', 'a ghost flame Burns one enemy every 6 s', 'EverDean'], chainlink: ['Broken Chain Link', 'pulls one flyer low every 5 s', 'Aldous Grimmere'], thread: ['Spare Thread', '15% of damage hits a second enemy', 'Morwenna Ashgrave'],
  fuse: ['The Unlit Fuse', 'kills: 20% to explode', 'Octavia Fennimore'], lens: ['Spare Lens', '+2% per hit in a row, up to +20%', 'Bartholomew Kestrane'], soldier: ['Wind-Up Soldier', 'once a wave holds one enemy 4 s', 'Rosalind Vantreaux'],
  honey: ['Little Honey Jar', 'friends nearby slowly heal', 'Ottoline Marrowmere'], tag: ['Wooden Tag', 'once a battle, stays up at a quarter HP', 'Osric Hallowmane'], acorn: ['Temple Acorn', 'thorns on the road near the hero', 'Wilhelmina Fallowmere'],
};
const LOOKS = { body: ['Slim', 'Broad', 'Tall'], skin: ['#f4cfa8', '#e9c39c', '#c68e66', '#9a6440', '#6a422a'], face: ['Round', 'Sharp', 'Square'], eyes: ['#2a2118', '#3a6a9a', '#3a7a4a', '#8a5a2a'],
  hair: ['Short', 'Long', 'Tied', 'Bald'], hairColor: ['#1a1410', '#6a4020', '#c89040', '#8a2a1a', '#d8d8d8'], beard: ['None', 'Stubble', 'Full'], mark: ['None', 'Cheek scar', 'Brow scar', 'War paint'],
  color: ['#b02a2a', '#2f5d9a', '#3a7a3a', '#7a3a8a', '#c88a20', '#222222'], helmet: ['Shown', 'Hidden'] };
