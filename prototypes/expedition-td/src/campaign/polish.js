// PROTOTYPE - NOT FOR PRODUCTION
// ---- quest searching steps and the two trials ---------------------------------------------
// what you have to find before some quest battles (Leader Quests "step by step")
const QUEST_FINDS = {
  ryo: ['A comb', 'A hairbrush', 'Shoes by the door'], brynja: ['A small footprint', 'Another footprint', 'The girl, hiding'], vanguard: ['The first group', 'The second group', 'The third group'],
  hask: ['A torn root', 'A hoof print', 'A patch of green'], cassia: ['The baker\'s story', 'The smith\'s story', 'The child\'s story'], everdean: ['A cup', 'A drawing', 'A ribbon'],
  aldous: ['A floating stone', 'A floating chair', 'His daughter'], morwenna: ['The thread pulls east', 'It glows brighter', 'Her brother\'s cell'], octavia: ['Black powder', 'More powder'],
  kestrane: ['The first door', 'The second door', 'The third door'], rosalind: ['A tin horse', 'A spinning top', 'A wooden duck', 'A marble', 'A rag doll'], ottoline: ['One bee', 'More bees', 'The right tree'], wilhelmina: ['A warning in the forest', 'A warning on the coast', 'A warning under the city'],
};
let finds = null, findQuest = null;
const spotFor = (i, n) => ({ x: 130 + (i * 397 + 170) % 980, y: 170 + (i * 233 + n * 41) % 300 });
playQuest = (orig => k => {
  if (!QUEST_FINDS[k]) return orig(k);
  findQuest = { k, then: () => orig(k) }; finds = QUEST_FINDS[k].map(() => false); scene = 'search';
})(playQuest);
function findSpot(i) {
  finds[i] = true; sfx.gold();
  if (finds.every(Boolean)) { const f = findQuest.then; findQuest = null; f(); }
}
function drawSearch() {
  buttons = []; clear('#1c1a14');
  if (!findQuest) { scene = 'campfire'; return; }
  const list = QUEST_FINDS[findQuest.k];
  text(QUESTS[findQuest.k][0], W / 2, 60, 26, '#ffe2a0', 'center', true);
  text(T.search_hint(finds.filter(Boolean).length, list.length), W / 2, 92, 15, '#d8c8a8', 'center');
  list.forEach((label, i) => { const p = spotFor(i, list.length);
    if (finds[i]) return text(label, p.x + 40, p.y + 20, 16, '#9ad08a', 'center');
    btn(p.x, p.y, 80, 34, '', () => findSpot(i));
    ctx.fillStyle = '#ffe98a'; ctx.beginPath(); ctx.arc(p.x + 40, p.y + 17, 5 + Math.sin(clock.now() * 5 + i) * 2, 0, 7); ctx.fill(); });
  btn(1060, 556, 180, 46, T.back, () => { findQuest = null; scene = 'quests'; });
}
// ---- Trials: No Prayers (keep Octavia standing) and The One Who Took It (your god self) ----
BOSS_NUM.godself = [5000, 20, 36, 200, 100, 36];
boss_('godself', 'Your God Self', 'lion', '#2a2040', '#c8a0ff');
Object.assign(T.sign, { godself: 'your own footsteps' }); Object.assign(T.tip, { godself: 'You, holding the heart. Every leader who left makes it stronger.' });
const departed = () => ['vanguard', 'lucian', 'kestrane', 'everdean'].filter(k => company.gone[k] === 'left').length;
stopWaves = (orig => (s, m) => { const w = orig(s, m); if (s.id === 'trial2') w[w.length - 1].groups.push({ kind: 'godself', count: 1, gap: 1, delay: 3 }); return w; })(stopWaves);
spawn = (orig => (kind, ri = 0) => { const e = orig(kind, ri); if (e && kind === 'godself' && camp) { e.maxhp *= 1 + 0.2 * departed(); e.hp = e.maxhp; } return e; })(spawn);
const guardOctavia = () => camp.joined.includes('octavia') && !unavailable('octavia');
playStop = (orig => id => {
  if (id !== 'trial1' || !guardOctavia()) return orig(id);
  const keep = Object.assign({}, camp.squad);
  if (!camp.squad.engineer && Object.values(camp.squad).filter(Boolean).length >= cp_slots()) delete camp.squad[CLASS_ORDER.find(c => camp.squad[c])];
  camp.squad.engineer = 'octavia'; orig(id); camp.squad = keep; saveCamp(); say(T.guard_octavia, 5);
})(playStop);
hurtUnit = (orig => (u, dmg) => { orig(u, dmg); if (state.stop === 'trial1' && u.kind === 'octavia' && u.down > 0) { state.gate = 0; say(T.octavia_fell, 4); } })(hurtUnit);
// ---- leader outfits: each finished quest lets the hero wear that leader's colour (looks only) --
const OUTFITS = { ryo: '#3a4a7a', brynja: '#7a5a3a', vanguard: '#6a6e78', hask: '#5a6a3a', cassia: '#8a2a3a', lucian: '#4a5a6a', everdean: '#b86a9a', aldous: '#4a3a7a',
  morwenna: '#3a2a3a', octavia: '#a86a2a', kestrane: '#2a6a6a', rosalind: '#c87a9a', ottoline: '#c8a020', osric: '#7a4a2a', wilhelmina: '#d8d0b0' };
const outfitsOwned = () => Object.keys(OUTFITS).filter(k => camp && camp.quests && camp.quests[k] && camp.quests[k] !== 'hidden');
function cycleOutfit() { const all = [null, ...outfitsOwned()], next = all[(all.indexOf(hero.outfit || null) + 1) % all.length]; if (next) hero.outfit = next; else delete hero.outfit; saveHero(); }
const outfitColor = h => h && h.outfit && OUTFITS[h.outfit];
drawCampfire = (orig => () => { orig(); if (outfitsOwned().length) btn(1040, 40, 200, 40, T.outfit(hero.outfit ? KINDS[hero.outfit].short : null), cycleOutfit); })(drawCampfire);
// the end screens say what the battle changed (Crowns, who joined)
const drawCampNote = () => { if (camp) (campNote || []).slice(0, 4).forEach((s, i) => text(s, W / 2, H / 2 + 104 + i * 26, 18, '#ffd75a', 'center')); };
// ---- The Last Fuse: the old explorers' pages and three charge parts, before the forge --------
const FUSE_RULE = { parts: 3, pages: ['names', 'lastpage'] };
const fusePages = () => FUSE_RULE.pages.filter(id => camp.done[id]).length;
const fuseParts = () => Object.keys(camp.parts || {}).length;
canForge = (orig => () => orig() && fusePages() === FUSE_RULE.pages.length && fuseParts() >= FUSE_RULE.parts)(canForge);
campaignEnd = (orig => won => {
  const s = !state.paid && stopById(state.stop);
  orig(won);
  if (!won || !s || !camp.quests.octavia || camp.godless || countRem('absorbed')) return;
  const r = Math.floor(s.region);
  camp.parts = camp.parts || {};
  if (fuseParts() < FUSE_RULE.parts && !camp.parts[r]) { camp.parts[r] = true; campNote = [].concat(campNote || [], T.got_part(fuseParts(), FUSE_RULE.parts)); saveCamp(); }
})(campaignEnd);
drawQuestBoard = (orig => () => { orig(); if (camp.quests.octavia && !camp.godless) text(T.fuse_needs(fusePages(), FUSE_RULE.pages.length, fuseParts(), FUSE_RULE.parts), 40, 560, 14, '#ffd75a', 'left'); })(drawQuestBoard);
