// PROTOTYPE - NOT FOR PRODUCTION
// ---- The prologue: make your hero, wake up, walk the village, find the book, meet Idris --------
const BOOK = 'The Unfinished Adventure';
const OPENING = [
  'No one alive remembers the world before it broke.',
  'They remember that the sea moved. That mountains split, and seasons came out of order.',
  'They say the gods got tired of us and left.',
  'So people stayed close to home. They built fences. They stopped asking what was past the hills.',
  'Some still buy maps, the way you might buy a picture of a place you will never see.',
  'In Emberwheat Vale, someone copies those maps for a living.',
  'That someone has never been farther than the mill.',
];
const who = (name, ...said) => said.map(s => `${name}: "${s}"`);
const you = (...said) => who('You', ...said);
const pick = (...choices) => ({ choices }); // [what you say, ...what comes back]
let pro = null; // { area, x, y, face, goal, seen:Set, dlg, fade, t }

const AREAS = {
  room: {
    name: 'Your room', start: [250, 410], bounds: [150, 250, 1130, 570],
    goal: s => !s.has('desk') || !s.has('window') ? 'Look around your room. (desk, window)' : 'Head downstairs.',
    wake: ['...', 'Light through the shutters. The smell of bread from next door.', 'You fell asleep at your desk again, then made it halfway to bed.', ...you('Ow. My neck.'), ...who('Tamsin', 'Are you awake up there? The sun has been up for hours!'), ...you('Coming!')],
    things: [
      { id: 'desk', name: 'Your desk', x: 850, y: 300, lines: () => ['Fourteen copies of the same map of the Vale. Three roads, one river, a mill.', 'You could draw it with your eyes shut. You have, once, for a bet.', ...you('Every traveler wants the same map. Nobody asks what is past the edge of it.'), 'At the edge of every copy there is the same blank space. You never drew anything in it. There was nothing to copy.'] },
      { id: 'window', name: 'The window', x: 520, y: 252, lines: () => ['The whole village fits in the frame. The well, the fences, the gate.', 'Past the gate the road climbs a hill and disappears.', ...you('I wonder if it just... keeps going.'), 'Down in the street, people are gathered around a cart you do not recognize.'] },
      { id: 'bed', name: 'Your bed', x: 230, y: 330, lines: () => ['Still warm. Tempting.', ...you('No. If I lie down I will not get up until noon.')] },
      { id: 'sketch', name: 'An old drawing', x: 660, y: 252, lines: () => ['A drawing you made as a child: the hills, and past them a tower, a whale, and a mountain with a face.', 'Your teacher wrote underneath: "Very nice. But maps are for real places."'] },
      { id: 'stairs', name: 'Stairs down', x: 1100, y: 480, need: ['desk', 'window'], no: you('Let me wake up properly first. Desk, window, then people.'), lines: () => [], then: () => enterArea('village') },
    ],
  },
  village: {
    name: 'Emberwheat Vale', start: [170, 450], bounds: [60, 300, 1220, 570],
    goal: s => !s.has('tamsin') ? 'Talk to Elder Tamsin.' : !s.has('cart') ? "Sketch the traveler's things at the cart." : !s.has('choice') ? 'Tell Tamsin what you found.' : !s.has('magnolia') ? 'See Magnolia at the forge.' : 'Leave by the road, to the east.',
    things: [
      { id: 'tamsin', name: 'Elder Tamsin', x: 470, y: 380, robe: '#6a5a8a', lines: s => s.has('choice') ? who('Tamsin', 'Go see Magnolia before you do anything brave. Or stupid.') : s.has('cart') ? [
          ...you('Tamsin. There was a book in the pack. It has a map in it.'), ...who('Tamsin', 'Travelers carry maps. You of all people know that.'), ...you('Not this one. It shows the hills past the gate. Then a sea. Then things I have no name for.'),
          'Tamsin is quiet for a long time.', ...who('Tamsin', 'My grandmother had a saying. The ones who go looking do not come back.', 'That man went looking. And here he is, in a cart.'),
          pick(['I know. I still want to see it.', ...who('Tamsin', 'Yes. You have had that face since you were six.')], ['He made it here with the book. Someone should finish it.', ...who('Tamsin', 'Finish it. Listen to you. One page read and you are already an explorer.')], ['I will be home by supper.', ...who('Tamsin', 'You will not. Take bread anyway.')]),
          ...who('Tamsin', 'I cannot stop you. I am too old to tie you to a chair.', 'But you will not walk out of my village empty handed. Magnolia has something of yours at the forge.'),
        ] : s.has('tamsin') ? who('Tamsin', 'The cart is by the well. Draw what he had, so whoever comes asking can know it was him.') : [
          ...who('Tamsin', 'There you are. Sit. No, do not sit, there is no time. Eat this.'), ...you('What is going on? Whose cart is that?'), ...who('Tamsin', 'A traveler came in after dark. Alone, on foot the last mile, pulling that thing behind him.', 'He asked for water. He drank it. He sat down by the well and he did not get up.'),
          ...you('Who was he?'), ...who('Tamsin', 'No name. No letters. Nobody from here to the river knows him.', 'You have the steadiest hand in the Vale. Draw his things. If family ever comes, they should know it was him.'),
          pick(['Of course. He deserves that much.', ...who('Tamsin', 'Good. You have a soft heart. Try not to let it get you killed.')], ['Did he say anything?', ...who('Tamsin', 'One thing. "It keeps going." Then he smiled, the daft man.')], ['Do I get paid for this one?', ...who('Tamsin', 'You get breakfast. You are holding it.')]),
        ], need: [], after: s => { if (s.has('cart')) s.add('choice'); } },
      { id: 'cart', name: "The traveler's cart", x: 720, y: 500, need: ['tamsin'], no: ['A stranger\'s cart. You should ask before you touch it.'], lines: () => [
          'Boots worn through. A cup. A coil of rope. A coat patched with cloth from somewhere very far away.', 'You draw each one carefully.', 'At the bottom of the pack, wrapped in oilcloth, is a book.',
          'The cover is soft from handling. Pressed into it, in faded letters: ' + BOOK + '.', 'No author. No name anywhere.', 'You open it.',
          'The first page reads: "Day one. The hills go on further than anyone said. I can\'t wait."', 'The second: "Day four. Found a river that runs warm. Nobody will believe me. I hardly believe me."', 'Page after page of someone delighted by everything. Then torn edges. Most of the book is missing.',
          'Folded inside the back cover is a map.', ...you('That is the Vale. There is the mill. There is the blank...'), 'There is no blank. The road goes on. A forest of white. A coast. Sand with writing under it. A city. A mountain.', ...you('This cannot be real.', '...What if it is real?'),
        ] },
      { id: 'voss', name: 'The man at the fence', x: 960, y: 350, look: 'vanguard', lines: s => s.has('choice') ? [...who('Voss', 'Word travels. You are walking out that gate.'), ...you('Are you going to tell me not to?'), ...who('Voss', 'No. I am mending a fence. That is all I do now.', 'Keep your back to something solid. And if your legs say run, run.')] : [
          'A heavy man with a scar over one eye, hammering a post that already looks sound.', ...you('Morning, Voss. Did you see the traveler?'), ...who('Voss', 'Saw him.'), ...you('Where do you think he came from?'), ...who('Voss', 'Farther than you want to go.'), 'He hits the post again. It does not need it.'] },
      { id: 'magnolia', name: 'Magnolia, at the forge', x: 300, y: 540, robe: '#8a4a2a', need: ['choice'], no: who('Magnolia', 'Busy. Come back when you have a reason.'), lines: () => [
          ...who('Magnolia', 'Tamsin told me. Before you say it: yes, you are a fool.'), 'She pulls something long out from under an oiled cloth.', ...who('Magnolia', `A ${HWEAPONS[hero.weapon].name}. I made it two winters back.`), ...you('For who?'), ...who('Magnolia', 'For you, stupid. I watched you stare at that gate every day.', 'I hoped I would be wrong and could sell it to someone sensible.'),
          pick(['Thank you. Truly.', ...who('Magnolia', 'Thank me by bringing it back. With you holding it.')], ['I do not know how to use it.', ...who('Magnolia', 'Pointed end away from you. The rest you will learn or you will not.')], ['Is there a discount for heroes?', ...who('Magnolia', 'Show me a hero and I will think about it.')]),
          'It is heavier than a pen. It feels like it was waiting.'] },
      { id: 'gate', name: 'The road east', x: 1195, y: 450, need: ['magnolia'], no: you('Not yet. I am not ready, and I know it.'), lines: () => ['You stop at the gate. You have stopped here a hundred times.', 'This time you keep walking.'], then: () => enterArea('road') },
    ],
  },
  road: {
    name: 'The road past the mill', start: [90, 450], bounds: [60, 360, 1220, 560], goal: () => 'Follow the road.',
    things: [],
  },
};
// the meeting: it starts by itself partway down the road
const AMBUSH = () => [
  'You pass the mill. You have never been past the mill.', 'The birds stop.', 'Something rustles. Then everything rustles.', 'Brushhares, a dozen of them, big as dogs, and they are not running away.',
  ...you('Nice rabbits. Good rabbits.'), 'They close in. You swing. You miss. You swing again and fall over your own feet.',
  { saved: true },
  'A ring of pale light opens around you. The hares scatter like thrown pebbles.',
  ...who('Idris', 'Oh, that was painful to watch. Are you bleeding? You are bleeding. Hold still.'), 'The cut on your arm closes as you stare at it.', ...you('You are... floating.'), ...who('Idris', 'My knees are very old. Would you walk, if you had the choice?'),
  ...who('Idris', 'Idris Vell. Healer. Once, people called me other things, much louder.'), ...you('You are a sorcerer. A real one.'), ...who('Idris', 'I was the sorcerer. Now every big spell takes a year off me, and I have been generous with my years.'),
  pick(['Thank you for saving me.', ...who('Idris', 'Manners. That is rarer than magic out here.')], ['I had it under control.', ...who('Idris', 'You had it under your left foot.')], ['Why were you watching me?', ...who('Idris', 'An old man by a road sees everyone who leaves. There are not many. I like to see how far they get.')]),
  ...who('Idris', 'What is that under your arm?'), 'You show him. His smile goes away. He does not touch the book.', ...who('Idris', 'Where did you get this?'), ...you('A traveler. He is dead.'), ...who('Idris', 'Yes. They usually are.'), ...you('You know it?'),
  ...who('Idris', 'I know the map is true. I have stood in two of those places.', 'I also know there are people who would burn that book, and you with it, to keep everyone at home.'),
  pick(['Then help me.', ...who('Idris', 'Straight to it. All right.')], ['Is this where you tell me to go home?', ...who('Idris', 'Would you?'), ...you('No.'), ...who('Idris', 'Then I will not waste my breath. I have little enough.')], ['What is at the end of the map?', ...who('Idris', 'I do not know. I turned back. I have thought about that every day since.')]),
  ...who('Idris', 'Here is my offer. I cannot fight your battles. I can keep you alive long enough to learn to.', 'I know every healer between here and the sea. And I know a stubborn old soldier who owes me a favor.'),
  ...you('Why would you do all that?'), ...who('Idris', 'Because I turned back, and you have not yet.'),
  'Behind you, toward the village, something bellows. The hares were running from it, not from him.', ...who('Idris', 'Ah. They are heading for your gate.'), ...you('Tamsin. Magnolia.'), ...who('Idris', 'Then your adventure starts by walking the wrong way. Come on. Run!'),
];
function startPrologue() {
  const at = camp.flags.prologue === 'pending' && camp.flags.pro; // where you left off
  camp.flags.prologue = 'pending'; saveCamp(); pro = { seen: new Set(at ? at.seen : []), dlg: null };
  if (!at) return story(OPENING, () => enterArea('room'));
  enterArea(at.area);
  if (pro.seen.size) pro.dlg = null; // no second wake-up
}
function keepPrologue() { camp.flags.pro = { area: pro.area, seen: [...pro.seen] }; saveCamp(); }
function enterArea(id) {
  const a = AREAS[id];
  Object.assign(pro, { area: id, x: a.start[0], y: a.start[1], face: 1, goal: null, dlg: null, fade: 1, met: false, saved: false });
  scene = 'walk';
  keepPrologue();
  if (a.wake) say_(a.wake);
}
function endPrologue() { pro = null; camp.flags.prologue = 'done'; camp.journal.push(BOOK + '. Day one: the hills go on further than anyone said.', 'Day four: found a river that runs warm.'); saveCamp(); playStop('road'); }
function say_(lines, then) { if (!lines.length) return then && then(); pro.dlg = { lines: lines.slice(), i: 0, then }; pro.goal = null; }
const thingList = () => AREAS[pro.area].things;
function interact(t) {
  pro.face = t.x < pro.x ? -1 : 1;
  if (t.need && !t.need.every(n => pro.seen.has(n))) return say_(t.no);
  const lines = t.lines(pro.seen);
  say_(lines, () => { if (t.after) t.after(pro.seen); pro.seen.add(t.id); keepPrologue(); if (t.then) t.then(); });
}
const nearest = () => thingList().filter(t => Math.hypot(t.x - pro.x, (t.y - pro.y) * 1.3) < 130).sort((p, q) => Math.hypot(p.x - pro.x, p.y - pro.y) - Math.hypot(q.x - pro.x, q.y - pro.y))[0];
const lineNow = () => pro.dlg && pro.dlg.lines[pro.dlg.i];
function nextLine() {
  const d = pro.dlg; d.i++;
  if (d.lines[d.i] && d.lines[d.i].saved) { pro.saved = true; d.i++; }
  if (d.i >= d.lines.length) { pro.dlg = null; if (d.then) d.then(); }
}
function choose_(n) { const d = pro.dlg, c = lineNow().choices[n]; if (!c) return; d.lines.splice(d.i, 1, `You: "${c[0]}"`, ...c.slice(1)); }
const CHOICE_RECT = n => ({ x: W / 2 - 330, y: 440 + n * 52, w: 660, h: 44 });
const SKIP_RECT = { x: W - 170, y: H - 42, w: 156, h: 30 };
function walkStep(dt) {
  pro.fade = Math.max(0, pro.fade - dt * 0.7);
  const click = clicks.shift(); clicks.length = 0;
  if (click && inR(SKIP_RECT, click.x, click.y)) return endPrologue();
  const line = lineNow();
  if (line && line.choices) {
    line.choices.forEach((c, n) => { if (pro.dlg && lineNow() === line && (pressed('Digit' + (n + 1)) || (click && inR(CHOICE_RECT(n), click.x, click.y)))) choose_(n); });
    return;
  }
  if (line) { if (click || pressed('Enter') || pressed('Space') || pressed('KeyE')) nextLine(); return; }
  if (click) {
    const t = thingList().find(t => Math.hypot(t.x - click.x, t.y - 30 - click.y) < 55);
    pro.goal = t ? { x: t.x, y: t.y, t } : { x: click.x, y: click.y };
  }
  let dx = (down.has('KeyD') || down.has('ArrowRight') ? 1 : 0) - (down.has('KeyA') || down.has('ArrowLeft') ? 1 : 0);
  let dy = (down.has('KeyS') || down.has('ArrowDown') ? 1 : 0) - (down.has('KeyW') || down.has('ArrowUp') ? 1 : 0);
  if (dx || dy) pro.goal = null;
  else if (pro.goal) {
    const gx = pro.goal.x - pro.x, gy = pro.goal.y - pro.y, d = Math.hypot(gx, gy);
    if (pro.goal.t && d < 100) { const t = pro.goal.t; pro.goal = null; return interact(t); }
    if (d < 6) pro.goal = null; else { dx = gx / d; dy = gy / d; }
  }
  const [x0, y0, x1, y1] = AREAS[pro.area].bounds, len = Math.hypot(dx, dy) || 1, nx = Math.max(x0, Math.min(x1, pro.x + dx / len * 240 * dt)), ny = Math.max(y0, Math.min(y1, pro.y + dy / len * 240 * dt));
  if (pro.goal && nx === pro.x && ny === pro.y) { const t = pro.goal.t; pro.goal = null; if (t) return interact(t); } // as close as the floor allows
  if (dx) pro.face = dx < 0 ? -1 : 1;
  pro.moving = nx !== pro.x || ny !== pro.y; pro.x = nx; pro.y = ny;
  if (pro.area === 'road' && !pro.met && pro.x > 560) { pro.met = true; pro.moving = false; say_(AMBUSH(), endPrologue); }
  const near = nearest();
  if (near && (pressed('KeyE') || pressed('Enter') || pressed('Space'))) interact(near);
}
// ---- drawing -------------------------------------------------------------------------------
const box_ = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
const disc = (c, x, y, rx, ry = rx) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill(); };
const roof = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - 14, y); ctx.lineTo(x + w / 2, y - h); ctx.lineTo(x + w + 14, y); ctx.closePath(); ctx.fill(); };
function house(x, y, w, roofC) { box_('#d8c8a0', x, y - 90, w, 90); roof(roofC, x, y - 90, w, 60); box_('#5a3a20', x + w / 2 - 16, y - 52, 32, 52); box_('#ffe28a', x + 16, y - 66, 22, 22); }
function tree_(x, y) { box_('#5a3a20', x - 6, y - 30, 12, 30); disc('#2f5a2a', x, y - 52, 34); disc('#4a7a36', x - 10, y - 62, 20); }
function robed(c, x, y) { disc('rgba(0,0,0,0.25)', x, y + 2, 16, 5); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - 14, y + 2); ctx.lineTo(x - 8, y - 34); ctx.lineTo(x + 8, y - 34); ctx.lineTo(x + 14, y + 2); ctx.closePath(); ctx.fill(); disc('#d9b08c', x, y - 43, 9); disc('#b8b0a8', x, y - 49, 9, 5); }
const BACKDROPS = {
  room() {
    box_('#17120c', 0, 0, W, H); box_('#7a5a38', 120, 210, 1040, 390); for (let x = 120; x < 1160; x += 52) box_('#6a4c2e', x, 210, 2, 390);
    box_('#b8a078', 120, 90, 1040, 130); box_('#8a6a44', 120, 212, 1040, 8);
    box_('#5a3a20', 470, 100, 100, 100); box_('#9ee0ff', 478, 108, 84, 84); box_('#5a3a20', 517, 108, 6, 84); box_('#5a3a20', 478, 147, 84, 6); // window
    ctx.fillStyle = 'rgba(255,240,190,0.16)'; ctx.beginPath(); ctx.moveTo(478, 200); ctx.lineTo(562, 200); ctx.lineTo(720, 560); ctx.lineTo(520, 560); ctx.fill(); // morning light
    box_('#e8d8b0', 626, 112, 70, 56); box_('#7a5a34', 634, 140, 54, 3); box_('#7a5a34', 660, 122, 3, 30); // drawing
    box_('#5a3a20', 150, 260, 170, 90); box_('#a83a3a', 160, 270, 150, 70); box_('#f0ead8', 166, 276, 46, 58); // bed
    box_('#5a3a20', 790, 232, 140, 56); box_('#e8d8b0', 806, 222, 50, 34); box_('#e8d8b0', 866, 228, 44, 30); disc('#2a2118', 918, 240, 6); // desk and maps
    for (let i = 0; i < 5; i++) box_(i % 2 ? '#5a3a20' : '#3a2414', 1060 + i * 8, 420 + i * 26, 90 - i * 8, 26); // stairs
  },
  village() {
    box_('#9ec8e8', 0, 0, W, 190); disc('#8aa868', 300, 230, 420, 90); disc('#7a9a5a', 1000, 240, 480, 100); box_('#88a860', 0, 230, W, H - 230);
    box_('#c0a070', 0, 410, W, 90); house(60, 300, 180, '#8a3a2a'); house(360, 300, 150, '#6a4a30'); house(620, 300, 170, '#9a6a2c'); house(1060, 300, 150, '#7b4a33');
    for (let x = 880; x < 1050; x += 34) box_('#6a4a2a', x, 312, 8, 44); box_('#6a4a2a', 880, 322, 176, 7); // the fence
    disc('#8a8078', 610, 470, 42, 20); disc('#2a4a6a', 610, 466, 30, 12); box_('#5a3a20', 576, 420, 6, 46); box_('#5a3a20', 638, 420, 6, 46); roof('#6a4a30', 576, 424, 68, 30); // well
    box_('#6a4a2a', 685, 486, 80, 28); disc('#3a2414', 700, 518, 13); disc('#3a2414', 750, 518, 13); box_('#b8a890', 695, 470, 46, 18); // cart
    box_('#4a3a32', 200, 500, 66, 46); box_('#ff7a2a', 212, 514, 42, 18); box_('#5a5a60', 340, 540, 40, 14); // forge
    box_('#5a3a20', 1180, 340, 14, 110); box_('#5a3a20', 1180, 500, 14, 80); tree_(130, 620); tree_(880, 610); tree_(1100, 600);
  },
  road() {
    box_('#8ab0c8', 0, 0, W, 190); disc('#6a8a58', 500, 250, 700, 100); box_('#789a52', 0, 240, W, H - 240); box_('#c0a070', 0, 400, W, 110);
    box_('#c8b890', 110, 250, 90, 100); roof('#6a4a30', 110, 250, 90, 50); for (const a of [0.6, 2.17, 3.74, 5.31]) { ctx.save(); ctx.translate(155, 250); ctx.rotate(a); box_('#e8e0c8', 0, -7, 80, 14); ctx.restore(); } // the mill
    for (let i = 0; i < 9; i++) { tree_(330 + i * 115, 340 - (i % 3) * 16); tree_(280 + i * 130, 640 + (i % 2) * 20); }
    if (pro.met && !pro.saved) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28, x = pro.x + Math.cos(a) * 110, y = pro.y + Math.sin(a) * 55 + Math.sin(clock.now() * 6 + i) * 3; disc('#c9a06a', x, y, 14, 10); disc('#c9a06a', x + 9, y - 8, 7); box_('#b08a58', x + 7, y - 24, 4, 14); box_('#b08a58', x + 13, y - 22, 4, 13); }
    if (pro.saved) { ctx.strokeStyle = 'rgba(158,231,255,0.8)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(pro.x, pro.y, 80, 36, 0, 0, 7); ctx.stroke(); }
  },
};
const idrisHere = () => ({ x: pro.x + 110, y: pro.y - 10 });
const HEADS = { You: () => ({ x: pro.x, y: pro.y, up: 66 }), Idris: () => Object.assign(idrisHere(), { up: 92 }) };
function headOf(name) {
  if (HEADS[name]) return HEADS[name]();
  const id = { Tamsin: 'tamsin', Voss: 'voss', Magnolia: 'magnolia' }[name], t = thingList().find(t => t.id === id);
  return t ? { x: t.x, y: t.y, up: 72 } : { x: W / 2, y: TOP + 170, up: 0 }; // a voice from somewhere else
}
function walkDraw() {
  if (!pro) return;
  buttons = []; BACKDROPS[pro.area]();
  const people = thingList().filter(t => t.robe || t.look).map(t => ({ y: t.y, draw: () => t.look ? drawPerson(t.look, t.x, t.y, -1, clock.now(), { scale: 1.2 }) : robed(t.robe, t.x, t.y) }));
  const bob = pro.moving && !pro.dlg ? Math.abs(Math.sin(clock.now() * 11)) * 4 : 0;
  people.push({ y: pro.y, draw: () => drawPerson('mc', pro.x, pro.y - bob, pro.face, clock.now(), { scale: 1.2, hero: pro.seen.has('magnolia') ? hero : Object.assign({}, hero, { plain: true }) }) });
  people.sort((p, q) => p.y - q.y).forEach(p => p.draw());
  if (pro.saved) drawIdris(idrisHere());
  box_('rgba(23,18,12,0.85)', 0, 0, W, TOP);
  text(AREAS[pro.area].name, 20, TOP / 2, 20, '#ffd75a', 'left', true); text(AREAS[pro.area].goal(pro.seen), W / 2, TOP / 2, 17, '#f2ead2', 'center');
  const line = lineNow(), near = !line && nearest();
  if (!line) {
    for (const t of thingList()) text(pro.seen.has(t.id) ? '·' : '!', t.x, t.y - 74, 24, '#ffe28a', 'center', true);
    if (near) text(`E: ${near.name}`, near.x, near.y - 96, 16, '#fff4d8', 'center', true);
    text('Move: WASD or click  ·  E or click a ! to look or talk', W / 2, H - 27, 14, '#f2ead2', 'center');
  } else if (line.choices) {
    line.choices.forEach((c, n) => { const r = CHOICE_RECT(n); panelBox(r, true, false); text(`${n + 1}.  ${c[0]}`, W / 2, r.y + 28, 17, '#fff4d8', 'center'); });
  } else {
    if (speaker(line)) speechBubble(headOf(speaker(line)), line); else captionBox(line);
    text('click to go on', W / 2, H - 27, 14, '#f2ead2', 'center');
  }
  panelBox(SKIP_RECT, true, false); text('Skip prologue', SKIP_RECT.x + SKIP_RECT.w / 2, SKIP_RECT.y + 19, 13, '#c9b48a', 'center');
  if (pro.fade > 0) { ctx.globalAlpha = pro.fade; box_('#000', 0, TOP, W, H - TOP); ctx.globalAlpha = 1; }
}
scenes.walk = { update(dt) { walkStep(dt); }, draw() { walkDraw(); } };
// a new campaign: build your hero, then wake up
finishCreate = (orig => () => { if (!camp || practice) return orig(); hero = draft; saveHero(); startPrologue(); })(finishCreate);
// quit in the middle: Continue starts the prologue again
enterCamp = (orig => fresh => { orig(fresh); if (!fresh && camp.flags.prologue === 'pending') startPrologue(); })(enterCamp);
