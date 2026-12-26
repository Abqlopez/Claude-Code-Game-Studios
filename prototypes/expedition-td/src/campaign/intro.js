// PROTOTYPE - NOT FOR PRODUCTION
// ---- The introduction: Idris Vell walks you through the first battle, and Voss joins before wave 5 --
const INTRO = { stop: 'road', wave: 4, gold: 800, at: { x: 1200, y: 500 } };
const INTRO_LINES = [
  'Idris: "Yeah, you\'re weak. Haha. Don\'t worry, you\'re gonna have some help."',
  'Voss: "Still shouting at beginners, old man?"',
  'Idris: "Still hiding behind a fence, Commander?"',
  'Voss: "Don\'t call me that." He looks at you. "Recruit. You\'re holding it wrong."',
  'Voss: "I watched four waves. You didn\'t run. That\'s the part I can\'t teach."',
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
  if (id === INTRO.stop && camp && !camp.done[id]) { camp.joined = camp.joined.filter(k => k !== 'vanguard'); if (camp.squad.martial === 'vanguard') delete camp.squad.martial; }
  orig(id);
})(playStop);
endWave = (orig => () => {
  orig();
  if (!introPending()) return;
  story(INTRO_LINES, () => {
    addLeader('vanguard'); camp.squad.martial = 'vanguard'; classPick = camp.squad; shopTab = 'martial';
    state.gold += INTRO.gold; state.auto = false; saveCamp(); saveBattle(); scene = 'play';
  });
})(endWave);
function drawIdris() { // he stands and talks: not a tower, can't be placed or hurt
  const { x, y } = INTRO.at, bob = Math.sin(clock.now() * 2) * 1.5;
  const shape = (c, pts) => { ctx.fillStyle = c; ctx.beginPath(); pts.forEach(([a, b], i) => ctx[i ? 'lineTo' : 'moveTo'](x + a, y + b + bob)); ctx.closePath(); ctx.fill(); };
  const dot = (c, a, b, r) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + a, y + b + bob, r, 0, 7); ctx.fill(); };
  ctx.save();
  shape('rgba(0,0,0,0.3)', [[-16, 2], [0, -3], [16, 2], [0, 7]]);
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
scenes.play.draw = (orig => () => { orig(); if (camp && state.stop === INTRO.stop) drawIdris(); })(scenes.play.draw);
