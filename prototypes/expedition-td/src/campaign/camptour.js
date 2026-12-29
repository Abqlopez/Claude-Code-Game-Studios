// PROTOTYPE - NOT FOR PRODUCTION
// ---- The campfire you can see, Idris's tour of it, and the numbers of the build you pick ---
const CAMP_SPOTS = [ // [id, name, x, y of the feet]
  ['smith', 'Magnolia, the smith', 200, 330], ['journal', 'The journal', 420, 250], ['quests', 'Quest board', 640, 215], ['map', 'The map table', 860, 250],
  ['trader', 'The trader', 1080, 330], ['cordelia', 'Cordelia', 1020, 490], ['fire', 'The fire', 640, 385], ['leaders', 'The leaders', 290, 490],
];
const traderHere = () => (camp.won + (camp.hunts || 0)) % 3 === 2; // every third win, until the next one
const spotsNow = () => CAMP_SPOTS.filter(s => s[0] !== 'trader' || traderHere());
const rawAct = () => ({ smith: () => openHero('campfire'), journal: () => { scene = 'journal'; }, quests: () => { scene = 'quests'; }, map: () => { scene = 'route'; }, trader: () => { if (traderHere()) scene = 'trader'; },
  cordelia: () => { cordeliaLine = CORDELIA_LINES[camp.won % CORDELIA_LINES.length]; scene = 'cordelia'; }, fire: () => { fitSquad(); scene = 'campsquad'; }, leaders: openCompany });
