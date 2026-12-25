// PROTOTYPE - NOT FOR PRODUCTION
// ---- Damage types (v4, Build Timeline Step 1) -----------------------------------------
// Five types from the vault's Classes note. A resisted hit does resist_mul damage, never zero.
const DTYPES = { might: { name: 'Might', c: '#ff9a5a' }, finesse: { name: 'Finesse', c: '#9ee07a' }, arcana: { name: 'Arcana', c: '#8fb4ff' },
  devotion: { name: 'Devotion', c: '#f5e27a' }, artifice: { name: 'Artifice', c: '#d8d8d8' } };
const KIND_TYPE = { archer: 'finesse', shield: 'might', hunter: 'finesse', support: 'devotion', bannerman: 'might', cook: 'finesse', wardweaver: 'arcana', medic: 'artifice', herbalist: 'devotion', merchant: null, captain: 'might', footman: 'might', ryo: 'finesse', ninja: 'finesse', monk: 'might', hask: 'finesse', houndmaster: 'might', hound: 'might', rarcher: 'finesse', cassia: 'finesse', catchpole: 'might', arbalist: 'finesse', vanguard: 'might', brynja: 'might', berserker: 'might', axethrower: 'might', knight: 'might', spearman: 'finesse' };
const WEAPON_TYPE = { crossbow: 'finesse', sword: 'might', staff: 'arcana' };
const dtypeOf = u => u.kind === 'mc' ? WEAPON_TYPE[loadout.weapon] : KIND_TYPE[u.kind];
const PROP_NAME = { finesse: 'Armored', might: 'Pliant', arcana: 'Warded', devotion: 'Hollow', artifice: 'Blastproof' };
const STATUS_TIPS = {
  burn: 'Burn (Cook, Hot Peppers): damage that grows while it stays lit, and goes out without more fire.',
  poison: 'Poison: slow damage that lasts, and a poisoned enemy cannot heal.',
  hush: 'Hushed: no special moves for a while. It still walks and attacks.',
  weak: 'Weakened (hero Q): takes more damage from everyone until it dies.',
  bleed: 'Bleed (Archer Rapid 2): damage over time, stacks.',
  stagger: 'Stagger (Shield Bash 1): a short flinch that cancels its next attack.',
  snare: 'Snared (Hunter Tracker 1): stuck in place, but still fights.',
  sunder: 'Sundered (crossbow W Bolt): armor gone for a while, everyone hits it full.',
  puncture: 'Puncture: these hits go partly through armor.',
  mark: 'Marked (Hunter Tracker 2): Hidden is revealed and every tower shoots it first.',
  caught: 'Caught (Catchpole Collar): held in place at the end of the pole.',
  ground: 'Netted: a flyer on the ground can be hit and held by everyone.',
  bounty: 'Bounty ($): kill it with anyone for bonus gold. Cassia can only earn so much per wave.',
};
function tipOnce(k) { const s0 = state.seenTip || (state.seenTip = {}); if (!s0[k]) { s0[k] = true; say(STATUS_TIPS[k], 4.5); } }
// Every enemy: the body it is drawn with, its colours, and the rules it breaks. Numbers are in config/enemies.js.
const creature = (name, body, c, c2, x = {}) => Object.assign({ name, body, c, c2, res: [] }, x);
const ENEMY = {
  // Old World
  brushhare: creature('Brushhare', 'hare', '#c9a06a', '#b08a58'),
  tuskback: creature('Tuskback', 'boar', '#6b4a3a', '#7d5a46', { charge: true }),
  fieldrats: creature('Fieldrats', 'rat', '#8a7a68', '#5a4c3e', { rush: true }),
  badger: creature('Delver Badger', 'badger', '#4a4440', '#3a3430', { dig: true }),
  kite: creature('Carrion Kite', 'bird', '#7a5232', '#5a3a22', { flying: true, dive: true }),
  greyback: creature('Old Greyback', 'bear', '#6a5a4c', '#8a7866', { unshakable: true, boss: true, roar: true }),
  scalecurl: creature('Scalecurl', 'pangolin', '#9a8258', '#c2a874', { res: ['finesse'], curl: true }),
  greymane: creature('Greymane Wolf', 'wolf', '#6a727c', '#c8ccd2', { hunts: true }),
  broodspinner: creature('Broodspinner', 'spider', '#4a3a3a', '#d8d0c0', { brood: ['spiderling', 5] }),
  hoarback: creature('Hoarback Bull', 'ox', '#8a8c94', '#e8eef2', { unshakable: true, guard: true, elite: true }),
  crab: creature('Tidewall Crab', 'crab', '#a85a48', '#d88868', { res: ['artifice'], claw: true }),
  bogleech: creature('Bogleech', 'leech', '#4a5a3a', '#7a8a5a', { res: ['might'], hunts: true, latch: true }),
  scorpion: creature('Emberlash Scorpion', 'scorpion', '#a8602a', '#d88a3a', { hunts: true, sting: true }),
  vulture: creature('Bonepicker Vulture', 'bird', '#4a4038', '#d89a8a', { flying: true, circles: true }),
  bats: creature('Belfry Bats', 'bat', '#3a3048', '#6a5878', { flying: true, dizzy: true, flock: 4 }),
  lion: creature('Evergold Lion', 'lion', '#e0b040', '#f8d878', { unshakable: true, still: true, elite: true }),
  // Changed World
  thornback: creature('Thornback', 'boar', '#5a4a2a', '#5f7a35', { res: ['finesse'], regrow: true, charge: true }),
  hollowhare: creature('Hollowhare', 'hare', '#8a8478', '#2a2620', { res: ['devotion'], brood: ['harekit', 3] }),
  glasswing: creature('Glasswing', 'moth', '#9ad8f0', '#e8fbff', { res: ['arcana'], flying: true }),
  mireslug: creature('Mire Slug', 'slug', '#b07a86', '#d8a8b0', { res: ['might'], regrow: true, trail: true }),
  cairnback: creature('Cairnback', 'beetle', '#7a7a76', '#a8a8a0', { res: ['artifice'], unshakable: true, elite: true }),
  veilmoth: creature('Veilmoth', 'moth', '#a8a8b8', '#d8d8e8', { flying: true, hidden: true, veil: true }),
  lanternfry: creature('Lanternfry', 'fish', '#5a7a9a', '#ffe98a', { res: ['might'], hidden: true, rush: true, flock: 6 }),
  petrel: creature('Galewing Petrel', 'bird', '#48607a', '#d8e8f0', { flying: true, unshakable: true }),
  tortoise: creature('Wreckshell Tortoise', 'tortoise', '#7a5a3a', '#8a9a6a', { res: ['finesse'], shell: ['crablet', 5], elite: true }),
  basilisk: creature('Glasshide Basilisk', 'lizard', '#6ab8b0', '#c8f0e8', { res: ['arcana', 'finesse'], stare: true }),
  jackal: creature('Dustwraith Jackal', 'wolf', '#c8a868', '#e8d0a0', { res: ['devotion', 'might'], sand: true }),
  scarab: creature('Tombroller Scarab', 'beetle', '#3a5a6a', '#c8a850', { res: ['artifice', 'finesse'], boulder: true, elite: true }),
  gravehound: creature('Gravehound', 'wolf', '#5a6a58', '#b8c8a8', { res: ['devotion'], regrow: true, rise: true }),
  crawler: creature('Coralbound Crawler', 'crab', '#d86a7a', '#f0a0a8', { res: ['finesse'], pieces: ['shard', 2] }),
  toad: creature('Tollbell Toad', 'toad', '#5a7a5a', '#c8b060', { res: ['might', 'arcana'], wake: true }),
  aurochs: creature('Twicedead Aurochs', 'ox', '#5a4a48', '#e8e0d0', { res: ['finesse'], rise: ['arcana'], elite: true }),
  // What the broods leave behind (not counted among the 32)
  spiderling: creature('Spiderling', 'spider', '#5a4848', '#d8d0c0', { small: true }),
  harekit: creature('Hollow Kit', 'hare', '#8a8478', '#2a2620', { res: ['devotion'], small: true }),
  crablet: creature('Wreck Crab', 'crab', '#a85a48', '#d88868', { small: true }),
  shard: creature('Coral Piece', 'crab', '#d86a7a', '#f0a0a8', { res: ['finesse'], small: true }),
};
for (const k in ENEMY) { const [hp, speed, dps, bounty, gate, r] = FOE_NUM[k]; Object.assign(ENEMY[k], { hp, speed, dps, bounty, gate, r }); }
