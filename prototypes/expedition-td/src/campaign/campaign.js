// PROTOTYPE - NOT FOR PRODUCTION
// ---- Stage 7: the campaign. Route, Crowns, who joins, and what a battle changes ------------
const CAMP_KEY = 'xtd-camp';
const freshCamp = () => ({ done: {}, flags: {}, joined: [], squad: {}, crowns: 0, dropped: {}, potions: 0, lanterns: 0, amulet: false, journal: [], won: 0, company: freshCompany() });
let camp = null, campStop = null, skirmishCompany = null, skirmishPick = null, campNote = '';
const readCamp = () => { try { return JSON.parse(localStorage.getItem(CAMP_KEY)); } catch (e) { return null; } };
const saveCamp = () => { if (!camp) return; try { localStorage.setItem(CAMP_KEY, JSON.stringify(camp)); } catch (e) { /* private window */ } };
saveCompany = (orig => () => { if (camp) saveCamp(); else orig(); })(saveCompany);
saveSquad = (orig => () => { if (camp) { camp.squad = classPick; saveCamp(); } else orig(); })(saveSquad);
// Campaign: recruiting a leader unlocks their two followers for good, and the class's support (Followers page)
followersOf = (orig => c => {
  if (!camp) return orig(c);
  const mine = camp.joined.filter(k => KINDS[k].cls === c);
  return mine.length ? mine.flatMap(k => KINDS[k].followers).concat(SUPPORT_KINDS.filter(k => KINDS[k].cls === c)) : [];
})(followersOf);
function enterCamp(fresh) {
  leavePractice(); J = null;
  if (!camp) { skirmishCompany = company; skirmishPick = classPick; }
  camp = fresh ? freshCamp() : readCamp() || freshCamp();
  company = camp.company; classPick = camp.squad;
  saveCamp(); scene = 'route';
}
function leaveCamp() { if (camp) { saveCamp(); company = skirmishCompany; classPick = skirmishPick; camp = null; campStop = null; } scene = 'title'; }
const stopById = id => STOPS.find(s => s.id === id);
const cp_slots = () => 1 + ['greyback', 'wolf', 'lighthouse', 'warden'].filter(id => camp.done[id]).length;
const regionDone = r => STOPS.some(s => s.region === r && s.boss && camp.done[s.id]);
const mainOrder = () => STOPS.filter(s => !s.side);
const nextMain = () => mainOrder().find(s => !camp.done[s.id]);
function stopOpen(s) {
  if (!s.side) return camp.done[s.id] || nextMain() === s;
  if (s.hidden && !camp.done[s.id]) { if (s.needs === 'bear' ? !camp.flags.spared : !camp.done[s.needs]) return false; }
  else if (s.needs && s.needs !== 'bear' && !camp.done[s.needs]) return false;
  if (s.needsJoin && !camp.joined.includes(s.needsJoin)) return false;
  return !!camp.done[STOPS.find(m => !m.side && m.region === s.region).id];
}
const questOpen = s => !!(s.join && camp.done[s.id] && !camp.joined.includes(s.join) && !camp.company.gone[s.join]);
function addLeader(k) {
  if (camp.joined.includes(k)) return;
  camp.joined.push(k);
  const cls = KINDS[k].cls;
  if (!camp.squad[cls] && Object.values(camp.squad).filter(Boolean).length < cp_slots()) camp.squad[cls] = k;
}
function fitSquad() { // only people who joined and can fight, and never more than the cp_slots
  let n = 0;
  for (const c of CLASS_ORDER) { const k = camp.squad[c]; if (k && (!camp.joined.includes(k) || unavailable(k) || n >= cp_slots())) delete camp.squad[c]; else if (k) n++; }
  classPick = camp.squad;
}
const teachWaves = id => { const g = (kind, count, gap = 1.2, delay = 0) => ({ kind, count, gap, delay }), w = (...groups) => ({ groups });
  return id === 'road' ? [w(g('brushhare', 5)), w(g('brushhare', 8)), w(g('brushhare', 10, 1)), w(g('tuskback', 2, 3)), w(g('tuskback', 3, 2.5), g('brushhare', 5, 1, 4)), w(g('fieldrats', 8)), w(g('fieldrats', 14)), w(g('brushhare', 10), g('tuskback', 3, 2, 5)), w(g('tuskback', 4, 2), g('fieldrats', 10, 1, 4)), w(g('brushhare', 12, 0.8), g('tuskback', 5, 1.6, 4), g('fieldrats', 12, 1, 10))]
    : [w(g('brushhare', 8)), w(g('brushhare', 12, 1)), w(g('tuskback', 4, 2)), w(g('fieldrats', 12)), w(g('tuskback', 6, 1.6), g('brushhare', 8, 1, 5)), w(g('badger', 2, 4), g('brushhare', 10)), w(g('tuskback', 8, 1.4), g('fieldrats', 10, 1, 6)), w(g('badger', 3, 3), g('fieldrats', 14, 1, 4)), w(g('tuskback', 10, 1.2), g('badger', 2, 4, 6)), w(g('tuskback', 10, 1.1), g('badger', 3, 3, 5), g('fieldrats', 16, 1, 10))]; };
