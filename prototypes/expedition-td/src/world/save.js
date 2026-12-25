// PROTOTYPE - NOT FOR PRODUCTION
// ---- Stage 6: the battle saves itself at the start and end of every wave -------------------
const BATTLE_KEY = 'xtd-battle';
const SKIP = new Set(['waves', 'enemies', 'shots', 'fx', 'zones', 'walls', 'queue', 'villagers', 'bonds', 'sup', 'target', 'blockedBy', 'traps', 'flares', 'stations', 'msg']);
function saveBattle() {
  if (!state || state.mode === 'journey') return;
  try {
    const seen = new Set(), body = JSON.stringify(state, (k, v) => {
      if (SKIP.has(k)) return undefined;
      if (v && typeof v === 'object') { if (seen.has(v)) return undefined; seen.add(v); }
      return v;
    });
    localStorage.setItem(BATTLE_KEY, JSON.stringify({ map: M.id, squad: testSquad, pick: classPick, body }));
  } catch (e) { /* private window or full */ }
}
const savedBattle = () => { try { return JSON.parse(localStorage.getItem(BATTLE_KEY)); } catch (e) { return null; } };
const clearBattle = () => { try { localStorage.removeItem(BATTLE_KEY); } catch (e) { /* private window */ } };
function resumeBattle() {
  const s = savedBattle(); if (!s) return false;
  const i = MAPS.findIndex(m => m.id === s.map); if (i < 0) return false;
  testSquad = s.squad; classPick = s.pick || classPick;
  startMap(i);
  const fresh = state, data = JSON.parse(s.body);
  state = Object.assign(fresh, data, { phase: 'build', enemies: [], shots: [], fx: [], zones: [], walls: [], queue: [], villagers: [] });
  if (data.phase === 'wave') state.wave = data.wave - 1; // quit mid-wave: that wave starts again
  for (const u of state.units) { u.bonds = []; u.down = 0; u.hp = stats(u).maxhp; }
  state.placing = null; state.selected = null; updateBonds(); scene = 'play';
  return true;
}
startWave = (orig => () => { const w = state.wave; if (state.phase === 'build' && heroUnit()) saveBattle(); orig(); if (state.wave !== w) twistWaveStart(); })(startWave);
endWave = (orig => () => { twistWaveEnd(); orig(); if (state.won) clearBattle(); else saveBattle(); })(endWave);
startMap = (orig => i => { orig(i); if (M.campaign) { state.waves = campaignWaves(MAPS[i]); state.gold = WAVE_N.gold; } })(startMap);
