// PROTOTYPE - NOT FOR PRODUCTION
// ---- Stage 9: the 15 personal quests, Remnants, the ending quests and the five endings -----
// quest: [name, map, lines, choice, rule, learned]. choice: [option A, option B, line A, line B]
const QUESTS = {
  ryo: ['Too Late, Once', 'tide', ['A letter with his old clan seal. The lord knows he is alive.', 'His daughter\'s comb. Her brush. Her shoes by the door.', 'Tonight they come the same way as before.'], ['Leave her katana', 'Keep carrying it', 'He lays it on the grave and stands up lighter.', 'He ties it back on. "She comes with me."'], null, 'He has been protecting people this whole time.'],
  brynja: ['The Same Mark', 'frost', ['The council is about to mark a little girl "Abandoned".', 'Small footprints in the snow. Brynja follows them without a word.'], ['A new mark', 'No mark at all', 'Brynja picks it: "Stays."', '"She does not need one." The council has no answer.'], 'alone', 'She does not have to prove herself to them anymore.'],
  vanguard: ['The Order He Never Gave', 'causeway', ['A Crownless soldier: "They only listen to you, sir."', 'Voss stands very still. Then he picks up his horn.'], ['Forgive Isolde', 'Tell her what she became', '"I left you the worst job. I am sorry."', '"You kept the crown and lost the people."'], null, 'He can be needed again without failing again.'],
  hask: ['Old Branch', 'sunder', ['Roots are growing across the roads.', 'The stag he lost. It is not the creature he knew.'], ['Put it down', 'Let it go', 'One arrow. A long silence.', 'He lowers the bow. "Go on, old friend."'], null, 'Some things cannot go back to how they were.'],
  cassia: ['Paid in Full', 'sunder', ['An old wanted poster. The face on it is hers.', 'This one is for free. No gold from kills.'], ['Tell them who you are', 'Leave without a word', '"I owed you this." Nobody throws anything.', 'She is gone before the thanks.'], 'nogold', 'She cares more than she lets on.'],
  lucian: ['What Do You See?', 'wreckers', ['"Walk me back to my tower."', 'One more watch, in the dark.'], null, 'standing', 'He did not lose that night. Look how many lived.'],
  everdean: ['The Empty House', 'tide', ['Marigold goes quiet. "There is somewhere we need to go."', 'The family is still inside.'], ['Help them rest', 'Walk away', 'The lamps go out one by one, gently.', 'She shuts the door. Marigold says sorry anyway.'], null, 'She can be sorry and still be kind.'],
  aldous: ['Heavier Than Stone', 'causeway', ['Rocks are floating. That magic is not his.', 'His daughter cannot make it stop.'], null, null, 'Leaving did not keep them safe. Being there does.'],
  morwenna: ['The Other End', 'works', ['The thread on her wrist pulls hard.', 'They have her twin.'], ['Cut the thread', 'Keep the thread', '"Go live," he says. She does not know how yet.', 'She keeps it, because she wants to.'], 'nodown', 'The thread can be love and not a duty.'],
  octavia: ['The Second Bridge', 'sunder', ['Her old crew is trapped across a bridge.', 'This time she waits until every one is over.'], null, 'gate', 'One terrible mistake is not all she is.'],
  kestrane: ['Why Me?', 'works', ['The machine points somewhere by itself.', 'Three old doors, and a message from Earth.'], null, null, 'He was picked for being careful, and he is not alone.'],
  rosalind: ['Past Bedtime', 'tide', ['Toys go missing at camp. Benedict is hiding them.', 'Jack will not go back in the box.'], null, null, 'She can keep him and still move forward.'],
  ottoline: ['The Old Queen', 'frost', ['Her humming gets quieter each day.', 'A wild queen lives in that tree. Guard it. Ottoline cannot fight.'], null, 'without', 'It is okay to say she is scared.'],
  osric: ['Say My Name', 'frost', ['Elspeth\'s village sends for help.', '"Osric." The bear stops.'], null, null, 'She is what brings him home.'],
  wilhelmina: ['The Confession', 'verdant', ['Earth\'s warnings, carved under three cities.', 'Nature killed Earth.'], ['Tell Wilhelmina', 'Hide it', 'She asks her god face to face. Nature says yes.', 'She keeps praying. The quest ends here.'], null, 'Faith can survive a hard truth.'],
};
const QUEST_RULE = { battles: 3, waves: 12, trust: 25, boost: 1.05, rule_text: { alone: 'Brynja is the only leader.', nogold: 'No gold from kills.', standing: 'Lucian must never go down.', nodown: 'Nobody goes down.', gate: 'Gate at 50 or more.', without: 'Ottoline sits out.' } };
const REMNANTS = { // boss stop -> remnant
  wolf: { id: 'seasons', at: 'seasons', who: 'vanguard', say: '+10% attack speed. Frost and new leaves in your hair.' },
  lighthouse: { id: 'sky', at: 'watchtower', who: 'lucian', say: '+10% range. Pale eyes that glow.' },
  warden: { id: 'earth', at: 'underruins', who: 'kestrane', say: '+20% health. One arm cracks like stone.' },
  choir: { id: 'life', at: 'hiddenplace', who: 'everdean', say: 'Once a battle you get right back up. Flowers wilt near you.' },
};
const STAT_NEED = { damage: 40, grit: 30, level: 5 };
let questRun = null, remnantNow = null;
const rem = id => (camp.remnant || {})[id];
const countRem = what => ['seasons', 'sky', 'earth', 'life'].filter(id => rem(id) === what).length;
const questDone = k => !!(camp.quests && camp.quests[k]);
const questReady = k => !!(QUESTS[k] && camp.joined.includes(k) && !company.gone[k] && !unavailable(k) && !questDone(k) && !camp.done.climb && ((camp.fought || {})[k] || 0) >= QUEST_RULE.battles && (k !== 'wilhelmina' || camp.done.warden));
const questList = () => Object.keys(QUESTS).filter(questReady);
const keepsakeOf = k => Object.entries(KEEPSAKES).find(([, v]) => v[2] === KINDS[k].name || v[2] === KINDS[k].short);
function startQuest(k) {
  const [, , lines] = QUESTS[k];
  story(lines, () => playQuest(k));
}
function playQuest(k) {
  const [, mapId, , , rule] = QUESTS[k], cls = KINDS[k].cls, keep = Object.assign({}, camp.squad);
  if (rule === 'alone') for (const c of CLASS_ORDER) delete camp.squad[c];
  if (rule === 'without') delete camp.squad[cls]; else { if (!camp.squad[cls] && Object.values(camp.squad).filter(Boolean).length >= cp_slots()) delete camp.squad[CLASS_ORDER.find(c => camp.squad[c])]; camp.squad[cls] = k; }
  classPick = camp.squad; campStop = null; testSquad = SQUAD; shopTab = pickedClasses()[0] || 'martial';
  const i = MAPS.findIndex(m => m.id === mapId); startMap(i);
  state.waves = campaignWaves(Object.assign({}, MAPS[i], { bosses: [] }), { waves: QUEST_RULE.waves }); state.quest = k;
  camp.squad = keep; // the camp squad comes back after the quest
  saveCamp(); scene = 'play';
  if (QUEST_RULE.rule_text[rule]) say(QUEST_RULE.rule_text[rule], 5);
}
function questOver(won) {
  const k = state.quest, [name, , , choice, rule, learned] = QUESTS[k], t = state.tally || {};
  const ok = won && (rule !== 'standing' || !(state.lucianDown)) && (rule !== 'nodown' || !t.any) && (rule !== 'gate' || state.gate >= 50);
  if (!ok) { campNote = [T.quest_retry(name)]; return; }
  questRun = k;
}
function finishQuest(k, pick) {
  const [name, , , choice, , learned] = QUESTS[k];
  camp.quests = camp.quests || {}; camp.quests[k] = pick === 1 ? 'b' : 'a';
  if (k === 'wilhelmina' && pick === 1) camp.quests[k] = 'hidden';
  const lines = [], ks = keepsakeOf(k);
  if (choice) lines.push(choice[2 + pick]);
  if (!(k === 'wilhelmina' && pick === 1)) { lines.push(learned); if (ks) { hero.owned[ks[0]] = true; saveHero(); lines.push(T.got_keepsake(ks[1][0])); } }
  addTrust(k, QUEST_RULE.trust); camp.journal.push(name + ': ' + lines[lines.length - 1]); saveCamp();
  questRun = null; story(lines, () => { scene = 'campfire'; });
}
function drawChoice() {
  buttons = []; clear('#17120c');
  if (!questRun) { scene = 'campfire'; return; }
  const [name, , , choice] = QUESTS[questRun];
  text(name, W / 2, 250, 26, '#ffe2a0', 'center', true);
  if (!choice) { btn(W / 2 - 150, 360, 300, 60, T.go_on, () => finishQuest(questRun, 0), { hot: true }); return; }
  [0, 1].forEach(i => btn(W / 2 - 320 + i * 340, 360, 300, 60, choice[i], () => finishQuest(questRun, i), { hot: true }));
}
// ---- Remnants -----------------------------------------------------------------------------
function drawRemnant() {
  buttons = []; clear('#17120c');
  const r = remnantNow; if (!r) { scene = 'route'; return; }
  text(T.remnant_title(T.remnant_name[r.id]), W / 2, 170, 28, '#ffe2a0', 'center', true);
  text(T.absorb_gets(r.say), W / 2, 240, 17, '#f2ead2', 'center');
  if (camp.joined.includes(r.who) && !company.gone[r.who]) text(T.absorb_costs(KINDS[r.who].short), W / 2, 270, 17, '#ff8a7a', 'center', true);
  text(T.absorb_forever, W / 2, 300, 15, '#ff8a7a', 'center');
  btn(W / 2 - 320, 360, 300, 70, T.keep_it, () => takeRemnant(r, false), { hot: true, sub: T.keep_sub });
  btn(W / 2 + 20, 360, 300, 70, camp.sureAbsorb === r.id ? T.absorb_sure : T.absorb, () => { if (camp.sureAbsorb !== r.id) { camp.sureAbsorb = r.id; return; } takeRemnant(r, true); });
}
function takeRemnant(r, absorb) {
  camp.remnant = camp.remnant || {}; camp.remnant[r.id] = absorb ? 'absorbed' : 'held'; delete camp.sureAbsorb;
  if (absorb) {
    const n = countRem('absorbed');
    if (camp.joined.includes(r.who)) { company.gone[r.who] = 'left'; dropBonds(r.who); fitSquad(); }
    if (n >= 3) for (const k of camp.joined) if (k !== r.who && !company.gone[k] && trustOf(k) < TRUST.full) addTrust(k, -10);
    if (n === 4) grantWorldeater();
  }
  remnantNow = null; saveCamp(); scene = 'route'; afterBattle();
}
// ---- the two hard endings' weapons ----------------------------------------------------------
function makeWeapon(id, name, from) {
  const src = HWEAPONS[from], stat = Object.keys(src.needs || {})[0] || 'might';
  HWEAPONS[id] = weapon(name, src.type, 2, { [stat]: id === 'worldeater' ? STAT_NEED.damage : src.needs ? src.needs[stat] : 0 }, id === 'worldeater' ? { area: 0.08 } : { armor: 0.08 });
  ECHOES[id] = ECHOES[id] || ECHOES[ownEcho(from)]; // keeps the old weapon's Echo
}
function registerEndingWeapons() { if (!camp) return; if (camp.worldeater) makeWeapon('worldeater', 'Worldeater', camp.worldeater); if (camp.godless) makeWeapon('godless', 'Godless', camp.godless); }
function grantWorldeater() { camp.worldeater = hero.weapon; registerEndingWeapons(); hero.owned.worldeater = true; saveHero(); campNote = [T.got_worldeater]; }
const canForge = () => !camp.godless && questDone('octavia') && camp.joined.includes('octavia') && !company.gone.octavia && !countRem('absorbed') && weaponLevel(hero.start) >= STAT_NEED.level;
function forgeGodless() { camp.godless = hero.start; registerEndingWeapons(); hero.owned.godless = true; hero.wlv.godless = hero.wlv[hero.start] || 0; saveHero(); saveCamp(); story(['Octavia builds the fuse into your first weapon.', 'No god ever touched it. It is Godless now.'], () => { scene = 'campfire'; }); }
const damageStat = () => Math.max(...STATS.filter(s => s !== 'grit').map(s => hero.stats[s]));
endingOpen = id => {
  if (id === 'gods') return true;
  if (id === 'ancient') return countRem('returned') === 4;
  if (id === 'change') return countRem('absorbed') === 4 && damageStat() >= STAT_NEED.damage && hero.weapon === 'worldeater' && weaponLevel('worldeater') >= STAT_NEED.level && !!camp.done.trial2;
  if (id === 'nature') return camp.quests && camp.quests.wilhelmina === 'a' && !company.gone.wilhelmina;
  if (id === 'shatter') return !countRem('absorbed') && hero.stats.grit >= STAT_NEED.grit && hero.weapon === 'godless' && !!camp.done.trial1 && !company.gone.octavia;
  return false;
};
Object.assign(ENDINGS, {
  ancient: ['You split the heart four ways.', 'Seasons yawns. Sky clears. Earth closes her cracks. Life and Death lets the dead rest.', 'The world is loud and changing and watched over.', 'THE END: Ancient Ones'],
  change: ['You do not put it down.', 'The heart goes into you, and you feel every road at once.', 'No one asked you to decide what changes next. Now you do.', 'THE END: God of Change'],
  nature: ['Nature waits, small for once.', 'You put the heart in her hands and do not tell her what to do.', 'She holds it a long time.', 'THE END: Nature'],
  shatter: ['You light the fuse Octavia trusted you with.', 'The heart fights back. You hold. It breaks.', 'No gods at all. People look up, and then at each other.', 'THE END: Shatter'],
});
const fuseBattle = () => { const i = MAPS.findIndex(m => m.id === 'hall'); fitSquad(); testSquad = SQUAD; shopTab = pickedClasses()[0] || 'martial'; startMap(i); state.waves = campaignWaves(Object.assign({}, MAPS[i], { bosses: [] }), { waves: 5 }); state.gold *= 3; state.fuse = true; campStop = null; scene = 'play'; };
playEnding = (orig => id => { if (id === 'shatter' && !camp.fused) return story(['You light the fuse. The heart wakes up angry.', 'Hold it off until it breaks.'], fuseBattle); return orig(id); })(playEnding);
// ---- the camp's quest board -----------------------------------------------------------------
function drawQuestBoard() {
  buttons = []; clear('#241d14');
  text(T.quests_title, W / 2, 46, 28, '#ffe2a0', 'center', true);
  const list = questList();
  if (!list.length) text(T.no_quests, W / 2, 120, 16, '#d8c8a8', 'center');
  list.forEach((k, i) => btn(40 + (i % 2) * 610, 72 + Math.floor(i / 2) * 43, 590, 39, '! ' + KINDS[k].short + ': ' + QUESTS[k][0] + (QUESTS[k][4] ? '  (' + QUEST_RULE.rule_text[QUESTS[k][4]] + ')' : ''), () => startQuest(k), { hot: true, size: 13 }));
  text(T.ending_quests, 40, 440, 17, '#9ee7ff', 'left', true);
  [T.eq_ancient(countRem('returned')), T.eq_change(countRem('absorbed'), damageStat(), weaponLevel('worldeater'), !!camp.done.trial2), T.eq_nature(camp.quests && camp.quests.wilhelmina === 'a'), T.eq_shatter(!!camp.godless, hero.stats.grit, !!camp.done.trial1)]
    .forEach((s, i) => text(s, 40, 466 + i * 22, 14, '#d8c8a8', 'left'));
  if (canForge()) btn(700, 450, 360, 60, T.forge, forgeGodless, { hot: true });
  btn(1060, 556, 180, 46, T.back, () => { scene = 'campfire'; });
}
// ---- hooks ----------------------------------------------------------------------------------
enterCamp = (orig => fresh => { orig(fresh); camp.fought = camp.fought || {}; camp.quests = camp.quests || {}; camp.remnant = camp.remnant || {}; registerEndingWeapons(); })(enterCamp);
playStop = (orig => id => {
  if (id !== 'trial1') return orig(id);
  const keep = Object.assign({}, camp.squad); delete camp.squad.wildborn; orig(id); camp.squad = keep; saveCamp();
})(playStop);
killEnemy = (orig => e => { const g = state.gold; const r = orig(e); if (state.quest && QUESTS[state.quest][4] === 'nogold') state.gold = g; return r; })(killEnemy);
hurtUnit = (orig => (u, dmg) => { orig(u, dmg); if (u.down > 0) { if (u.kind === 'lucian') state.lucianDown = true; if (u.kind === 'mc' && camp && rem('life') === 'absorbed' && !state.revived) { state.revived = true; u.down = 0.01; } } })(hurtUnit);
stats = (orig => u => { const st = orig(u); if (!camp || !state || !st.maxhp) return st;
  if (u.kind === 'mc') { if (rem('seasons') === 'absorbed') st.rate *= 1.1; if (rem('sky') === 'absorbed') st.range *= 1.1; if (rem('earth') === 'absorbed') st.maxhp *= 1.2; }
  else if (camp.quests && camp.quests[u.kind] && st.dmg) st.dmg *= QUEST_RULE.boost;
  return st; })(stats);
