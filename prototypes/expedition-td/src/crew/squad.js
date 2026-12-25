// PROTOTYPE - NOT FOR PRODUCTION
// ---- Skirmish squad picker (one leader per class) and the shop that goes with it ---------
const CLASS_ORDER = ['martial', 'ranger', 'arcane', 'engineer', 'wildborn'];
const leadersOf = c => Object.keys(KINDS).filter(k => k !== 'captain' && KINDS[k].leader && KINDS[k].cls === c);
const followersOf = c => leadersOf(c).flatMap(k => KINDS[k].followers).concat(SUPPORT_KINDS.filter(k => KINDS[k].cls === c));
const SQUAD = 7; // testSquad value for a picked squad
let classPick = { martial: 'ryo', ranger: 'hask', arcane: 'everdean', engineer: 'octavia', wildborn: 'ottoline' }, shopTab = 'martial';
try { classPick = JSON.parse(localStorage.getItem('xtd-squad')) || classPick; } catch (e) { /* first visit */ }
const pickedClasses = () => CLASS_ORDER.filter(c => classPick[c]);
function customShop() {
  if (!classPick[shopTab]) shopTab = pickedClasses()[0] || 'martial';
  const L = classPick[shopTab];
  if (!L) return [{ kind: 'mc' }];
  const own = KINDS[L].followers, rest = followersOf(shopTab).filter(k => !own.includes(k));
  return ['mc', L, ...own, ...rest].map(k => ({ kind: k }));
}
const usingSquad = () => state.mode !== 'journey' && testSquad === SQUAD;
const tabRect = i => ({ x: 8 + i * 118, y: BOTTOM - 30, w: 112, h: 26 });
function tabClick(x, y) {
  if (!usingSquad()) return false;
  const c = pickedClasses().find((c, i) => inR(tabRect(i), x, y));
  if (!c) return false;
  shopTab = c; state.placing = null; return true;
}
function drawTabs() {
  pickedClasses().forEach((c, i) => {
    const r = tabRect(i), on = c === shopTab, down = state.units.some(u => u.kind === classPick[c]);
    panelBox(r, true, on);
    text(`${T.class_name[c]}${down ? ' ★' : ''}`, r.x + r.w / 2, r.y + 18, 13, on ? '#ffe2a0' : '#c9b48a', 'center', true);
  });
}
function openSquad() { scene = 'squad'; }
function saveSquad() { try { localStorage.setItem('xtd-squad', JSON.stringify(classPick)); } catch (e) { /* private window */ } }
function drawSquadScreen() {
  buttons = []; clear('#241d14');
  text(T.pick_squad, W / 2, 50, 34, '#ffe2a0', 'center', true);
  text(T.pick_squad_sub, W / 2, 80, 15, '#d8c8a8', 'center');
  CLASS_ORDER.forEach((c, col) => {
    const x = 40 + col * 244;
    text(T.class_name[c], x + 112, 118, 20, '#9ee7ff', 'center', true);
    leadersOf(c).forEach((k, row) => {
      const y = 132 + row * 138, on = classPick[c] === k;
      const out = unavailable(k);
      btn(x, y, 224, 128, '', () => { if (!out) { classPick[c] = on ? null : k; saveSquad(); } }, { hot: on, off: !!out });
      if (out) text(T['is_' + out], x + 214, y + 98, 13, '#ff8a7a', 'right', true);
      drawPerson(k, x + 36, y + 90, 1, clock.now(), { scale: 1.1 });
      text(KINDS[k].short, x + 70, y + 30, 17, on ? '#ffe2a0' : '#fff4d8', 'left', true);
      KINDS[k].followers.forEach((f, i) => text(KINDS[f].short, x + 70, y + 54 + i * 18, 13, '#c9b48a', 'left'));
      KINDS[k].paths.forEach((p, i) => text(p, x + 10 + i * 72, y + 116, 11, '#a89880', 'left'));
      if (on) text('✓', x + 204, y + 30, 22, '#ffd75a', 'center', true);
    });
  });
  MAPS.forEach((m, i) => btn(40 + i * 250, 556, 236, 46, T.start_on(m.name), () => { testSquad = SQUAD; shopTab = pickedClasses()[0]; startMap(i); }, { off: !pickedClasses().length }));
  btn(800, 556, 180, 46, T.company_button, openCompany);
  btn(1060, 556, 180, 46, T.back, () => { scene = 'maps'; });
}
