// PROTOTYPE - NOT FOR PRODUCTION
// ---- People -----------------------------------------------------------------------------
const KINDS = {
  mc: { name: 'Hero', short: 'Hero', role: 'Main tower' },
  archer: { name: 'Archer', short: 'Archer', role: 'Damage', paths: ['Rapid', 'Precision'],
    tiers: [['Faster shots', 'Double arrow + Bleed', 'Triple arrow', 'Arrow storm'], ['More range', 'Piercing + Puncture', 'Critical hits', 'Sniper shot']] },
  shield: { name: 'Shield Fighter', short: 'Shield', role: 'Control', paths: ['Wall', 'Bash'],
    tiers: [['Blocks more', 'More HP', 'Taunt', 'Unbreakable'], ['Staggers', 'Knockback', 'Ground slam', 'Shockwave']] },
  support: { name: 'Support', short: 'Support', role: 'Support', paths: ['Healing', 'Inspire'],
    tiers: [['Faster heals', 'Area heal', 'Faster revives', 'Mass heal'], ['Attack speed aura', 'More range', 'Gold bonus', 'Rally']] },
  hunter: { name: 'Hunter', short: 'Hunter', role: 'Specialist', paths: ['Skyshot', 'Tracker'],
    tiers: [['Bigger air hits', 'Faster shots', 'Nets slow flyers', 'Flock breaker'], ['Snare traps', 'Marks prey (sees camo)', 'More range', 'Pin the leader']] },
  merchant: { name: 'Merchant', short: 'Merchant', role: 'Economy', paths: ['Trade', 'Salvage'],
    tiers: [['Better deals', 'Interest', 'Best deals', 'Caravan'], ['Kill salvage', 'Wider reach', 'Rich salvage', 'Lucky find']] },
};
// v6 test dummies: one leader and one follower of the Martial class
KINDS.captain = { name: 'Captain (test leader)', short: 'Captain', role: 'Leader', cls: 'martial', leader: true, paths: ['Command', 'Blade', 'Bulwark'],
  tiers: [['Wider aura', 'Drill', 'Battle orders', 'Hold the line', 'Rally'], ['Sharper', 'Bleeding cuts', 'Faster', 'Heavy blows', 'Execute'],
    ['Tougher', 'Hold more', 'Taunt', 'Stagger guard', 'Unbreakable']] };
KINDS.footman = { name: 'Footman (test follower)', short: 'Footman', role: 'Follower', cls: 'martial', follower: true, paths: ['Drill', 'Spear'],
  tiers: [['Faster swings', 'Tougher', 'Shield wall', 'Veteran'], ['Longer reach', 'Puncture', 'Spear wall', 'Heavy spear']] };
KINDS.captain.followers = ['footman'];
KINDS.ryo = { name: 'Ryo Sakai', short: 'Ryo', role: 'Leader', cls: 'martial', leader: true, followers: ['ninja', 'monk'], paths: ['Iaijutsu', 'Kenjutsu', 'Spiritual'],
  tiers: [['Sharpened Edge', 'Focused Blade', "Samurai's Force", "Executioner's Blade", "Death's Judgments"],
    ['Swift Blade', 'Flowing Blade', "Samurai's Fangs", 'Twin Execution', 'A Thousand Cuts'],
    ['Spiritual Eyes', 'Reinforcement', 'Spirit Blade', 'Spirit Control', 'Manifestation']] };
KINDS.ninja = { name: 'Ninja', short: 'Ninja', role: 'Follower', cls: 'martial', follower: true, paths: ['Shadow', 'Star Storm'],
  tiers: [['Sharp Stars', 'Sneak Attack', 'Smoke Bomb', 'Shadow Strike'], ['Quick Hands', 'Double Throw', 'Seeking Stars', 'Storm of Steel']] };
KINDS.monk = { name: 'Monk', short: 'Monk', role: 'Follower', cls: 'martial', follower: true, paths: ['Iron Body', 'Inner Spirit'],
  tiers: [['Hardened', 'Staff Sweep', 'Stillness', 'Unmoving Mountain'], ['Focus', 'Spirit Palm', 'Meditation', 'Hundred Palms']] };
KINDS.hask = { name: 'Hask', short: 'Hask', role: 'Leader', cls: 'ranger', leader: true, followers: ['houndmaster', 'rarcher'], paths: ['Deadeye', 'Trapper', "Hunter's Mark"],
  tiers: [['Long Draw', 'Keen Eye', 'Heartseeker', 'Called Shot', 'Apex Hunter'], ['Snare', 'Spiked Pit', 'Easy Prey', 'Pitfall', 'Master Trapper'],
    ["Tracker's Eye", 'Mark', "Hunt's Trail", 'Read the Wild', 'The Hunt']] };
