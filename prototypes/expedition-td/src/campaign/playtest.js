// PROTOTYPE - NOT FOR PRODUCTION
// ---- Fixes from the first full playtest: economy, caps, points, quests, joins, aim, shop ---
// 1, 2: less gold coming in, followers and their upgrades cost more
for (const k in KINDS) if (KINDS[k].follower) tune['cost_' + k] = Math.round(tune['cost_' + k] * 1.6 / 10) * 10;
tune.follower_up_mul = 0.8; tune.wave_clear_base = 55; tune.wave_clear_per_wave = 10; WAVE_N.gold = 500;
killEnemy = (orig => e => { const g = state.gold; orig(e); if (camp && state.gold > g) state.gold = g + (state.gold - g) * 0.7; })(killEnemy);
// 3: the Knight's Champion line holds less and shoves less
Object.assign(NUM.knight_stats, { targets_b4: 3, range_b4: 1.1, dmg_b: 0.28 }); NUM.knightAttack.d = 12;
// 4: how far anyone can climb depends on how far the road has gone
const regionNow = () => { if (!camp || state && state.mode === 'journey') return 6; const s = stopById(state && state.stop) || nextMain(); return s ? Math.floor(s.region) : 6; };
const tierCap = () => [2, 2, 3, 4, 5, 5, 5][regionNow()];
canUp = (orig => (u, p) => orig(u, p) && tierOf(u, p) < tierCap())(canUp);
canUpLeader = (orig => (u, p) => orig(u, p) && tierOf(u, p) < tierCap())(canUpLeader);
capReason = (orig => (u, p) => camp && tierOf(u, p) >= tierCap() && tierCap() < (isLeader(u.kind) ? 5 : 4) ? 'Later in the journey' : orig(u, p))(capReason);
addXp = (orig => x => { HERO.maxLevel = [8, 8, 12, 16, 20, 20, 20][regionNow()]; orig(x); })(addXp);
// 13: the first great beast is a fight, not a wall
spawn = (orig => (kind, ri = 0) => { const e = orig(kind, ri); if (e && camp && (kind === 'greyback' || kind === 'scorched') && regionNow() === 1) { e.maxhp *= 0.55; e.hp = e.maxhp; } return e; })(spawn);
// 14: stat points are given as points (they were being given as 1 experience each)
function grantPoints(n) { hero.level += n; hero.points += n; saveHero(); return n; }
enterCamp = (orig => fresh => {
  orig(fresh);
  if (!camp.pointsPaid) { camp.pointsPaid = true; const n = STOPS.reduce((a, s) => a + (camp.done[s.id] ? (s.side ? 1 : 3) : 0), 0); if (n) { grantPoints(n); campNote = [`${n} stat points from battles you already won.`]; } saveCamp(); }
})(enterCamp);
// 7: a personal quest is three battles, with a regular battle beside them in between
const questStep = k => (camp.qstep || {})[k] || 0;
const QUEST_WAVES = [6, 9, 12];
questReady = k => !!(QUESTS[k] && camp.joined.includes(k) && !company.gone[k] && !unavailable(k) && !questDone(k) && !camp.done.climb && ((camp.fought || {})[k] || 0) >= ((camp.qneed || {})[k] || 1) && (k !== 'wilhelmina' || camp.done.warden));
startQuest = k => { const l = QUESTS[k][2], n = questStep(k); story([`${QUESTS[k][0]}: part ${n + 1} of 3`, ...(n === 0 ? l.slice(0, 1) : n === 1 ? l.slice(1, 2) : l.length > 2 ? l.slice(2) : ['This is where it ends.'])], () => playQuest(k)); };
resumeBattle = (orig => () => { const ok = orig(); if (ok && camp && state.quest) state.waves = state.waves.slice(0, QUEST_WAVES[questStep(state.quest)]); return ok; })(resumeBattle);
// (trimmed once the battle is on screen: some quests open with a search first)
companyTick = (orig => dt => { if (camp && state.quest) { const n = QUEST_WAVES[questStep(state.quest)]; if (state.waves.length > n) state.waves = state.waves.slice(0, n); } orig(dt); })(companyTick);
startWave = (orig => () => { if (camp && state.quest) state.waves = state.waves.slice(0, QUEST_WAVES[questStep(state.quest)]); orig(); })(startWave);
questOver = (orig => won => {
  const k = state.quest, [name, , , , rule] = QUESTS[k], t = state.tally || {}, n = questStep(k);
  const ok = won && (rule !== 'standing' || !state.lucianDown) && (rule !== 'nodown' || !t.any) && (rule !== 'gate' || state.gate >= 50);
  if (!ok || n >= 2) return orig(won);
  camp.qstep = camp.qstep || {}; camp.qneed = camp.qneed || {}; camp.qstep[k] = n + 1; camp.qneed[k] = ((camp.fought || {})[k] || 0) + 1;
  campNote = [`${name}: part ${n + 1} of 3 done.`, `Win a regular battle with ${KINDS[k].short} to go on.`]; saveCamp();
})(questOver);
// 5: nobody just joins. They say why first. (Draft lines: rewrite them in your own words.)
const JOIN = {
  ryo: ['"I left this village so it would be safe from me."', 'You: "And did that make it safe?"', '"No. So I will walk beside you, and be here when it matters."'],
  hask: ['"You walk loud, and you would be dead in a week."', 'You: "Then come with me."', '"I lost something out there. I want to see it once more. That is why."'],
  cassia: ['"You outshot me. Nobody does that twice."', 'You: "Are you joining us or robbing us?"', '"I owe people. Your road goes past most of them."'],
  brynja: ['"You spoke for me when the council would not."', 'You: "You owe me nothing."', '"I know. That is why I am coming."'],
  lucian: ['"I watched one road for years, and still missed what came up it."', 'You: "We could use your ears."', '"Then I will keep watch for people who are moving."'],
  everdean: ['"You brought back the other half. Nobody ever came back for me."', 'You: "Where will you go now?"', '"Where you go. So does Marigold."'],
  aldous: ['"I drop things. Towers. People."', 'You: "You held that one up."', '"Once. I want to learn to hold on. Do not let me hide up here again."'],
  morwenna: ['"You helped that child and asked me nothing."', 'You: "Would you have told me?"', '"Someday. I will walk with you until that day."'],
  octavia: ['"A bridge I built fell with people on it."', 'You: "This one held."', '"Then let me build the next one for somebody who is going somewhere."'],
  kestrane: ['"The machine said my name. I need to know why."', 'You: "Our map goes where the answers are."', '"Then I am coming. I will bring spare parts."'],
  rosalind: ['"Benedict says you keep promises."', 'You: "Who is Benedict?"', '"Someone I lost. I cannot keep hugging a box. Take me somewhere."'],
  ottoline: ['"You saved a hive when you could have saved yourself the trouble."', 'You: "Bees matter."', '"Yes. Something is making them sick, and it is out on your road."'],
  osric: ['"You spared me when I did not know my own name."', 'You: "Do you know it now?"', '"Some days. Say it when I forget, and I will keep you alive."'],
  wilhelmina: ['"My god told me to warn you. Then it went quiet."', 'You: "What if it stays quiet?"', '"Then I will have to look for myself. With you."'],
};
const joinLines = k => JOIN[k].map(l => l.startsWith('You: ') ? l : `${KINDS[k].short}: ${l}`);
addLeader = (orig => k => { const had = camp.joined.includes(k); orig(k); if (!had && JOIN[k]) (camp.meet = camp.meet || []).push(k); })(addLeader);
let meeting = null;
function startMeet() { const k = camp.meet[0]; meeting = { k, lines: joinLines(k), i: 0 }; scene = 'meet'; }
function meetStep() {
  const click = clicks.shift(); clicks.length = 0;
  if (!click && !pressed('Enter') && !pressed('Space') && !pressed('Escape')) return;
  if (!pressed('Escape') && ++meeting.i < meeting.lines.length) return;
  camp.meet.shift(); meeting = null; saveCamp(); scene = 'campfire';
}
function meetDraw() {
  if (!meeting) return;
  duskSky(); const t = clock.now(), k = meeting.k;
  drawPerson('mc', 440, 520, 1, t, { scale: 2.2, hero }); drawPerson(k, 840, 520, -1, t, { scale: 2.2 });
  text(`${KINDS[k].short} is joining you`, W / 2, 90, 34, '#ffe2a0', 'center', true);
  const line = meeting.lines[meeting.i];
  speechBubble({ x: line.startsWith('You: ') ? 440 : 840, y: 520, up: 140 }, line);
  text('click to go on', W / 2, H - 30, 14, '#f2ead2', 'center');
}
scenes.meet = { update() { meetStep(); }, draw() { meetDraw(); } };
for (const id of ['route', 'campfire']) scenes[id].update = (orig => dt => { if (camp && camp.meet && camp.meet.length && !(id === 'route' && camp.flags.prologue === 'done' && camp.done.road && !camp.flags.tour)) return startMeet(); orig(dt); })(scenes[id].update);
// 11: who each of your people goes for. Click someone, then the button (or T).
const AIMS = [['', 'First in range'], ['front', 'Closest to gate'], ['strong', 'Strongest'], ['weak', 'Weakest'], ['near', 'Nearest']];
function aimSort(u, foes) {
  const by = { front: (a, b) => b.d - a.d, strong: (a, b) => b.hp - a.hp, weak: (a, b) => a.hp - b.hp, near: (a, b) => Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(b.x - u.x, b.y - u.y) }[u.aim];
  if (by) foes.sort(by);
}
const cycleAim = u => { u.aim = AIMS[(AIMS.findIndex(a => a[0] === (u.aim || '')) + 1) % AIMS.length][0]; };
scenes.play.update = (orig => dt => { if (pressed('KeyT') && state.selected) cycleAim(state.selected); orig(dt); })(scenes.play.update);
// 8: your own tent: stats, outfits, looks
let heroTabs = null;
openHero = (orig => (back, mode) => {
  orig(back);
  heroTabs = mode === 'tent' ? ['stats', 'outfits'] : mode === 'smith' ? ['weapons', 'echoes', 'armor', 'charms'] : null;
  if (heroTabs) heroTab = heroTabs[0];
})(openHero);
T.tabs.outfits = 'Outfits';
function drawOutfits() {
  drawPerson('mc', 900, 500, 1, clock.now(), { scale: 4, hero });
  text('Outfits you have earned (finish a leader\'s quest to get theirs)', 60, 160, 15, '#c9b48a', 'left');
  [null, ...outfitsOwned()].forEach((k, i) => btn(60 + (i % 3) * 210, 180 + Math.floor(i / 3) * 52, 200, 44, k ? KINDS[k].short : 'Your own', () => { if (k) hero.outfit = k; else delete hero.outfit; saveHero(); }, { hot: (hero.outfit || null) === k }));
  text('Cloak color', 60, 462, 15, '#c9b48a', 'left');
  LOOKS.color.forEach((c, i) => { btn(60 + i * 70, 476, 60, 44, '', () => { hero.look.color = i; saveHero(); }, { hot: hero.look.color === i }); circ(90 + i * 70, 498, 12, c, '#c9a46a', 2); });
  btn(60, 540, 200, 44, hero.look.helmet ? 'Helmet: hidden' : 'Helmet: shown', () => { hero.look.helmet = hero.look.helmet ? 0 : 1; saveHero(); });
}
// 15: a shop that says what you are buying: who it suits, its numbers, its price
const STAT_CLASS = { might: 'Martial', finesse: 'Ranger', arcana: 'Arcane', devotion: 'Wildborn', artifice: 'Engineer' };
let shopPick = null;
function sheetWith(change) { const keepW = hero.weapon, keepA = hero.armor, keepC = hero.acc; Object.assign(hero, change); const st = baseHeroSheet(); hero.weapon = keepW; hero.armor = keepA; hero.acc = keepC; return st; }
const diff = (a, b, d = 0) => { const n = +(a - b).toFixed(d); return n ? `   (${n > 0 ? '+' : ''}${n})` : ''; };
function wrapText(s, x, y, width, size, color) { ctx.font = `${size}px ${FONT}`; let row = '', n = 0; for (const w of s.split(' ')) { if (ctx.measureText(row + ' ' + w).width > width && row) { text(row, x, y + n++ * (size + 6), size, color, 'left'); row = w; } else row = row ? row + ' ' + w : w; } text(row, x, y + n * (size + 6), size, color, 'left'); }
function shopList(ids, info) {
  if (!ids.includes(shopPick)) shopPick = ids[0];
  pager(ids, 14).forEach((id, i) => {
    const it = info(id);
    btn(60 + (i % 2) * 340, 140 + Math.floor(i / 2) * 68, 330, 60, it.name, () => { shopPick = id; heroNote = ''; }, { hot: shopPick === id, sub: `${it.who}  ·  ${it.state}` });
  });
  const it = info(shopPick), X = 770;
  panelBox({ x: X - 20, y: 134, w: 490, h: 480 }, true, false);
  text(it.name, X, 168, 24, '#ffe2a0', 'left', true);
  text(it.who, X, 196, 15, '#9ee7ff', 'left');
  it.lines.forEach((l, i) => wrapText(l, X, 232 + i * 44, 450, 16, '#f2ead2'));
  it.actions.forEach(([label, act, off], i) => btn(X, 500 + i * 52, 450, 46, label, off ? () => sfx.deny() : act, { off, hot: !off }));
}
const buyLine = (id, price) => [`Buy for ${price} (you have ${wallet()})`, () => buyItem(id, price), wallet() < price];
drawWeaponTab = () => shopList(Object.keys(HWEAPONS), id => {
  const W0 = HWEAPONS[id], have = hero.owned[id], need = missing(W0), lv = weaponLevel(id), price = W0.tier === 0 ? HERO.buyWeapon : 0, on = hero.weapon === id;
  const st = sheetWith({ weapon: id }), now = baseHeroSheet(), acts = [];
  if (have && !on) acts.push([need.length ? 'You cannot use it yet' : 'Equip', () => { hero.weapon = id; saveHero(); }, !!need.length]);
  if (!have && price) acts.push(buyLine(id, price));
  if (have && barFull(id)) acts.push([`Smith it to +${lv + 1} (${HERO.wlvGold[lv]})`, () => { if (pay(HERO.wlvGold[lv])) smithUp(id); }, wallet() < HERO.wlvGold[lv]]);
  if (have && lv >= 3 && !hero.echoes['copy_' + id]) acts.push([`Copy its Echo (${HERO.copyGold})`, () => { if (pay(HERO.copyGold)) { hero.echoes['copy_' + id] = hero.echoes[id] = true; saveHero(); } }, wallet() < HERO.copyGold]);
  return { name: W0.name + (lv ? ' +' + lv : ''), who: `${STAT_CLASS[Object.keys(W0.needs)[0]] || 'Any'} ${TYPE_NAME[W0.type]}`, state: on ? 'Equipped' : have ? 'Owned' : price ? `${price}` : 'Found in the world',
    lines: [`Damage ${st.dmg.toFixed(1)}${diff(st.dmg, now.dmg, 1)}`, `Attacks ${st.rate.toFixed(2)} a second${diff(st.rate, now.rate, 2)}`, `Range ${Math.round(st.range)}${diff(st.range, now.range)}`,
      `Echo: ${ECHOES[id] ? ECHOES[id].name : 'none'}`, need.length ? `Needs ${need.join(', ')}` : 'You meet its needs', !have && !price ? 'Drops from bosses and hidden shops.' : ''], actions: acts };
});
gearGrid = (list, worn, wear, priceOf) => shopList(list, id => {
  const A = HARMOR[id], have = hero.owned[id], need = missing(A), price = priceOf(id), st = sheetWith({ armor: id }), now = baseHeroSheet(), acts = [];
  if (have && !worn(id)) acts.push([need.length ? 'You cannot wear it yet' : 'Wear', () => { wear(id); saveHero(); }, !!need.length]);
  if (!have && price) acts.push(buyLine(id, price));
  return { name: A.name, who: `${CLASSES[A.cls].name} armor`, state: worn(id) ? 'Worn' : have ? 'Owned' : price ? `${price}` : 'Found in the world',
    lines: [`HP ${Math.round(st.maxhp)}${diff(st.maxhp, now.maxhp)}`, `Damage ${st.dmg.toFixed(1)}${diff(st.dmg, now.dmg, 1)}`, `Range ${Math.round(st.range)}${diff(st.range, now.range)}`, `Special: ${A.what}`, need.length ? `Needs ${need.join(', ')}` : 'You meet its needs'], actions: acts };
});
drawCharmTab = () => shopList([...Object.keys(HACC), ...Object.keys(KEEPSAKES)], id => {
  const K = KEEPSAKES[id], C = K || HACC[id], have = hero.owned[id], slot = hero.acc.indexOf(id), price = !K && C[2] === 0 ? HERO.buyAccessory : 0, acts = [];
  if (have && slot >= 0) acts.push(['Take it off', () => { hero.acc[slot] = null; saveHero(); }, false]);
  else if (have) [0, 1].forEach(i => acts.push([`Wear in slot ${i + 1}${hero.acc[i] ? ' (replaces ' + (HACC[hero.acc[i]] || KEEPSAKES[hero.acc[i]])[0] + ')' : ''}`, () => { if (K && hero.acc[1 - i] && KEEPSAKES[hero.acc[1 - i]]) { heroNote = 'Only one keepsake at a time.'; return; } hero.acc[i] = id; saveHero(); }, false]));
  if (!have && price) acts.push(buyLine(id, price));
  return { name: C[0], who: K ? `Keepsake from ${K[2]}` : 'Charm, any class', state: slot >= 0 ? 'Worn' : have ? 'Owned' : price ? `${price}` : K ? 'From their quest' : 'Found in the world', lines: [C[1]], actions: acts };
});
CAMP_SPOTS.push(['tent', 'Your tent', 850, 490]);
rawAct = (orig => () => Object.assign(orig(), { smith: () => openHero('campfire', 'smith'), tent: () => openHero('campfire', 'tent') }))(rawAct);
TOUR.tent = ['Idris: "Your tent. Your stats, your stat points, and whatever you like to wear."', 'Idris: "You earn points by winning new ground. Spend them."'];
campScene = (orig => () => { poly([[800, 490], [850, 420], [900, 490]], '#8a6a44'); poly([[834, 490], [850, 446], [866, 490]], '#3a2a1a'); line(850, 420, 850, 408, '#5a3a20', 3); orig(); })(campScene);