const TIPS = { road: ['Idris: "Put your hero on a good spot."', 'Idris: "Good. They fall before they reach the gate. That is the idea."', 'Idris: "Your Echo is ready. Press Q or W."', 'Idris: "That one paws the ground before it charges. Watch the feet."',
    'Idris: "Voss first, then a Knight in front and a Spearman behind."', 'Idris: "Keep the Bannerman close. Kills near him heal your people."', 'Voss: "Upgrade, Recruit. Click someone, then U, I or O."', 'Idris: "The gate has health. Do not let them crowd it."', 'Voss: "Hold the line."', 'Idris: "The biggest wave yet. Breathe."'],
  crew: ['Gold buys people. Place Voss.', 'Add a Knight to hold the road.', 'Spearmen reach farther.', 'Click someone to upgrade them (U, I, O).', 'Wave clear pays a bonus.'] };
function stopWaves(s, m) {
  if (s.teach) return teachWaves(s.teach);
  const gentle = !camp.done.trail; // no Hidden or Flying until Hask joins
  return campaignWaves(Object.assign({}, m, { region: s.pool || Math.floor(s.region) }, { bosses: s.boss ? (m.bosses.length ? m.bosses.filter(b => b <= s.waves) : [s.waves]) : [], twist: m.twist }), { waves: s.waves, noSpecial: gentle });
}
function playStop(id) { campNote = '';
  const s = stopById(id), i = MAPS.findIndex(m => m.id === s.map);
  fitSquad(); campStop = id; testSquad = SQUAD; shopTab = pickedClasses()[0] || 'martial';
  startMap(i); setupStop(s); scene = 'play';
}
function setupStop(s) {
  state.stop = s.id; state.waves = stopWaves(s, MAPS.find(m => m.id === s.map));
  if (s.teach === 'road') state.gold = 0;
  if (camp.lanterns > 0 && s.region > 1) { camp.lanterns--; state.lantern = true; saveCamp(); say(T.lantern_lit, 3); }
}
function story(lines, then) { storyLines = lines; storyAt = 0; storyThen = then; scene = 'story'; }
function goStop(id) {
  const s = stopById(id);
  if (s.join && s.when === 'before') addLeader(s.join);
  if (s.choice === 'bear' && camp.flags.spared === undefined) return story(s.lines, () => { scene = 'bear'; });
  story(s.lines || [s.name], () => playStop(id));
}
function campaignEnd(won) { // called once when a campaign battle is over
  const s = stopById(state.stop); if (!s || state.paid) return;
  state.paid = true;
  const lines = [];
  if (won) {
    const first = !camp.done[s.id], pay = 30 + s.waves * 2 + (first ? 50 : 0) + (camp.dropped[s.id] || 0);
    camp.crowns += pay; delete camp.dropped[s.id]; camp.done[s.id] = true; camp.won++;
    lines.push(T.camp_won(s.name, pay));
    const tally = state.tally || { followers: 0, any: 0 }, ctx = { gate: state.gate, tally };
    if (s.join && !camp.joined.includes(s.join)) {
      const ok = (!s.cond || s.cond(ctx)) && (!s.potion || camp.potions > 0) && (!s.amulet || camp.amulet);
      if (ok) { if (s.potion) camp.potions--; addLeader(s.join); lines.push(T.joins(KINDS[s.join].short)); } else lines.push(T.quest_failed(KINDS[s.join].short, s.quest));
    }
    if (first && !s.side) lines.push(T.hero_points(1, gainPoints(1)));
    if (first && s.boss) lines.push(T.slots_now(cp_slots()));
    if (first) camp.journal.push(s.name + ': ' + (s.lines || [''])[(s.lines || ['']).length - 1]);
  } else {
    const drop = Math.floor(camp.crowns * 0.2);
    camp.crowns -= drop; camp.dropped[s.id] = (camp.dropped[s.id] || 0) + drop;
    lines.push(T.camp_lost(s.name, drop));
  }
  fillWeapon(state.kills); saveHero(); saveCamp();
  campNote = lines;
}
companyEnd = (orig => won => { orig(won); if (camp && state.stop) campaignEnd(won); })(companyEnd);
companyTick = (orig => dt => { orig(dt); if (state.lantern) for (const e of state.enemies) e.revealT = Math.max(e.revealT || 0, state.t + 0.5); if (state.stop) { const s = stopById(state.stop), tip = s && s.teach && state.phase === 'wave' && state.waveT < 0.1 && TIPS[s.teach][state.wave - 1]; if (tip) say(tip, 4); } })(companyTick);
resumeBattle = (orig => () => { const ok = orig(); if (ok && state.stop && camp) { const s = stopById(state.stop); state.waves = stopWaves(s, MAPS.find(m => m.id === s.map)); campStop = s.id; } return ok; })(resumeBattle);
function hunt(r) { const boss = STOPS.find(s => s.region === r && s.boss); campStop = null; fitSquad(); testSquad = SQUAD; shopTab = pickedClasses()[0] || 'martial'; startMap(MAPS.findIndex(m => m.id === boss.map)); state.waves = state.waves.slice(0, 15); state.huntRegion = r; scene = 'play'; }
companyEnd = (orig => won => { orig(won); if (camp && state.huntRegion && !state.paid) { state.paid = true; if (won) { const pay = 30 + state.huntRegion * 10; camp.hunts = (camp.hunts || 0) + 1; camp.crowns += pay; fillWeapon(state.kills); campNote = [T.hunt_won(pay), T.hero_points(1, gainPoints(1))]; saveHero(); saveCamp(); } else campNote = [T.hunt_lost]; } })(companyEnd);