KINDS.houndmaster = { name: 'Houndmaster', short: 'Houndmaster', role: 'Follower', cls: 'ranger', follower: true, paths: ['Pack', 'Bloodhound'],
  tiers: [['Big Hound', 'Second Hound', 'Drag Down', 'Pack of Three'], ['Keen Nose', 'Long Leash', 'On the Scent', 'Bloodhound']] };
KINDS.hound = { name: 'Hound', short: 'Hound', role: 'Hound' }; // not bought: the Houndmaster's dogs
KINDS.rarcher = { name: 'Archer (Ranger)', short: 'Archer', role: 'Follower', cls: 'ranger', follower: true, paths: ['Volley', 'Skyward'],
  tiers: [['Full Quiver', 'Two Arrows', 'Volley', 'Darken the Sky'], ['Longbow', 'Upshot', 'Whistling Arrows', 'Falconer']] };
KINDS.cassia = { name: 'Cassia Vane', short: 'Cassia', role: 'Leader', cls: 'ranger', leader: true, followers: ['catchpole', 'arbalist'], paths: ['Repeater', 'Trick Bolts', 'Bounty'],
  tiers: [['Quick Hands', 'Ext. Magazine', 'Suppressing Fire', 'Fan the Line', 'Bolt Storm'], ['Flare Bolt', 'Net Bolt', 'Blast Bolt', 'Bolt Belt', 'Full Arsenal'],
    ['Pocket Change', 'Wanted', 'Dead or Alive', 'Price on Heads', 'Most Wanted']] };
KINDS.catchpole = { name: 'Catchpole', short: 'Catchpole', role: 'Follower', cls: 'ranger', follower: true, paths: ['Catch', 'Brawl'],
  tiers: [['Longer Pole', 'Collar', "Bring 'Em In", 'Big Game'], ['Thick Coat', 'Pole Sweep', 'Low Blow', 'Toss']] };
KINDS.arbalist = { name: 'Arbalist', short: 'Arbalist', role: 'Follower', cls: 'ranger', follower: true, paths: ['Siege Bolts', 'Pavise'],
  tiers: [['Heavy Bolts', 'Armor Piercer', 'Pinning Bolt', 'Siege Bolt'], ['Windlass', 'Pavise', 'Long Sight', 'Overwatch']] };
KINDS.vanguard = { name: 'The Vanguard', short: 'Vanguard', role: 'Leader', cls: 'martial', leader: true, followers: ['knight', 'spearman'], paths: ['Defender', 'Bruiser', 'Commander'],
  tiers: [['Firm Stance', "Guardian's Pres.", 'Unbreakable', "Guardian's Call", 'Living Fortress'], ['Aggressive', 'Shield Adapt.', 'Shield Deploy', 'Relentless', 'Unrelenting Fury'],
    ['Battle Exp.', 'Tactical', "Veteran's Orders", 'Command Order', 'High Commander']] };
KINDS.knight = { name: 'Knight', short: 'Knight', role: 'Follower', cls: 'martial', follower: true, paths: ['Bulwark', 'Blade'],
  tiers: [['Heavy Shield', 'Hold Fast', 'Shield Wall', 'Iron Bastion'], ['Sharpened Sword', 'Cleave', 'Shield Bash', 'Champion']] };
KINDS.spearman = { name: 'Spearman', short: 'Spearman', role: 'Follower', cls: 'martial', follower: true, paths: ['Pike', 'Formation'],
  tiers: [['Longer Spear', 'Long Thrust', 'Brace', 'Pike Wall'], ['Drilled', 'Shoulder to Shoulder', 'Set Spears', 'Phalanx']] };
KINDS.brynja = { name: 'Brynja', short: 'Brynja', role: 'Leader', cls: 'martial', leader: true, followers: ['berserker', 'axethrower'], paths: ['Fury', 'Blood Lust', "Varkhan's Wrath"],
  tiers: [["Rhythm", 'Momentum', 'Grasp', 'Wrath', 'Unleashed'], ['Quickstep', 'Bloodletting', 'Blood Lust', 'Blood Frenzy', 'Bloodstorm'],
    ['Varkhan Str.', 'Varkhan Force', "Titan's Might", 'Earthshatter', 'Cataclysm']] };
KINDS.berserker = { name: 'Berserker', short: 'Berserker', role: 'Follower', cls: 'martial', follower: true, paths: ['Rage', 'Twin Axes'],
  tiers: [['Bloodied', 'Quick Temper', "Can't Stop", 'Red Mist'], ['Dual Wield', 'Rending', 'Reckless', 'Bloodbath']] };
KINDS.axethrower = { name: 'Axe Thrower', short: 'Axe Thrower', role: 'Follower', cls: 'martial', follower: true, paths: ['Heavy Axes', 'Skyfall'],
  tiers: [['Heavier Axes', 'Armor Split', 'Ricochet', 'Great Axe'], ['Strong Arm', 'Quick Throw', 'Wing Clipper', 'Axe Rain']] };
