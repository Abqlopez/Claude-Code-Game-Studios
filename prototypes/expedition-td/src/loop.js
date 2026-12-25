// PROTOTYPE - NOT FOR PRODUCTION
// ---- Loop -------------------------------------------------------------------------------
function step() {
  if (menuOpen) { hit.clear(); clicks.length = 0; return; }
  if (bot.on && scene === 'play') botStep();
  if (pressed('KeyM')) { setMuted(!muted); hit.delete('KeyM'); }
  scenes[scene].update(STEP); hit.clear();
  if (!CLICK_SCENES.has(scene)) clicks.length = 0;
}
let last, acc = 0, ALPHA = 1;
function tick() {
  const now = clock.now();
  acc += Math.min(now - last, 0.25); last = now;
  while (acc >= STEP) { step(); acc -= STEP; }
  ALPHA = acc / STEP;
  drawFrame();
}
function drawFrame() { scenes[scene].draw(); if (muted) text(T.muted_m, W - 20, H - 104, 13, '#c9b48a', 'right'); }
function frame() { tick(); requestAnimationFrame(frame); }
function timer() { if (document.visibilityState === 'visible' && clock.now() - last > 0.1) tick(); }

window.game = {
  get scene() { return scene; },
  get state() { return state; },
  press(code) { hit.add(code); },
  hold(code, on) { on ? down.add(code) : down.delete(code); },
  get events() { return events; },
  step(n = 1, draw = true, alpha = 1) {
    for (let i = 0; i < n; i++) step();
    if (draw) { ALPHA = alpha; drawFrame(); }
  },
};

hero = loadHero();
loadMap(Math.max(0, Math.min(2, (Number(params.get('map')) || 1) - 1)));
reset();
scene = params.get('scene') || 'title';
if (scene === 'create') openCreate();
if (['journey', 'squad', 'hero'].includes(scene)) { // ?scene= for a look at the journey screens
  J = loadJ(); if (!J) newJourney(); else adoptHero();
  if (scene === 'hero') openHero('journey');
  if (scene === 'squad') { J.target = 'millbrook'; squadPick = J.roster.filter(r => !r.dead && !r.injured).slice(0, slots()).map(r => r.pid); }
}
last = clock.now();
if (params.get('manual') === '1') drawFrame();
else { requestAnimationFrame(frame); setInterval(timer, 50); }
if (scene === 'maps' && !J) enterPractice();
