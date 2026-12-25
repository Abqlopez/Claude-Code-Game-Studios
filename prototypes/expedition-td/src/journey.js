// PROTOTYPE - NOT FOR PRODUCTION
const SAVE_KEY = 'expedition-td-journey-v3';
const CLICK_SCENES = new Set(['play', 'maps', 'title', 'journey', 'squad', 'hero', 'note', 'end']);
let J = null, note = null, squadPick = [], titleSel = 0, confirmNew = false, heroBack = 'journey';

function newJourney() {
  J = { node: 'start', path: ['start'], results: {}, target: null,
    roster: [{ pid: 'mara', injured: 0, dead: false }, { pid: 'bram', injured: 0, dead: false }],
    supplies: 0, points: 0, perks: { sharp: 0, hardy: 0, quick: 0, veteran: 0 }, owned: { crossbow: true, leather: true },
    loadout: { weapon: 'crossbow', armor: 'leather' }, allies: [], won: 0, fought: 0, bonds: {}, over: false, victory: false };
  Object.assign(loadout, J.loadout); saveJ();
}
// Save and load: the browser's local storage. Without it the journey still plays; it just cannot resume.
function saveJ() { if (!J) return; J.loadout = { ...loadout }; try { localStorage.setItem(SAVE_KEY, JSON.stringify(J)); } catch (e) { /* no storage */ } }
function loadJ() { try { const s = localStorage.getItem(SAVE_KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
function clearJ() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* no storage */ } }
const person = pid => J.roster.find(r => r.pid === pid);
const slots = (won = J.won) => Math.min(tune.squad_max, tune.squad_start + Math.floor(won / 2));
const perkLv = id => (state && state.mode === 'journey' && J) ? J.perks[id] : 0;
const cdMul = () => 1 - 0.15 * perkLv('quick');
const bondKey = (a, b) => [a, b].sort().join('|');
function bondLevel(a, b) { if (!J || !a || !b) return 1; return Math.min(3, 1 + Math.floor((J.bonds[bondKey(a, b)] || 0) / 2)); }
function bondMul(u, name) { // 0 without the bond; 1, 1.5 or 2 by bond level in a journey
  const b = (u.bonds || []).find(x => x.name === name);
  if (!b) return 0;
  return state.mode === 'journey' ? 1 + 0.5 * (bondLevel(u.pid, b.partner.pid) - 1) : 1;
}
function perkText(n) {
  const p = n.perk || {}, out = [];
  if (p.recruit) out.push(T.joins(PEOPLE[p.recruit].name));
  if (p.shop) out.push(T.shop);
  if (p.rest) out.push(T.rest);
  return n.final ? T.the_last_stand : out.join(', ');
}
function goNode(id) {
  const n = NODE(id);
  if (n.type === 'camp') {
    J.node = id; J.path.push(id);
    const lines = [T.the_crew_rests_by_the];
    for (const r of J.roster) if (!r.dead && r.injured > 0) { r.injured = 0; lines.push(T.s_wounds_heal(PEOPLE[r.pid].name)); }
    if (lines.length === 1) lines.push(T.nobody_is_hurt_spirits_are);
    saveJ(); showNote(n.name, lines, []); return;
  }
  squadPick = J.roster.filter(r => !r.dead && r.injured === 0).slice(0, slots()).map(r => r.pid);
  J.target = id; scene = 'squad';
}
function startJourneyBattle() {
  const n = NODE(J.target);
  loadMap(n.map); reset();
  state.mode = 'journey'; state.squad = squadPick.slice(); state.node = n;
  const span = Math.min(tune.journey_waves, M.waves.length);
  const off = n.final ? M.waves.length - span : Math.min(J.fought, M.waves.length - span); // later battles start further in
  state.waveOffset = off; state.waves = M.waves.slice(off, off + span).map(w => Object.assign({}, w, { groups: w.groups.filter(g => g.kind !== 'greymane') })); // no wolves in the Journey until Step 8
  state.gold += J.allies.length * tune.ally_gold;
  state.mcLevel = 1 + 2 * J.perks.veteran;
  scene = 'play';
  say(T.hold_for_waves(n.name, span, J.allies.length ? T.allies_send_gold(J.allies.length * tune.ally_gold) : ''), 4);
}
function finishJourneyBattle(won) {
  const n = state.node, lines = [], shop = [];
  J.fought++; J.node = n.id; J.path.push(n.id); J.results[n.id] = won ? 'saved' : 'lost';
  for (const u of state.units) if (u.down > 0 && u.pid && !state.outcomes[u.pid]) state.outcomes[u.pid] = 'injured';
  const hurt = [];
  for (const pid of state.squad) {
    const r = person(pid), o = state.outcomes[pid];
    if (o === 'dead') { r.dead = true; hurt.push(T.died_at(PEOPLE[pid].name, n.name)); }
    else if (o === 'injured') { r.injured = tune.injury_battles; hurt.push(T.was_hurt_sits_out_the(PEOPLE[pid].name, tune.injury_battles > 1 ? T.n_battles(tune.injury_battles) : T.battle_one)); }
  }
  for (const r of J.roster) if (!r.dead && !state.squad.includes(r.pid) && r.injured > 0) r.injured--;
  const seen = new Set(), bondLines = []; // bonds grow between people who ended the battle side by side
  for (const u of state.units) for (const b of u.bonds || []) {
    if (!u.pid || !b.partner.pid) continue;
    const k = bondKey(u.pid, b.partner.pid); if (seen.has(k)) continue; seen.add(k);
    const before = bondLevel(u.pid, b.partner.pid); J.bonds[k] = (J.bonds[k] || 0) + 1;
    const after = bondLevel(u.pid, b.partner.pid);
    bondLines.push(after > before ? T.and_grew_to_level(PEOPLE[u.pid].name, PEOPLE[b.partner.pid].name, b.name, after)
      : T.and_grow_closer(PEOPLE[u.pid].name, PEOPLE[b.partner.pid].name, b.name));
  }
  if (won) {
    const before = slots();
    J.won++; J.points++;
    const sup = tune.win_supplies + Math.floor(state.gate / 2); J.supplies += sup;
    lines.push(T.is_saved(n.name), T.supplies_and_1_hero_skill(sup));
    if (!n.final) { J.allies.push(n.id); lines.push(T.is_now_an_ally_gold(n.name, tune.ally_gold)); }
    const p = n.perk || {};
    if (p.recruit && !person(p.recruit)) { J.roster.push({ pid: p.recruit, injured: 0, dead: false }); lines.push(T.joins_you(PEOPLE[p.recruit].name, KINDS[PEOPLE[p.recruit].kind].name)); }
    if (p.rest) { for (const r of J.roster) if (!r.dead) r.injured = 0; lines.push(T.they_give_you_beds_every); }
    if (p.shop) shop.push(...p.shop, 'medic');
    if (slots() > before) lines.push(T.your_squad_grows_companions_per(slots()));
  } else {
    J.supplies += tune.loss_supplies;
    lines.push(T.fell_at(n.name), T.the_survivors_fall_back_supplies(tune.loss_supplies));
  }
  lines.push(...hurt, ...bondLines);
  if (n.final) { J.over = true; J.victory = won; }
  saveJ();
  showNote(won ? T.victory : T.defeat, lines, shop);
}
function showNote(title, lines, shop) { note = { title, lines, shop }; scene = 'note'; }
function buy(item) {
  const it = SHOP_ITEMS[item], c = it.cost();
  if (item === 'medic') {
    const r = J.roster.find(x => !x.dead && x.injured > 0);
    if (!r || J.supplies < c) { sfx.deny(); return; }
    J.supplies -= c; r.injured = 0; sfx.up(); saveJ(); return;
  }
  if (J.owned[item] || J.supplies < c) { sfx.deny(); return; }
  J.supplies -= c; J.owned[item] = true; sfx.level(); saveJ();
}
function heroPerk(i) {
  const p = PERKS[i];
  if (!p || J.points <= 0 || J.perks[p.id] >= p.max) { sfx.deny(); return; }
  J.points--; J.perks[p.id]++; sfx.level(); saveJ();
}
function cycleGear(kind) { // only gear you own
  const pool = kind === 'weapon' ? WEAPONS : ARMORS, key = kind === 'weapon' ? 'weapon' : 'armor';
  const ks = Object.keys(pool).filter(g => J.owned[g]);
  loadout[key] = ks[(ks.indexOf(loadout[key]) + 1) % ks.length]; sfx.place(); saveJ();
}
function titleItems() {
  const s = loadJ(), out = [];
  if (s && !s.over) out.push({ id: 'continue', label: T.continue_journey_won_fought(s.won, s.fought) });
  out.push({ id: 'new', label: confirmNew ? T.new_journey_enter_again_to : T.new_journey });
  out.push({ id: 'skirmish', label: T.skirmish_any_map_any_people });
  return out;
}
const titleRect = i => ({ x: W / 2 - 260, y: 300 + i * 56, w: 520, h: 46 });
function titleAction(id) {
  if (id === 'continue') { J = loadJ(); Object.assign(loadout, J.loadout); confirmNew = false; scene = 'journey'; return; }
  if (id === 'new') {
    const s = loadJ();
    if (s && !s.over && !confirmNew) { confirmNew = true; return; }
    confirmNew = false; newJourney(); scene = 'journey'; return;
  }
  confirmNew = false; scene = 'maps';
}
const squadRect = i => ({ x: 70 + (i % 4) * 290, y: 170 + Math.floor(i / 4) * 160, w: 270, h: 140 });
const noteShopRect = i => ({ x: W / 2 - 300, y: 470 + i * 44, w: 600, h: 38 });
const perkRect = i => ({ x: 120, y: 200 + i * 80, w: 480, h: 66 });

function drawNodeIcon(n, x, y) {
  if (n.type === 'camp') { poly([[x - 14, y + 10], [x, y - 14], [x + 14, y + 10]], '#d8b070'); line(x, y - 14, x, y + 10, '#5a3a20', 2); }
  else if (n.type === 'start') { line(x - 6, y + 12, x - 6, y - 14, '#5a3a20', 3); poly([[x - 6, y - 14], [x + 12, y - 8], [x - 6, y - 2]], '#c83a2a'); }
  else if (n.final) { poly([[x - 12, y + 12], [x + 12, y + 12], [x + 12, y - 8], [x - 12, y - 8]], '#9a9080'); for (let i = 0; i < 3; i++) poly([[x - 12 + i * 9, y - 8], [x - 6 + i * 9, y - 8], [x - 6 + i * 9, y - 14], [x - 12 + i * 9, y - 14]], '#9a9080'); }
  else { line(x - 11, y - 11, x + 11, y + 11, '#e8e0d0', 3); line(x + 11, y - 11, x - 11, y + 11, '#e8e0d0', 3); line(x - 13, y + 6, x - 6, y + 13, '#c9a46a', 3); line(x + 13, y + 6, x + 6, y + 13, '#c9a46a', 3); }
}
function drawJourney() {
  clear('#241d14');
  ctx.fillStyle = '#2f2619'; ctx.fillRect(30, 70, W - 60, 470);
  text(T.the_long_road, 40, 36, 30, '#ffe2a0', 'left', true);
  text(T.supplies_skill_points_allies_won(J.supplies, J.points, J.allies.length, J.won, J.fought, slots()), W - 40, 36, 17, '#d8c49a', 'right');
  const next = NODE(J.node).next;
  for (const n of NODES) for (const id of n.next) { // roads between places; the road travelled is gold
    const a = nodeXY(n), b = nodeXY(NODE(id)), walked = J.path.includes(n.id) && J.path.includes(id);
    ctx.strokeStyle = walked ? '#d9b54a' : '#5a4a32'; ctx.lineWidth = walked ? 5 : 3; ctx.setLineDash(walked ? [] : [8, 8]);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.setLineDash([]);
  }
  for (const n of NODES) {
    const { x, y } = nodeXY(n), res = J.results[n.id], here = J.node === n.id, can = next.includes(n.id);
    const fill = res === 'saved' ? '#4f7a34' : res === 'lost' ? '#6a3024' : J.path.includes(n.id) ? '#5a4a32' : '#3a2f20';
    circ(x, y, 30, fill, can ? '#ffffff' : '#8a7a5a', can ? 3 : 2);
    if (can) { ctx.strokeStyle = `rgba(255,255,255,${0.4 + 0.4 * Math.sin(clock.now() * 4)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 38, 0, 7); ctx.stroke(); }
    if (here) { ctx.strokeStyle = '#ffd75a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, 34, 0, 7); ctx.stroke(); }
    drawNodeIcon(n, x, y);
    text(n.name, x, y + 50, 15, '#fff4d8', 'center', true);
    if (n.type === 'battle') text(MAPS[n.map].name, x, y + 69, 13, '#c9b48a');
    const pk = perkText(n); if (pk) text(pk, x, y + 86, 13, res === 'saved' ? '#9ad08a' : '#bff0a0');
    if (res) text(res === 'saved' ? T.ally : T.fell, x, y - 44, 13, res === 'saved' ? '#9ad08a' : '#ff9a8a', 'center', true);
    if (can) text(T.key_2(next.indexOf(n.id) + 1), x, y - 44, 13, '#ffffff', 'center', true);
  }
  // the crew
  text(T.crew, 40, 562, 18, '#ffe2a0', 'left', true);
  const crew = [{ hero: true }, ...J.roster];
  crew.forEach((r, i) => {
    const x = 40 + i * 172, y = 578;
    ctx.fillStyle = r.dead ? '#2a1a16' : '#3a2f20'; ctx.fillRect(x, y, 164, 100);
    ctx.strokeStyle = '#6a5a3a'; ctx.lineWidth = 2; ctx.strokeRect(x, y, 164, 100);
    if (r.hero) {
      drawPerson('mc', x + 140, y + 86, 1, 0, { scale: 0.8, weapon: loadout.weapon, plate: loadout.armor === 'plate' });
      text(T.hero, x + 10, y + 18, 15, '#9ee7ff', 'left', true);
      text(`${WEAPONS[loadout.weapon].name}, ${ARMORS[loadout.armor]}`, x + 10, y + 40, 13, '#c9b48a', 'left');
      text(PERKS.filter(p => J.perks[p.id]).map(p => p.name + ' ' + J.perks[p.id]).join(', ') || T.no_perks_yet, x + 10, y + 60, 13, '#c9b48a', 'left');
      text(T.h_hero, x + 10, y + 82, 13, '#ffd75a', 'left', true);
      return;
    }
    const P = PEOPLE[r.pid];
    ctx.globalAlpha = r.dead ? 0.35 : 1; drawPerson(P.kind, x + 140, y + 86, 1, 0, { scale: 0.8 }); ctx.globalAlpha = 1;
    text(P.name, x + 10, y + 18, 15, r.dead ? '#8a7a6a' : '#fff4d8', 'left', true);
    text(KINDS[P.kind].name, x + 10, y + 40, 13, '#c9b48a', 'left');
    text(r.dead ? T.fallen : r.injured ? T.hurt_sits_out(r.injured) : T.ready, x + 10, y + 60, 13, r.dead ? '#ff8a7a' : r.injured ? '#ffb070' : '#9ad08a', 'left');
    const bonds = Object.entries(J.bonds).filter(([k]) => k.split('|').includes(r.pid)).map(([k]) => { const o = k.split('|').find(q => q !== r.pid); return T.lv_3(PEOPLE[o].name, bondLevel(r.pid, o)); });
    if (bonds.length) text(T.bond + bonds.join(', '), x + 10, y + 82, 13, '#ffd75a', 'left');
  });
  text(J.node === 'greywall' ? '' : T.choose_where_to_go_next, W / 2, 708, 14, '#d8c8a8');
}
function drawSquad() {
  const n = NODE(J.target);
  clear('#241d14');
  text(T.who_rides_to(n.name), W / 2, 60, 36, '#ffe2a0', 'center', true);
  text(`${MAPS[n.map].name}  ·  ${MAPS[n.map].blurb[0]}  ·  ${MAPS[n.map].blurb[1]}`, W / 2, 100, 17, '#d8c8a8');
  text(T.pick_up_to_companions_picked(slots(), squadPick.length), W / 2, 132, 17, '#bff0a0');
  J.roster.filter(r => !r.dead).forEach((r, i) => {
    const R = squadRect(i), P = PEOPLE[r.pid], on = squadPick.includes(r.pid), ok = r.injured === 0;
    ctx.fillStyle = on ? '#4a3a22' : '#2e261c'; ctx.fillRect(R.x, R.y, R.w, R.h);
    ctx.strokeStyle = on ? '#ffd75a' : '#6a5a3a'; ctx.lineWidth = on ? 4 : 2; ctx.strokeRect(R.x, R.y, R.w, R.h);
    ctx.globalAlpha = ok ? 1 : 0.4; drawPerson(P.kind, R.x + R.w - 40, R.y + 110, 1, clock.now()); ctx.globalAlpha = 1;
    text(`${i + 1}  ${P.name}`, R.x + 14, R.y + 24, 20, ok ? '#fff4d8' : '#8a7a6a', 'left', true);
    text(`${KINDS[P.kind].name} · ${KINDS[P.kind].role}`, R.x + 14, R.y + 52, 14, '#c9b48a', 'left');
    text(ok ? (on ? T.coming : T.stays_at_camp) : T.hurt_sits_this_one_out, R.x + 14, R.y + 78, 14, ok ? (on ? '#9ad08a' : '#a89880') : '#ffb070', 'left');
    const b = J.roster.filter(o => o !== r && !o.dead && J.bonds[bondKey(r.pid, o.pid)]).map(o => T.lv_3(PEOPLE[o.pid].name, bondLevel(r.pid, o.pid)));
    if (b.length) text(T.bond + b.join(', '), R.x + 14, R.y + 104, 13, '#ffd75a', 'left');
  });
  text(T.number_keys_or_click_to, W / 2, 690, 18, '#fff');
}
function drawNote() {
  clear('#241d14');
  text(note.title, W / 2, 70, 44, note.title === 'Defeat' ? '#ffb0a0' : '#ffe2a0', 'center', true);
  note.lines.forEach((l, i) => text(l, W / 2, 140 + i * 30, 18, i === 0 ? '#fff4d8' : '#d8c8a8', 'center', i === 0));
  if (note.shop.length) {
    text(T.shop_supplies(J.supplies), W / 2, 448, 18, '#ffd75a', 'center', true);
    note.shop.forEach((it, i) => {
      const R = noteShopRect(i), S = SHOP_ITEMS[it], owned = it !== 'medic' && J.owned[it];
      const can = !owned && J.supplies >= S.cost() && (it !== 'medic' || J.roster.some(r => !r.dead && r.injured > 0));
      panelBox(R, can, false);
      text(`${i + 1}  ${S.name}`, R.x + 14, R.y + 19, 16, can ? '#fff4d8' : '#a89880', 'left', true);
      text(owned ? T.owned : T.supplies(S.cost()), R.x + R.w - 14, R.y + 19, 15, owned ? '#9ad08a' : '#ffd75a', 'right');
    });
  }
  text(J.over ? T.enter_see_how_the_journey : T.enter_back_to_the_road, W / 2, 690, 20, '#fff', 'center', true);
}
function drawHero() {
  clear('#241d14');
  text(T.your_hero, W / 2, 60, 40, '#ffe2a0', 'center', true);
  text(T.skill_points_one_per_battle(J.points, J.supplies), W / 2, 110, 18, '#d8c8a8');
  text(T.skills_permanent, 120, 170, 20, '#ffd75a', 'left', true);
  PERKS.forEach((p, i) => {
    const R = perkRect(i), lv = J.perks[p.id], can = J.points > 0 && lv < p.max;
    panelBox(R, can, false);
    text(`${i + 1}  ${p.name}`, R.x + 14, R.y + 22, 18, '#fff4d8', 'left', true);
    text(p.what, R.x + 14, R.y + 46, 15, '#c9b48a', 'left');
    for (let k = 0; k < p.max; k++) circ(R.x + R.w - 30 - k * 24, R.y + 33, 8, k < lv ? '#ffd75a' : '#3a2f20', '#c9a46a', 2);
  });
  text(T.gear_kept_between_battles, 720, 170, 20, '#ffd75a', 'left', true);
  drawPerson('mc', 900, 420, 1, clock.now(), { scale: 2, weapon: loadout.weapon, plate: loadout.armor === 'plate' });
  text(T.g_weapon_w(WEAPONS[loadout.weapon].name, WEAPONS[loadout.weapon].skill), 720, 470, 17, '#9ee7ff', 'left', true);
  text(T.r_armor(ARMORS[loadout.armor]), 720, 500, 17, '#9ee7ff', 'left', true);
  text(T.owned_2 + [...Object.keys(WEAPONS), ...Object.keys(ARMORS)].filter(g => J.owned[g]).map(g => WEAPONS[g] ? WEAPONS[g].name : ARMORS[g]).join(', '), 720, 530, 15, '#c9b48a', 'left');
  text(T.more_gear_is_sold_in, 720, 556, 15, '#a89880', 'left');
  text(T.n1_4_or_click_learn, W / 2, 690, 18, '#fff');
}
function drawEnd() {
  clear('#241d14');
  text(J.victory ? T.greywall_stands_the_journey_is : T.greywall_fell_the_journey_ends, W / 2, 140, 38, J.victory ? '#ffe2a0' : '#ffb0a0', 'center', true);
  const fallen = J.roster.filter(r => r.dead).map(r => PEOPLE[r.pid].name);
  const lines = [T.battles_won_of(J.won, J.fought), T.settlements_saved(J.allies.length), T.crew_2(J.roster.filter(r => !r.dead).map(r => PEOPLE[r.pid].name).join(', ') || T.only_the_hero),
    fallen.length ? T.remembered(fallen.join(', ')) : T.nobody_was_lost];
  lines.forEach((l, i) => text(l, W / 2, 240 + i * 40, 22, '#f2ead2'));
  text(T.enter_back_to_the_title, W / 2, 600, 24, '#fff', 'center', true);
}
