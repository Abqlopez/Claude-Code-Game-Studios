// PROTOTYPE - NOT FOR PRODUCTION
// ---- Enemies ----------------------------------------------------------------------------
// ---- Damage types (v4, Build Timeline Step 1) -----------------------------------------
// Five types from the vault's Classes note. A resisted hit does resist_mul damage, never zero.
const DTYPES = { might: { name: 'Might', c: '#ff9a5a' }, finesse: { name: 'Finesse', c: '#9ee07a' }, arcana: { name: 'Arcana', c: '#8fb4ff' },
  devotion: { name: 'Devotion', c: '#f5e27a' }, artifice: { name: 'Artifice', c: '#d8d8d8' } };
const KIND_TYPE = { archer: 'finesse', shield: 'might', hunter: 'finesse', support: 'devotion', bannerman: 'might', cook: 'finesse', wardweaver: 'arcana', medic: 'artifice', herbalist: 'devotion', merchant: null, captain: 'might', footman: 'might', ryo: 'finesse', ninja: 'finesse', monk: 'might', hask: 'finesse', houndmaster: 'might', hound: 'might', rarcher: 'finesse', cassia: 'finesse', catchpole: 'might', arbalist: 'finesse', vanguard: 'might', brynja: 'might', berserker: 'might', axethrower: 'might', knight: 'might', spearman: 'finesse' };
const WEAPON_TYPE = { crossbow: 'finesse', sword: 'might', staff: 'arcana' };
const dtypeOf = u => u.kind === 'mc' ? WEAPON_TYPE[loadout.weapon] : KIND_TYPE[u.kind];
const PROP_NAME = { finesse: 'Armored', might: 'Pliant', arcana: 'Warded', devotion: 'Hollow', artifice: 'Blastproof' };
// Placeholder enemies get placeholder resistances, just to test the rule. Real ones come in Step 3.
const RESISTS = { burrower: ['finesse'] }; // the Alpha lost its armor: a boss must have more than one answer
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
  mark: 'Marked (Hunter Tracker 2): camo is revealed and every tower shoots it first.',
  caught: 'Caught (Catchpole Collar): held in place at the end of the pole.',
  ground: 'Netted: a flyer on the ground can be hit and held by everyone.',
  bounty: 'Bounty ($): kill it with anyone for bonus gold. Cassia can only earn so much per wave.',
};
function tipOnce(k) { const s0 = state.seenTip || (state.seenTip = {}); if (!s0[k]) { s0[k] = true; say(STATUS_TIPS[k], 4.5); } }
const ANSWERS = { finesse: 'Shield, the greatsword or the staff', might: 'Archer, Hunter, crossbow or staff', arcana: 'anything but the staff' };
const ENEMY = {
  pip: { name: 'Pip', r: 8 }, walker: { name: 'Walker', r: 14 }, swarm: { name: 'Swarm', r: 7 }, burrower: { name: 'Burrower', r: 15 },
  flyer: { name: 'Glider', r: 12 }, alpha: { name: 'Alpha', r: 34 }, badger: { name: 'Delver Badger', r: 13 }, wolf: { name: 'Greymane Wolf', r: 11 },
};
