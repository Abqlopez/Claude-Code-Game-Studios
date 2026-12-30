// PROTOTYPE - NOT FOR PRODUCTION
// ---- Stage 8: the Order and the Crownless, journal pages, boss loot and the ending ---------
const FACTION_LINES = {
  road: ['A notice nailed to the gate: "Exploring broke the world. Stay home. The Order of Stillness."'],
  halfspan: ['Prior Anselm, very gently: "I burn maps so that no one else dies looking. Give me yours?"'],
  greyback: ['Riders in grey stop at the edge of the burned field. The woman in front knows Voss by sight.', 'They are the Crownless: an army that lost its king and never went home. Voss used to command it.',
    'Marshal Isolde of the Crownless: "Voss. You left a crown on the floor. I picked it up."', 'Voss: "Then carry it. I am done spending people, Isolde."', 'Marshal Isolde of the Crownless: "Your men still ask for you. Think about that."'],
  wolf: ['Soldiers of the Crownless help you bar the gate. They ask a lot about the mountain.'],
  hanamori: ['Grey robes and Crownless soldiers share one fire. They are working together.'],
  warden: ['Anselm reads the stone twice. "Nature did this? No. You did this. All of you who would not stay."'],
  streets: ['Isolde wants the Summit. Anselm wants it left alone. Their people draw on each other in the street.'],
  climb: ['Anselm stands in the road, alone and tired. "Please. It was safe when nothing moved."'],
};
const REGION_PAGES = { greyback: 'Journal: "A fine day. The river bends where no map says it should."', wolf: 'Journal: "I love this world. It is perfect. I would not change a stone."', lighthouse: 'Journal: "They say there are gods. I would like to meet them."',
  warden: 'Journal: "So many names before mine. I add my own: A.W."', choir: 'Journal: "I found a beautiful thing and took it. Why is the sky falling?"', climb: 'Journal: "It is my doing. But the old ones were right: nothing ever changed. I will not put it back."',
  unchanging: 'The last page: "To whoever comes next: it is all new now. Go and see. - Ambrose Wayfell"' };
for (const s of STOPS) { if (FACTION_LINES[s.id]) s.lines = s.lines.concat(FACTION_LINES[s.id]); if (REGION_PAGES[s.id]) s.page = REGION_PAGES[s.id]; }
let loot = [], endingId = null;
const LOOT_KEYS = () => [...Object.entries(HWEAPONS), ...Object.entries(HARMOR)].filter(([k, v]) => v.tier === 2 && !hero.owned[k]).map(([k]) => k);
function takeLoot(k) { hero.owned[k] = true; saveHero(); loot = []; scene = 'route'; }
function drawLoot() {
  buttons = []; clear('#241d14');
  text(T.loot_title, W / 2, 200, 28, '#ffe2a0', 'center', true);
  loot.forEach((k, i) => btn(W / 2 - 420 + i * 440, 300, 400, 80, (HWEAPONS[k] || HARMOR[k]).name, () => takeLoot(k), { size: 18, hot: true }));
}
const ENDINGS = { gods: ['You set the heart back in its place.', 'The wind stops, gently. The mountains will be the same tomorrow, and the day after.', 'Everyone you love is safe. No one will ever find anything new.', 'THE END: Original Gods'] };
let endingOpen = id => id === 'gods';
function playEnding(id) { camp.ending = id; saveCamp(); story(ENDINGS[id], () => { scene = 'route'; campNote = [T.ended]; }); }
function summit() { story(['The Unchanging comes apart like old paper.', 'A body sits by the altar, long dead. In its hands: the heart, and one page.', REGION_PAGES.unchanging], () => { scene = 'ending'; }); }
const ENDING_LIST = ['gods', 'ancient', 'change', 'nature', 'shatter'];
function drawEnding() {
  buttons = []; clear('#17120c');
  text(T.ending_q, W / 2, 130, 26, '#ffe2a0', 'center', true);
  ENDING_LIST.forEach((id, i) => btn(W / 2 - 260, 180 + i * 76, 520, 62, T.ending_name[id], () => playEnding(id), { off: !endingOpen(id), hot: endingOpen(id), size: 18, sub: endingOpen(id) ? null : T.ending_locked }));
}
// a boss beaten for the first time: the last page, then a choice of one of two weapons or armors
campaignEnd = (orig => won => {
  const s = stopById(state.stop), first = s && won && !camp.done[s.id];
  orig(won);
  if (!first) return;
  if (s.page) camp.journal.push(s.page);
  if (s.boss && s.id !== 'unchanging') { const pool = LOOT_KEYS(); loot = pool.slice((s.region - 1) % Math.max(1, pool.length)).concat(pool).slice(0, 2); if (loot.length) camp.loot = loot.slice(); }
  saveCamp();
})(campaignEnd);
function afterBattle() { // where a won campaign battle leads
  if (state.stop === 'unchanging' && !camp.ending) return summit();
  if (camp.loot && camp.loot.length) { loot = camp.loot; delete camp.loot; saveCamp(); scene = 'loot'; return; }
  scene = 'route';
}
