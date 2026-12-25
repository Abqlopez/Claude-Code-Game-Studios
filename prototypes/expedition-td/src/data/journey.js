// PROTOTYPE - NOT FOR PRODUCTION
// ---- Journey (v3): a run of battles across a node map -----------------------------------
// Everyone you can meet. The journey starts with the two story recruits; the rest join when
// you save their settlement.
const PEOPLE = {
  mara: { name: 'Mara', kind: 'archer' }, bram: { name: 'Bram', kind: 'shield' },
  elin: { name: 'Elin', kind: 'support' }, odo: { name: 'Odo', kind: 'merchant' },
  kestrel: { name: 'Kestrel', kind: 'hunter' }, hob: { name: 'Hob', kind: 'shield' }, wren: { name: 'Wren', kind: 'archer' },
};
const NODES = [
  { id: 'start', col: 0, y: 330, type: 'start', name: 'The road out', next: ['millbrook'] },
  { id: 'millbrook', col: 1, y: 330, type: 'battle', name: 'Millbrook', map: 0, perk: { recruit: 'elin' }, next: ['saltmarsh', 'copperhill'] },
  { id: 'saltmarsh', col: 2, y: 200, type: 'battle', name: 'Saltmarsh', map: 1, perk: { shop: ['sword', 'plate'] }, next: ['riverbend'] },
  { id: 'copperhill', col: 2, y: 460, type: 'battle', name: 'Copperhill', map: 2, perk: { recruit: 'odo' }, next: ['riverbend'] },
  { id: 'riverbend', col: 3, y: 330, type: 'camp', name: 'Riverbend camp', next: ['fen', 'gullwatch'] },
  { id: 'fen', col: 4, y: 200, type: 'battle', name: 'Fen Crossing', map: 0, perk: { recruit: 'kestrel' }, next: ['stonebridge', 'lantern'] },
  { id: 'gullwatch', col: 4, y: 460, type: 'battle', name: 'Gullwatch', map: 1, perk: { recruit: 'hob', shop: ['staff'] }, next: ['lantern'] },
  { id: 'stonebridge', col: 5, y: 200, type: 'battle', name: 'Stonebridge', map: 2, perk: { recruit: 'wren' }, next: ['greywall'] },
  { id: 'lantern', col: 5, y: 460, type: 'battle', name: 'Lantern Market', map: 2, perk: { rest: true, shop: ['sword', 'staff', 'plate'] }, next: ['greywall'] },
  { id: 'greywall', col: 6, y: 330, type: 'battle', name: 'Greywall', map: 0, final: true, next: [] },
];
const NODE = id => NODES.find(n => n.id === id);
const nodeXY = n => ({ x: 110 + n.col * 176, y: n.y });
const PERKS = [
  { id: 'sharp', name: 'Sharp', what: '+10% damage', max: 3 },
  { id: 'hardy', name: 'Hardy', what: '+15% HP', max: 3 },
  { id: 'quick', name: 'Quick', what: '-15% Q and W cooldowns', max: 2 },
  { id: 'veteran', name: 'Veteran', what: '+2 battle levels at the start', max: 2 },
];
const SHOP_ITEMS = {
  sword: { name: 'Greatsword', cost: () => tune.gear_weapon_cost }, staff: { name: 'Staff', cost: () => tune.gear_weapon_cost },
  plate: { name: 'Plate armor', cost: () => tune.gear_plate_cost }, medic: { name: 'Medic: heal one injury', cost: () => tune.medic_cost },
};
