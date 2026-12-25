// PROTOTYPE - NOT FOR PRODUCTION
// ---- Stage 6: the other fourteen campaign maps, in the design page's 16x9 grid ------------
const gx = x => x <= 0 ? -40 : x * 70.75;
const gy = y => y <= 0 ? TOP - 30 : y >= 9 ? BOTTOM + 30 : TOP + y * 580 / 9;
const gp = s => s.split(' ').map(p => { const [x, y] = p.split(',').map(Number); return [gx(x), gy(y)]; });
const gh = list => list.map(([x, y, rx = 78, ry = 42]) => ({ x: gx(x), y: gy(y), rx, ry }));
const gb = list => list.map(([x, y]) => ({ x: gx(x), y: gy(y), r: 34 }));
const gxy = list => list.map(([x, y]) => ({ x: gx(x), y: gy(y) }));
// id, name, region, entries text, roads, high ground, extras
function campaignMap(id, name, region, waves, bosses, twist, twistText, roads, hills, x = {}) {
  MAPS.push(Object.assign({ id, name, region, waves_n: waves, bosses, twist, blurb: [roads.length + ' ways in', 'Twist: ' + twistText], roads: roads.map(gp), hills: gh(hills),
    buildings: [], blocks: [], grass: REGION_GRASS[region], campaign: true }, x, { start: { x: gx(x.startAt ? x.startAt[0] : 8), y: gy(x.startAt ? x.startAt[1] : 4.5) } }));
}
const REGION_GRASS = [null, ['#c2a860', '#8a7038'], ['#7f9a72', '#3f5c40'], ['#8d9a8a', '#56665a'], ['#c8a870', '#96744a'], ['#8a8a96', '#4c4c60'], ['#dfe4ea', '#a8b0bc']];
campaignMap('smolder', 'Smolderfield', 1, 20, [10, 20], 'fire', 'fire spreads through the crops', ['0,1 13,1 13,4 3,4 3,7.5 16,7.5'], [[8, 2.5, 90, 45], [8, 5.8]], { patches: [[2, 2], [6, 2], [11, 2.2], [12, 3], [6, 5], [11, 5.2], [5, 6.5], [10, 6.3]] });
campaignMap('elderroot', 'Elderroot Crossing', 2, 20, [], 'tunnel', 'a root tunnel opens mid-battle', ['0,1 6,1 6,4 6,7 13,7 13,3 16,3', '0,8 3,8 3,4 6,4 6,7 13,7 13,3 16,3', '10,9 10,7 13,7 13,3 16,3'], [[9.5, 4.5], [4.5, 2.5]], { blocks: gb([[8, 2.5], [1.5, 6], [14.5, 5]]), late: [2] });
campaignMap('frost', 'Frosthollow', 2, 20, [], 'snow', 'snowstorms and campfires', ['0,8 10,8 12,6 4,5 3,3 13,2 16,2'], [[15, 5]], { fires: [[7, 6.7], [8, 4], [13, 4]], startAt: [8, 3.6] });
campaignMap('solstice', 'Solstice Clearing', 2, 25, [15, 25], 'solstice', 'half summer, half winter', ['0,8 3,8 3,4.5 5,1.5 11,1.5 13,4.5 16,4.5', '0,8 3,8 3,4.5 5,7.5 11,7.5 13,4.5 16,4.5'], [[8, 4.5, 90, 45]]);
campaignMap('fogwatch', 'Fogwatch Road', 3, 25, [], 'fog', 'fog and lamps', ['0,6 6,6 8,4 12,4 16,6', '3,9 9,8 9,7 12,4 16,6'], [[8, 2]], { lamps: [[4, 4.5], [10.5, 7], [12, 2.5], [14, 7]], startAt: [8, 5.6] });
campaignMap('wreckers', "Wreckers' Cove", 3, 30, [10, 20, 30], 'light', 'the real lighthouse flashes', ['0,3 5,3 8,5 16,5', '5,9 6,7 8,5 16,5'], [[13, 2.5, 90, 45]], { blocks: gb([[3, 6], [10, 7], [9, 2]]), startAt: [10, 3.8] });
campaignMap('verdant', 'The Verdant Ruin', 4, 30, [], 'spring', 'a healing spring both sides want', ['0,4 5,4 8,6 12,6 16,4', '8,0 8,6 12,6 16,4'], [[4, 2], [13, 3]], { spring: [10, 4.5] });
campaignMap('works', 'The Buried Works', 4, 30, [], 'pillars', 'ancient light pillars (click them)', ['0,3 6,3 8,6 11,6 13,3 16,3', '9.5,6 11,6 13,3 16,3'], [[9.5, 3.5]], { pillars: [[3, 4.5], [6, 6], [13.5, 5.5]], late: [1] });
campaignMap('sunder', 'Sunderstone Flats', 4, 35, [15, 25, 35], 'crumble', 'the ground breaks away', ['0,2 6,4.5 11,4.5 16,3', '0,7 6,4.5 11,4.5 16,3', '0,2 6,4.5 8,6.5 11,4.5 16,3', '0,7 6,4.5 8,6.5 11,4.5 16,3'], [[9, 2.5], [12, 7]], { late: [2, 3], closes: [0, 1], startAt: [8, 3.4] });
campaignMap('causeway', "Pilgrim's Causeway", 5, 35, [], 'tower', 'a tower falls and changes the road', ['0,2 6,2 11,4.5 14,4.5', '0,7 6,7 11,4.5 14,4.5'], [[10, 7]], { blocks: gb([[5, 4.5]]), closes: [0] });
campaignMap('shipwreck', 'Shipwreck Row', 5, 35, [], 'coral', 'the dead rise on glowing coral', ['0,4.5 14,4.5', '5,0 5,4.5 14,4.5', '10,9 10,4.5 14,4.5'], [[8, 2.5], [7.5, 7]], { startAt: [8, 3.4] });
campaignMap('cathedral', 'The Drowned Cathedral', 5, 40, [20, 30, 40], 'bells', 'bells that silence enemies (click them)', ['0,2 5,2 8,4.5', '0,7 5,7 8,4.5', '16,4.5 8,4.5'], [[8, 1.5], [8, 7.5]], { bells: [[3, 4.5], [12, 2.5]], startAt: [8, 3] });
campaignMap('ascent', 'The Last Ascent', 6, 45, [], 'wind', 'wind gusts', ['0,8 6,6 9,3 13,2'], [[5, 4], [11, 5]], { shelters: [[3, 5.5], [8, 6], [12, 3.8]], startAt: [7, 4] });
campaignMap('hall', 'Hall of the Unmoving', 6, 50, [25, 50], 'freeze', 'frozen time circles', ['2,4.5 14,4.5'], [[8, 2], [8, 7]], { circles: [[5, 2.5], [5, 6.5], [11, 2.5], [11, 6.5]], startAt: [8, 3.2] });
Object.assign(MAPS[0], { region: 1, waves_n: 10, bosses: [10] });
Object.assign(MAPS[1], { region: 3, waves_n: 25, bosses: [] });
Object.assign(MAPS[2], { region: 1, waves_n: 15, bosses: [] });
for (const [id, ease] of [['elderroot', 0.75], ['solstice', 0.7], ['tide', 0.48], ['fogwatch', 0.45], ['wreckers', 0.42], ['sunder', 0.46], ['ascent', 0.56]]) MAPS.find(m => m.id === id).ease = ease;
