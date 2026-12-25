// PROTOTYPE - NOT FOR PRODUCTION
// ---- Maps (v2: three, each with its own entry points and one twist) ----------------------
const VILLAGE_HOUSES = [
  { x: 1215, y: 150, w: 70, d: 40, h: 46, roof: '#8a3b2c' }, { x: 1200, y: 285, w: 64, d: 36, h: 40, roof: '#6d4a2e' },
  { x: 1225, y: 520, w: 70, d: 40, h: 46, roof: '#8a3b2c' }, { x: 1195, y: 620, w: 60, d: 34, h: 38, roof: '#6d4a2e' },
];
const MAPS = [
  {
    id: 'village', name: 'Village Gate', twist: 'villagers',
    blurb: ['1 entry point', 'Twist: villagers flee to the gate', 'A calm, readable valley'],
    roads: [[[-40, 250], [150, 250], [255, 320], [262, 470], [410, 540], [600, 522], [700, 430], [700, 300], [820, 228], [960, 262], [1025, 380], [1132, 400]]],
    river: [[565, TOP], [548, 200], [522, 360], [516, 500], [505, 560], [495, BOTTOM]],
    bridges: [[516, 532, 74, 40], [505, 549, 64, 12]],
    cliff: [[290, TOP], [500, TOP], [478, 118], [420, 186], [330, 172], [286, 104]],
    hills: [{ x: 880, y: 118, rx: 112, ry: 50 }, { x: 115, y: 432, rx: 88, ry: 46 }],
    mud: { x: 700, y: 365, rx: 52, ry: 78 },
    buildings: [...VILLAGE_HOUSES, { x: 990, y: 128, w: 56, d: 32, h: 36, roof: '#7b4a33' }, { x: 66, y: 600, w: 66, d: 36, h: 40, roof: '#9a6a2c' }],
    vpath: [[100, 612], [260, 604], [410, 566], [505, 548], [600, 545], [800, 600], [1000, 585], [1132, 430]],
    start: { x: 780, y: 330 }, grass: ['#8fb06a', '#5f8a3f'],
  },
  {
    id: 'tide', name: 'Tidewater Crossing', twist: 'tide',
    blurb: ['2 entry points', 'Twist: the tide floods the low flats', 'Cheap spots that go under water'],
    roads: [
      [[-40, 140], [200, 150], [380, 220], [560, 300], [700, 360], [860, 330], [1000, 400], [1132, 390]],
      [[-40, 560], [180, 532], [360, 526], [520, 470], [640, 400], [700, 360], [860, 330], [1000, 400], [1132, 390]],
    ],
    hills: [{ x: 760, y: 175, rx: 100, ry: 45 }, { x: 205, y: 335, rx: 80, ry: 40 }],
    tide: { x: 380, y: 520, rx: 290, ry: 96 }, sea: 600,
    buildings: [...VILLAGE_HOUSES, { x: 470, y: 110, w: 58, d: 32, h: 36, roof: '#4a5a7a' }, { x: 960, y: 560, w: 60, d: 34, h: 38, roof: '#7b4a33' }],
    start: { x: 780, y: 262 }, grass: ['#93b276', '#5d8546'],
  },
  {
    id: 'market', name: 'Market Crossroads', twist: 'merchants',
    blurb: ['3 entry points', 'Twist: stalls that survive pay extra', 'Fractured land, threats from all sides'],
    roads: [
      [[-40, 360], [200, 360], [380, 330], [560, 360], [700, 360], [880, 380], [1000, 350], [1132, 360]],
      [[420, 20], [430, 140], [520, 250], [600, 330], [700, 360], [880, 380], [1000, 350], [1132, 360]],
      [[600, 700], [590, 600], [520, 520], [560, 420], [700, 360], [880, 380], [1000, 350], [1132, 360]],
    ],
    hills: [{ x: 240, y: 170, rx: 95, ry: 45 }, { x: 900, y: 545, rx: 90, ry: 42 }],
    mud: { x: 205, y: 360, rx: 50, ry: 40 },
    cliff: [[700, 470], [780, 455], [820, 520], [790, 600], [710, 590], [680, 530]],
    stalls: [{ x: 300, y: 300 }, { x: 610, y: 245 }, { x: 880, y: 440 }],
    buildings: [...VILLAGE_HOUSES, { x: 150, y: 540, w: 60, d: 34, h: 38, roof: '#8a3b2c' }, { x: 430, y: 575, w: 60, d: 34, h: 38, roof: '#6d4a2e' }, { x: 820, y: 150, w: 60, d: 34, h: 38, roof: '#9a6a2c' }],
    start: { x: 800, y: 255 }, grass: ['#a3a86a', '#6d7f42'],
  },
];
