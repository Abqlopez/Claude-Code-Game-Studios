// PROTOTYPE - NOT FOR PRODUCTION
// ---- Bottom panel -----------------------------------------------------------------------
function shopRect(i) { const n = state ? shopEntries().length : 6, step = Math.min(104, Math.floor(626 / Math.max(1, n))); return { x: 8 + i * step, y: BOTTOM + 10, w: step - 6, h: 74 }; }
const SKILL_RECT = { x: 636, y: BOTTOM + 10, w: 152, h: 74 };
const UP_RECT = [{ x: 892, y: BOTTOM + 10, w: 150, h: 74 }, { x: 1046, y: BOTTOM + 10, w: 150, h: 74 }];
const UP3_RECT = [0, 1, 2].map(i => ({ x: 892 + i * 102, y: BOTTOM + 10, w: 100, h: 74 })); // leaders: 3 paths
const SELL_RECT = { x: 1200, y: BOTTOM + 10, w: 72, h: 74 };
const AIM_RECT = { x: 0, y: 0, w: 135, h: 44 };
function layoutSide(u) { // on the side away from them
  const P = { x: u.x > 760 ? 8 : W - 308, y: TOP + 8, w: 300, h: 500 };
  [...UP_RECT, ...UP3_RECT].forEach(r => Object.assign(r, { x: P.x + 10, w: 280, h: 76 }));
  UP_RECT.forEach((r, i) => { r.y = P.y + 170 + i * 84; }); UP3_RECT.forEach((r, i) => { r.y = P.y + 170 + i * 84; });
  Object.assign(SELL_RECT, { x: P.x + 10, y: P.y + 430, w: 135, h: 44 }); Object.assign(AIM_RECT, { x: P.x + 155, y: P.y + 430 });
  return P;
}
const SHELF_RECT = { x: 8, y: BOTTOM - 30, w: 190, h: 24 };
let supportShelf = false; // Skirmish: any support can be placed without a leader (until Stage 4)
function toggleShelf() { if (state.mode === 'journey' || camp) return; supportShelf = !supportShelf; state.placing = null; }
const inR = (r, x, y) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
function panelClick(x, y) {
  const onButton = shopEntries().some((_, i) => inR(shopRect(i), x, y));
  if (!onButton && state.placing !== 'mc') state.placing = null; // tap the bottom bar: cancel placing
  shopEntries().forEach((_, i) => { if (inR(shopRect(i), x, y)) choose(i); });
  if (inR(SKILL_RECT, x, y)) castEcho();
  if (state.selected) {
    layoutSide(state.selected);
    if (inR(AIM_RECT, x, y)) cycleAim(state.selected);
    const R = isLeader(state.selected.kind) ? UP3_RECT : UP_RECT;
    R.forEach((r, i) => { if (inR(r, x, y)) upgrade(i); });
    if (inR(SELL_RECT, x, y)) sell();
  }
}
