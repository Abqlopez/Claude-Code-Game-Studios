// PROTOTYPE - NOT FOR PRODUCTION
// ---- Stage 10: Free Play, settings and campaign save slots --------------------------------
const PREFS_KEY = 'xtd-settings', SLOT_KEY = n => 'xtd-camp-slot' + n;
const prefs = Object.assign({ volume: 0.5, speed: 1, auto: false }, (() => { try { return JSON.parse(localStorage.getItem(PREFS_KEY)) || {}; } catch (e) { return {}; } })());
let freeLeaders = null, slotNote = '';
const applyPrefs = () => { CONFIG.volume.value = prefs.volume; setMuted(muted); };
const savePrefs = () => { try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch (e) { /* private window */ } applyPrefs(); };
applyPrefs();
startMap = (orig => i => { orig(i); state.speed = prefs.speed; state.auto = prefs.auto; })(startMap);
// Free Play: the campaign's joined leaders and hero build, on any map. Nothing is written back.
function startFreePlay() { const who = camp.joined.slice(); leaveCamp(); freeLeaders = who; scene = 'atlas'; }
function stopFreePlay() { if (!freeLeaders) return; freeLeaders = null; hero = loadHero() || hero; classPick = skirmishPick || classPick; }
leadersOf = (orig => c => freeLeaders ? orig(c).filter(k => freeLeaders.includes(k)) : orig(c))(leadersOf);
saveHero = (orig => () => { if (!freeLeaders) orig(); })(saveHero);
saveSquad = (orig => () => { if (!freeLeaders) orig(); })(saveSquad);
saveCompany = (orig => () => { if (!freeLeaders) orig(); })(saveCompany);
companyEnd = (orig => won => { if (!freeLeaders) orig(won); })(companyEnd);
titleAction = (orig => id => { stopFreePlay(); if (id === 'settings') { confirmNew = false; slotNote = ''; scene = 'settings'; return; } orig(id); })(titleAction);
titleItems = (orig => () => orig().concat({ id: 'settings', label: T.settings }))(titleItems);
const readSlot = n => { try { return JSON.parse(localStorage.getItem(SLOT_KEY(n))); } catch (e) { return null; } };
function saveSlot(n) {
  const c = readCamp(); if (!c) { slotNote = T.no_campaign; return; }
  try { localStorage.setItem(SLOT_KEY(n), JSON.stringify({ camp: c, hero: loadHero(), when: c.won })); slotNote = T.slot_saved(n); } catch (e) { slotNote = T.slot_failed; }
}
function loadSlot(n) {
  const s = readSlot(n); if (!s || !s.camp) return;
  try { localStorage.setItem(CAMP_KEY, JSON.stringify(s.camp)); if (s.hero) { hero = s.hero; saveHero(); } clearBattle(); slotNote = T.slot_loaded(n); } catch (e) { slotNote = T.slot_failed; }
}
function drawSettings() {
  buttons = []; clear('#241d14');
  text(T.settings, W / 2, 60, 30, '#ffe2a0', 'center', true);
  btn(340, 110, 600, 46, T.set_volume(Math.round(prefs.volume * 100)), () => { prefs.volume = prefs.volume >= 1 ? 0 : Math.min(1, +(prefs.volume + 0.25).toFixed(2)); savePrefs(); sfx.gold(); });
  btn(340, 166, 600, 46, T.set_speed(prefs.speed), () => { prefs.speed = prefs.speed % 3 + 1; savePrefs(); });
  btn(340, 222, 600, 46, T.set_auto(prefs.auto), () => { prefs.auto = !prefs.auto; savePrefs(); });
  text(T.slots_title, W / 2, 312, 18, '#9ee7ff', 'center', true);
  [1, 2, 3].forEach(n => { const s = readSlot(n), y = 330 + (n - 1) * 56;
    btn(340, y, 290, 46, T.slot_save(n), () => saveSlot(n), { off: !readCamp() });
    btn(650, y, 290, 46, s ? T.slot_load(n, Object.keys(s.camp.done).length) : T.slot_empty, () => loadSlot(n), { off: !s }); });
  text(slotNote, W / 2, 520, 15, '#ffd75a', 'center');
  btn(1060, 556, 180, 46, T.back, () => { scene = 'title'; });
}
// ---- resuming: quests, Hunts and the fuse battle need their own waves back ----------------
startMap = (orig => i => { orig(i); if (camp) state.campRun = true; })(startMap);
resumeBattle = (orig => () => {
  const ok = orig(); if (!ok || !camp) return ok;
  const m = MAPS.find(x => x.id === (state.quest ? QUESTS[state.quest][1] : state.fuse ? 'hall' : '')), plain = n => campaignWaves(Object.assign({}, m, { bosses: [] }), { waves: n });
  if (m) state.waves = plain(state.quest ? QUEST_RULE.waves : 5);
  if (state.huntRegion) state.waves = state.waves.slice(0, 15);
  return ok;
})(resumeBattle);
const campSaveWaiting = () => { const b = savedBattle(); return !!(b && b.body.includes('"campRun":true')); };
