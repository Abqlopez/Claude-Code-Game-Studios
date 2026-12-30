// PROTOTYPE - NOT FOR PRODUCTION
// ---- The introduction: Idris Vell walks you through the first battle, and Voss joins before wave 5 --
const INTRO = { stop: 'road', wave: 4, gold: 800 };
// who can talk in a cut scene: the name in front of a line, and who to draw (no name: the narrator)
const VOICES = { You: null, Tamsin: null, Magnolia: null, Cordelia: null, Idris: null, Voss: 'vanguard', Ryo: 'ryo', Cassia: 'cassia', EverDean: 'everdean', Aldous: 'aldous', Octavia: 'octavia', Rosalind: 'rosalind', Ottoline: 'ottoline', Osric: 'osric', Hask: 'hask', Morwenna: 'morwenna', Brynja: 'brynja', Lucian: 'lucian', Kestrane: 'kestrane', Wilhelmina: 'wilhelmina', 'Prior Anselm': '#8a8a92', 'Marshal Isolde': '#7a2a2a' };
const SPOT = { x: 860, y: 590 };
const INTRO_HELLO = [
  'Idris: "There is your gate, and there they come. If it falls, we\'re done."',
  'Idris: "Stand where you can see the road. I\'ll talk you through it."',
];
let convo = null, bubble = null, cast = {}, heroSince = 0; // talk: click-through bubbles, the battle waits. bubble: a tip that fades.
const SPEAKER = new RegExp(`^(${Object.keys(VOICES).join('|')})(?:,[^:"]*| of [^:"]*)?: `);
const speaker = line => (SPEAKER.exec(line) || [])[1] || null;
const idrisAt = () => { const t = clock.now(); return { x: 1125 + Math.sin(t * 0.35) * 60, y: 505 + Math.sin(t * 0.8) * 35 }; }; // he drifts
function startTalk(lines, then) { convo = { lines, i: 0, then }; cast = {}; heroSince = clock.now(); scene = 'talk'; }
function endTalk() { const then = convo.then; convo = null; scene = 'play'; if (then) then(); }
function talkStep() {
  if (pressed('Escape')) return endTalk();
  if (clicks.length || pressed('Enter') || pressed('Space')) { clicks.length = 0; if (++convo.i >= convo.lines.length) endTalk(); }
}
const INTRO_LINES = [
  'Idris: "Yeah, you\'re weak. Haha. Don\'t worry, you\'re gonna have some help."',
  'Voss: "Still shouting at beginners, old man?"',
  'Idris: "Still hiding behind a fence, Commander?"',
  'Voss: "Don\'t call me that." He looks at you. "Recruit. You\'re holding it wrong."',
  'Voss: "I watched four waves. You didn\'t run. That\'s the part I can\'t teach."',
  'Voss: "I walked out on an army because I was tired of spending people. I will not watch this village spend you."',
  'Voss: "Move over. ...Oh, I\'ve missed this."',
  'Idris: "He didn\'t come alone. Knights take the hits meant for others. Put one on the road."',
  'Idris: "Spearmen punch through armor, several in a line. Put them behind the Knight."',
  'Idris: "Now, my people. Every healer on this road answers to me."',
  'Idris: "Bannermen, Camp Cooks, Wardweavers, Field Medics, Herbalists. One for each class."',
  'Idris: "You only have a martial leader, so I\'ll give you my Bannerman."',
  'Idris: "He carries the banner. When enemies die near him, your people heal."',
  'Idris: "Place as many as your gold allows. Click anyone to make them stronger."',
];
const introPending = () => !!camp && state.stop === INTRO.stop && !camp.done[INTRO.stop] && !camp.joined.includes('vanguard') && state.wave === INTRO.wave && state.phase === 'build';
// a fresh try at the first battle starts without Voss, so the scene plays again
playStop = (orig => id => {
  const first = id === INTRO.stop && camp && !camp.done[id];
  if (first) { camp.joined = camp.joined.filter(k => k !== 'vanguard'); if (camp.squad.martial === 'vanguard') delete camp.squad.martial; }
  convo = null; bubble = null; orig(id);
  if (first) startTalk(INTRO_HELLO);
})(playStop);
endWave = (orig => () => { orig(); introScene(); })(endWave);
function introScene() {
  if (!introPending()) return;
  bubble = null; state.auto = false;
  startTalk(INTRO_LINES, () => {
    addLeader('vanguard'); camp.squad.martial = 'vanguard'; classPick = camp.squad; shopTab = 'martial';
    state.gold += INTRO.gold; saveCamp(); saveBattle();
  });
}
// the tips of the first battle are spoken too, not printed across the top
companyTick = (orig => dt => {
  orig(dt);
  if (bubble && (bubble.t -= dt) <= 0) bubble = null;
  if (state.stop === INTRO.stop && state.msgT > 0 && speaker(state.msg)) { bubble = { line: state.msg, t: 5 }; state.msgT = 0; }
})(companyTick);
function drawIdris(at = idrisAt()) { // he floats and talks: not a tower, can't be placed or hurt
  const { x, y } = at, lift = 16 + Math.sin(clock.now() * 2.2) * 5;
  const shape = (c, pts) => { ctx.fillStyle = c; ctx.beginPath(); pts.forEach(([a, b], i) => ctx[i ? 'lineTo' : 'moveTo'](x + a, y + b - lift)); ctx.closePath(); ctx.fill(); };
  const dot = (c, a, b, r) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + a, y + b - lift, r, 0, 7); ctx.fill(); };
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(x, y + 4, 14, 5, 0, 0, 7); ctx.fill(); // shadow stays on the ground
  ctx.strokeStyle = 'rgba(158,231,255,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y - lift + 6, 16, 5, 0, 0, 7); ctx.stroke(); // what holds him up
  shape('#e8e2cc', [[-13, 2], [-8, -30], [8, -30], [13, 2]]); // healer's robe
  shape('#4f8a6a', [[-4, 2], [-3, -30], [3, -30], [4, 2]]);
  dot('#d9b08c', 0, -39, 8);
  shape('#f4f4f0', [[-7, -37], [7, -37], [0, -20]]); // beard
  shape('#4f8a6a', [[-10, -42], [0, -55], [10, -42], [0, -46]]);
  shape('#7a5a34', [[14, 2], [16, -48], [19, -48], [17, 2]]); // staff
  dot('#9ee7ff', 17.5, -52, 5);
  ctx.restore();
  text('Idris', x, y + 20, 14, '#fff4d8', 'center', true);
}
function speechBubble(at, line) { // a bubble over whoever is talking
  const who = speaker(line), said = line.replace(SPEAKER, ''), W_MAX = 300;
  ctx.save(); ctx.font = '15px Georgia, serif';
  const rows = [''];
  for (const word of said.split(' ')) { const next = (rows[rows.length - 1] + ' ' + word).trim(); if (ctx.measureText(next).width > W_MAX && rows[rows.length - 1]) rows.push(word); else rows[rows.length - 1] = next; }
  const w = W_MAX + 24, h = rows.length * 19 + 34;
  const x = Math.max(8, Math.min(W - w - 8, at.x - w / 2)), y = Math.max(TOP + 8, at.y - at.up - h), tail = Math.max(x + 18, Math.min(x + w - 18, at.x));
  ctx.fillStyle = '#fdf8e8'; ctx.strokeStyle = who === 'Voss' ? '#6b4a2a' : '#4f8a6a'; ctx.lineWidth = 3;
  ctx.beginPath(); [[x, y], [x + w, y], [x + w, y + h], [tail + 9, y + h], [tail, y + h + 12], [tail - 9, y + h], [x, y + h]].forEach(([a, b], i) => ctx[i ? 'lineTo' : 'moveTo'](a, b)); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  text(who, x + 12, y + 20, 14, who === 'Voss' ? '#6b4a2a' : '#2f6a4a', 'left', true);
  rows.forEach((r, i) => text(r, x + 12, y + 40 + i * 19, 15, '#2a2118', 'left'));
}
// each speaker walks in from the edge the first time they talk, and keeps their place
function enter(name) {
  if (!name || name === 'Idris') return null;
  const c = cast[name] || (cast[name] = { since: clock.now(), x: SPOT.x + Object.keys(cast).length * 90, y: SPOT.y });
  const x = Math.max(c.x, W + 30 - (clock.now() - c.since) * 320);
  return { x, y: c.y, walking: x > c.x };
}
const placed = name => state.units.find(u => u.kind === VOICES[name]);
function drawActor(name) {
  if (placed(name)) return;
  const at = enter(name), look = VOICES[name], y = at.y - (at.walking ? Math.abs(Math.sin(clock.now() * 9)) * 4 : 0);
  if (look[0] !== '#') return drawPerson(look, at.x, y, -1, clock.now(), { scale: 1.1 });
  ctx.fillStyle = look; ctx.beginPath(); ctx.moveTo(at.x - 13, y + 2); ctx.lineTo(at.x - 7, y - 32); ctx.lineTo(at.x + 7, y - 32); ctx.lineTo(at.x + 13, y + 2); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d9b08c'; ctx.beginPath(); ctx.arc(at.x, y - 40, 8, 0, 7); ctx.fill();
}
function captionBox(line) { // the narrator
  ctx.save(); ctx.font = '18px Georgia, serif';
  const rows = [''];
  for (const word of line.split(' ')) { const next = (rows[rows.length - 1] + ' ' + word).trim(); if (ctx.measureText(next).width > 640 && rows[rows.length - 1]) rows.push(word); else rows[rows.length - 1] = next; }
  const h = rows.length * 24 + 22, y = TOP + 60;
  ctx.fillStyle = 'rgba(23,18,12,0.88)'; ctx.fillRect(W / 2 - 340, y, 680, h);
  ctx.restore();
  rows.forEach((r, i) => text(r, W / 2, y + 30 + i * 24, 18, '#f2ead2', 'center'));
}
function drawSpeech(line) {
  const name = speaker(line);
  if (!name) return captionBox(line);
  if (name === 'Idris') { const p = idrisAt(); return speechBubble({ x: p.x, y: p.y, up: 92 }, line); }
  const u = placed(name), at = u || enter(name);
  speechBubble({ x: at.x, y: at.y, up: 72 }, line);
}
scenes.play.draw = (orig => () => {
  orig();
  if (!camp) return;
  if (state.stop === INTRO.stop) drawIdris();
  if (convo) { // the hero walks in from the other side
    if (!heroUnit()) drawPerson('mc', Math.min(SPOT.x - 130, -30 + (clock.now() - heroSince) * 600), SPOT.y, 1, clock.now(), { scale: 1.1 });
    for (const line of convo.lines.slice(0, convo.i + 1)) { const n = speaker(line); if (n && n !== 'Idris') drawActor(n); }
  } else if (bubble) { const n = speaker(bubble.line); if (n && n !== 'Idris') drawActor(n); drawSpeech(bubble.line); }
  else cast = {};
})(scenes.play.draw);
scenes.talk = { update() { talkStep(); }, draw() { scenes.play.draw(); if (!convo) return; drawSpeech(convo.lines[convo.i]); text('click to go on  ·  Esc to skip', W / 2, BOTTOM - 14, 14, '#fff4d8', 'center', true); } };
goStop = (orig => id => {
  const s = stopById(id);
  if (s.choice === 'bear' && camp.flags.spared === undefined) return orig(id); // a choice keeps its own screen
  if (s.join && s.when === 'before') addLeader(s.join);
  playStop(id);
  const hello = convo ? convo.lines : []; // Idris, the first time
  startTalk([...(s.lines || [s.name]), ...hello]);
})(goStop);