campaignEnd = (orig => won => {
  if (state.quest) { if (!state.paid) { state.paid = true; questOver(won); fillWeapon(state.kills); saveHero(); saveCamp(); } return; }
  if (state.fuse) { if (!state.paid) { state.paid = true; if (won) camp.fused = true; saveCamp(); } return; }
  const s = stopById(state.stop), first = s && won && !camp.done[s.id];
  orig(won);
  if (!won || !s) return;
  for (const c of CLASS_ORDER) if (camp.squad[c]) camp.fought[camp.squad[c]] = (camp.fought[camp.squad[c]] || 0) + 1;
  if (first && REMNANTS[s.id]) camp.pendingRemnant = s.id;
  for (const r of Object.values(REMNANTS)) if (r.at === s.id && rem(r.id) === 'held') { camp.remnant[r.id] = 'returned'; campNote = campNote.concat(T.returned(T.remnant_name[r.id])); }
  saveCamp();
})(campaignEnd);
companyEnd = (orig => won => { orig(won); if (camp && (state.quest || state.fuse) && !state.stop) campaignEnd(won); })(companyEnd);
afterBattle = (orig => () => {
  if (state.fuse && camp.fused && !camp.ending) return playEnding('shatter');
  if (questRun) { scene = 'choice'; return; }
  if (state.quest) { scene = 'campfire'; return; }
  if (camp.pendingRemnant) { remnantNow = REMNANTS[camp.pendingRemnant]; delete camp.pendingRemnant; saveCamp(); scene = 'remnant'; return; }
  return orig();
})(afterBattle);
