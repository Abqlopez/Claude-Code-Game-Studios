// PROTOTYPE - NOT FOR PRODUCTION
// ---- Bottom panel -----------------------------------------------------------------------
function shopRect(i) { const n = state ? shopEntries().length : 6, step = Math.min(104, Math.floor(626 / Math.max(1, n))); return { x: 8 + i * step, y: BOTTOM + 10, w: step - 6, h: 74 }; }
const SKILL_RECT = { x: 636, y: BOTTOM + 10, w: 152, h: 74 };
const UP_RECT = [{ x: 892, y: BOTTOM + 10, w: 150, h: 74 }, { x: 1046, y: BOTTOM + 10, w: 150, h: 74 }];
const UP3_RECT = [0, 1, 2].map(i => ({ x: 892 + i * 102, y: BOTTOM + 10, w: 100, h: 74 })); // leaders: 3 paths
const SELL_RECT = { x: 1200, y: BOTTOM + 10, w: 72, h: 74 };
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
    const R = isLeader(state.selected.kind) ? UP3_RECT : UP_RECT;
    R.forEach((r, i) => { if (inR(r, x, y)) upgrade(i); });
    if (inR(SELL_RECT, x, y)) sell();
  }
}