const SUPPORTS = [ // one per class; path A heals, path B buffs (Followers page)
  ['bannerman', 'Bannerman', 'Bannerman', 'martial', ['Rally', 'Colors'], [['Rally', 'Victory Cry', 'Back on Your Feet', 'Last Stand'], ['Hold Steady', 'Close Ranks', 'Never Falter', 'War Banner']]],
  ['cook', 'Camp Cook', 'Cook', 'ranger', ['Hearty', 'Spice'], [['Hot Meal', 'Rations', 'Second Helping', 'Feast'], ['Carrot Stew', 'Strong Coffee', 'Hot Peppers', 'Secret Recipe']]],
  ['wardweaver', 'Wardweaver', 'Wardweaver', 'arcane', ['Ward', 'Quicken'], [['Ward', 'Quick Stitch', 'Shatter', 'Great Ward'], ['Quicken', 'Clear Mind', 'Echo', 'Borrowed Time']]],
  ['medic', 'Field Medic', 'Medic', 'engineer', ['Station', 'Overclock'], [['Healing Station', 'Clean Bandages', 'Second Station', 'Field Hospital'], ['Tune-Up', 'Coolant', 'Double Shift', 'Full Power']]],
  ['herbalist', 'Herbalist', 'Herbalist', 'wildborn', ['Regrowth', 'Tonic'], [['Salve', 'Fresh Sprouts', 'Deep Medicine', 'Cure-All'], ['Tonic', 'Thick Skin', 'Wild Brew', "Mother's Blessing"]]],
];
for (const [k, name, short, cls, paths, tiers] of SUPPORTS) KINDS[k] = { name, short, role: 'Class support', cls, follower: true, support: true, paths, tiers };
const VG_CREW = new Set(['knight', 'spearman']);
const MELEE = new Set(['brynja', 'berserker', 'vanguard', 'knight', 'spearman', 'shield', 'captain', 'footman', 'ryo', 'monk', 'hound', 'catchpole']);
const isLeader = k => !!(KINDS[k] && KINDS[k].leader), isFollower = k => !!(KINDS[k] && KINDS[k].follower);
const auraRange = l => l.kind === 'vanguard' ? tune.presence * (l.a >= 5 ? 1.5 : 1) * (l.c >= 5 ? 1.5 : 1) : l.kind === 'hask' ? stats(l).range : tune.aura_range * (l.kind === 'captain' && l.a >= 1 ? 1.3 : 1); // Hask: followers in his range
function leaderFor(u) { // the leader whose aura reaches this follower, if any
  if (!isFollower(u.kind) || u.x === undefined || !state) return null;
  const cls = KINDS[u.kind].cls;
  return state.units.find(l => isLeader(l.kind) && ((KINDS[l.kind].followers || []).includes(u.kind) || (KINDS[u.kind].support && KINDS[l.kind].cls === cls)) && l.down <= 0 && rdist(l, u) <= auraRange(l)) || null;
}
function canUpLeader(u, p) { // 3 paths x 5 tiers: tiers 1-2 in two paths, tiers 3-5 in one only
  const t = [u.a, u.b, u.c || 0], next = t[p] + 1;
  if (next > 5) return false;
  if (t.filter((v, i) => i !== p && v > 0).length >= 2) return false; // two paths at most (e.g. 2-0-4)
  if (next >= 3 && t.some((v, i) => i !== p && v >= 3)) return false;
  return true;
}
const tierOf = (u, p) => p === 0 ? u.a : p === 1 ? u.b : (u.c || 0);
const upPrice = (u, t) => isLeader(u.kind) ? tune['lead_t' + (t + 1)] : isFollower(u.kind) ? Math.round(upCost(t) * tune.follower_up_mul) : upCost(t);
const WEAPONS = { crossbow: { name: 'Crossbow', skill: 'Bolt', air: true }, sword: { name: 'Greatsword', skill: 'Guard', air: false }, staff: { name: 'Staff', skill: 'Frost', air: true } };
const ARMORS = { leather: 'Leather', plate: 'Plate' };
const loadout = { weapon: 'crossbow', armor: 'leather' }; // kept between battles
const BONDS = [
  { a: 'archer', b: 'shield', name: 'Cover fire', what: 'archer +damage' },
  { a: 'shield', b: 'support', name: 'Old friends', what: 'shield takes less damage' },
  { a: 'mc', b: 'shield', name: 'Sworn shields', what: 'hero +damage' },
  { a: 'archer', b: 'hunter', name: 'Hunting partners', what: 'both shoot faster' },
  { a: 'merchant', b: 'support', name: 'Family', what: 'merchant +income' },
];