// after the tour, everything else is explained the first time it is clicked
function spotAct() {
  const acts = rawAct();
  return Object.fromEntries(Object.entries(acts).map(([id, act]) => [id, () => {
    if (!camp.learned || camp.learned[id] || (id === 'trader' && !traderHere())) return act();
    camp.learned[id] = true; saveCamp();
    tour = { seen: new Set(), then: act }; tourSay(TOUR[id], CAMP_SPOTS.find(s => s[0] === id)); scene = 'tour';
  }]));
}
function campScene() {
  const t = clock.now(), leaders = camp.joined.filter(k => !company.gone[k]);
  // journal on a stand
  box_('#5a3a20', 416, 215, 8, 35); poly([[392, 205], [420, 214], [448, 205], [448, 225], [420, 234], [392, 225]], '#e8d8b0'); line(420, 214, 420, 234, '#7a5a34', 2);
  // quest board
  box_('#5a3a20', 602, 150, 8, 65); box_('#5a3a20', 670, 150, 8, 65); box_('#7a5a34', 594, 140, 92, 50); for (let i = 0; i < 3; i++) box_('#f0ead8', 601 + i * 28, 148 + (i % 2) * 6, 20, 28);
  // map table
  box_('#5a3a20', 815, 225, 90, 12); box_('#5a3a20', 822, 237, 8, 20); box_('#5a3a20', 890, 237, 8, 20); box_('#e8d8b0', 826, 214, 68, 14); line(836, 222, 884, 218, '#a83a3a', 2);
  // Magnolia and her anvil
  robed('#8a4a2a', 175, 330); box_('#5a5a60', 215, 305, 46, 14); box_('#3a3a40', 228, 319, 20, 16); line(186, 300, 214, 288 + Math.abs(Math.sin(t * 3)) * 14, '#6a4a2a', 4);
  // the trader and the cart
  if (traderHere()) { box_('#6a4a2a', 1090, 290, 90, 34); disc('#3a2414', 1105, 328, 14); disc('#3a2414', 1165, 328, 14); box_('#a83a3a', 1096, 272, 30, 18); box_('#4f8a6a', 1134, 276, 36, 14); robed('#4a6a8a', 1050, 330); }
  // Cordelia in her blanket
  disc('rgba(0,0,0,0.25)', 1020, 492, 44, 9); poly([[976, 490], [996, 446], [1020, 436], [1046, 448], [1064, 490]], '#7a4a5a'); disc('#d9b08c', 1020, 428, 11); disc('#5a3424', 1020, 420, 13, 9);
  // the fire
  line(612, 392, 668, 372, '#5a3a20', 8); line(612, 372, 668, 392, '#5a3a20', 8); disc('#ff7a2a', 640, 368, 20 + Math.sin(t * 6) * 3, 28 + Math.sin(t * 9) * 4); disc('#ffd75a', 640, 374, 10, 16);
  drawPerson('mc', 560, 400, 1, t);
  leaders.forEach((k, i) => drawPerson(k, 250 + (i % 8) * 68, 490 + Math.floor(i / 8) * 46, 1, t));
  for (const [, name, x, y] of spotsNow()) text(name, x, y + 24, 14, '#fff4d8', 'center', true);
}
// ---- the tour ------------------------------------------------------------------------------
const TOUR_HELLO = [
  'Idris: "You\'re alive. So is the gate. I\'ve seen worse first days."',
  'You: "My arms will not stop shaking."', 'Idris: "Good. It means you were paying attention."',
  'Voss: "You held. Don\'t let it go to your head, Recruit."',
  'Idris: "Those beasts came from further out than they used to. We can\'t stay and wait for the next lot."',
  'Idris: "So this is how an expedition lives. We carry one camp, and we light it wherever we stop."',
  'Idris: "Three things tonight: your smith, your leaders and the map. The rest can wait until you poke at it."',
];
const TOUR = {
  leaders: ['Idris: "Now, you have already met Voss. He\'s a martial leader."', 'Idris: "There are five classes: Martial, Ranger, Arcane, Wildborn and Engineer. In time you can find leaders for every one."',
    'Idris: "Each leader brings two followers of their own. No leader, no followers."', 'Idris: "You can bring one leader of each class. You start with room for one, and beating great beasts makes more room."',
    'Idris: "Click them here to talk. They remember how you treat them. Trust them and let them trust each other."', 'Voss: "I trust nobody who talks this much."'],
  smith: ['Idris: "You know Magnolia Hearthwright."', 'Magnolia: "The Order burned my forge for mending explorers\' gear. So I picked up my anvil and followed you, fool."',
    'Idris: "Fight with a weapon until its bar fills, and she can make it stronger."', 'Magnolia: "Your stat points, armor and charms too. Come see me. And wipe your boots."'],
  cordelia: ['Idris: "This is Cordelia Embermantle."', 'Cordelia: "Hello, love. You look cold."', 'Idris: "She has no lesson for you and nothing to sell. She doesn\'t fight."',
    'Cordelia: "When it gets heavy, come and sit. I\'ll hold you a while. That\'s all."', 'Idris: "Do not skip her. I did, once, for about forty years."'],
  fire: ['Idris: "The fire. Here you pick who walks with you into the next battle."', 'Idris: "Choose for the road ahead, not for who you like best. You\'ll want to do the second."'],
  trader: ['Idris: "A trader. They come and go, so buy while you can. Potions, lanterns and the odd trinket, paid in Crowns."', 'Idris: "Some people need a potion before they can join you. Lanterns show what hides in the dark."'],
  journal: ['Idris: "Your book. What you learn goes in here."', 'You: "Most of the pages are torn out."', 'Idris: "Then we\'ll go and find them."'],
  quests: ['Idris: "The quest board. Your leaders have troubles of their own."', 'Idris: "Help them and they give you more than thanks."'],
  map: ['Idris: "And the map table. Main road, side stops, and hunts once you\'ve felled something large."', 'Idris: "That\'s the camp. Choose where we go next."'],
};
let tour = null; // { lines, i, seen:Set, at }
const TOUR_SPOTS = ['smith', 'leaders', 'map'];
const tourSay = (lines, at) => { tour.lines = lines; tour.i = 0; tour.at = at; };
function startTour() { fitSquad(); tour = { seen: new Set() }; tourSay(TOUR_HELLO, null); scene = 'tour'; }
function endTour(to, skipped) { tour = null; camp.flags.tour = true; if (!skipped) camp.learned = { smith: true, leaders: true, map: true }; saveCamp(); scene = to; }
const tourLeft = () => TOUR_SPOTS.filter(id => !tour.seen.has(id));
function endTip() { const act = tour.then; tour = null; scene = 'campfire'; act(); }
function tourStep() {
  const click = clicks.shift(); clicks.length = 0;
  if (click && inR(SKIP_RECT, click.x, click.y)) return tour.then ? endTip() : endTour('campfire', true);
  if (tour.lines) {
    if (!click && !pressed('Enter') && !pressed('Space')) return;
    if (++tour.i < tour.lines.length) return;
    if (tour.then) return endTip();
    tour.lines = null;
    if (tour.seen.has('map')) endTour('route');
    return;
  }
  if (!click) return;
  const s = spotsNow().find(([, , x, y]) => inR({ x: x - 70, y: y - 80, w: 140, h: 115 }, click.x, click.y));
  if (!s) return;
  if (!TOUR_SPOTS.includes(s[0])) return;
  if (s[0] === 'map' && tourLeft().length > 1) return tourSay(['Idris: "The map last. Meet your smith and your leaders first."'], null);
  tour.seen.add(s[0]); tourSay(TOUR[s[0]], s);
}
const MOUTHS = { smith: [175, 330], cordelia: [1020, 490] };
function tourDraw() {
  if (!tour) return;
  drawCampfire(); buttons = [];
  const at = tour.at, spot = at ? { x: Math.max(90, Math.min(W - 90, at[2] + (at[2] > 640 ? -110 : 110))), y: at[3] + 6 } : { x: 760, y: 420 };
  drawIdris(spot);
  if (tour.lines) {
    const l = tour.lines[tour.i], who = speaker(l);
    const head = who === 'You' ? { x: 560, y: 400, up: 66 } : who === 'Voss' ? { x: 250 + camp.joined.indexOf('vanguard') * 68, y: 490, up: 66 }
      : who === 'Magnolia' ? { x: 175, y: 330, up: 62 } : who === 'Cordelia' ? { x: 1020, y: 490, up: 76 } : { x: spot.x, y: spot.y, up: 92 };
    speechBubble(head, l);
    text('click to go on', W / 2, H - 27, 14, '#f2ead2', 'center');
  } else {
    for (const [id, , x, y] of spotsNow().filter(s => TOUR_SPOTS.includes(s[0]))) text(tour.seen.has(id) ? '✓' : '!', x, y - 92, 26, tour.seen.has(id) ? '#9ad08a' : '#ffe28a', 'center', true);
    text(`Click something to learn about it  (${tour.seen.size} / ${TOUR_SPOTS.length})`, W / 2, H - 27, 16, '#f2ead2', 'center', true);
  }
  buttons = [];
  panelBox(SKIP_RECT, true, false); text(tour.then ? 'Skip' : 'Skip tour', SKIP_RECT.x + SKIP_RECT.w / 2, SKIP_RECT.y + 19, 13, '#c9b48a', 'center');
}
scenes.tour = { update() { tourStep(); }, draw() { tourDraw(); } };
// the first time the camp is reached after the first battle
scenes.route.update = (orig => dt => { if (camp && camp.flags.prologue === 'done' && camp.done.road && !camp.flags.tour) return startTour(); orig(dt); })(scenes.route.update);
// ---- the numbers of the build, while making the hero ---------------------------------------
drawCreate = (orig => () => {
  orig();
  const worn = hero; hero = draft; const st = baseHeroSheet(); hero = worn;
  const R = { x: 400, y: 448, w: 396, h: 248 };
  panelBox(R, true, false);
  text(`${CLASSES[draft.cls].name} build`, R.x + R.w / 2, R.y + 24, 17, '#ffd75a', 'center', true);
  STATS.forEach((s, i) => { const x = R.x + 20 + (i % 2) * 190, y = R.y + 56 + Math.floor(i / 2) * 28; text(T.stat_names[s], x, y, 15, '#c9b48a', 'left'); text(String(draft.stats[s]), x + 150, y, 16, draft.stats[s] > 10 ? '#ffd75a' : '#fff4d8', 'right', true); });
  [T.sheet_dmg(st.dmg.toFixed(1), st.rate.toFixed(2)), T.sheet_range(Math.round(st.range), Math.round(st.maxhp)), T.sheet_echo(ECHOES[draft.weapon] ? ECHOES[draft.weapon].name : T.no_echo_short)]
    .forEach((s, i) => text(s, R.x + 20, R.y + 154 + i * 28, 15, '#9ee7ff', 'left'));
})(drawCreate);
