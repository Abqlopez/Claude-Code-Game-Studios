// PROTOTYPE - NOT FOR PRODUCTION
// ---- Stage 5: the company. Trust, leaving, bonds, hurt and death for squad battles --------
const freshCompany = () => ({ trust: {}, gone: {}, hurt: {}, side: {}, made: [], sat: {}, talked: {}, log: [], battles: 0 });
let company = freshCompany();
try { company = Object.assign(freshCompany(), JSON.parse(localStorage.getItem('xtd-company'))); } catch (e) { /* first visit */ }
const saveCompany = () => { try { localStorage.setItem('xtd-company', JSON.stringify(company)); } catch (e) { /* private window */ } };
const LEADERS = () => CLASS_ORDER.flatMap(leadersOf);
const trustOf = k => company.trust[k] ?? TRUST.start;
const unavailable = k => company.gone[k] || (company.hurt[k] ? 'hurt' : null);
const note_ = s => { company.log.unshift(s); company.log.length = Math.min(company.log.length, 8); };
function addTrust(k, n) { // a full bar locks; an empty one means they walk
  if (company.gone[k] || trustOf(k) >= TRUST.full) return;
  const before = trustOf(k), now = Math.max(0, Math.min(TRUST.full, before + n));
  company.trust[k] = now;
  if (now >= TRUST.full) note_(T.stays(KINDS[k].short));
  else if (now <= 0) { company.gone[k] = 'left'; dropBonds(k); for (const c of CLASS_ORDER) if (classPick[c] === k) classPick[c] = null; saveSquad(); note_(T.left(KINDS[k].short)); }
  else if (now <= TRUST.argue && before > TRUST.argue) note_(T.argues(KINDS[k].short));
  else if (now <= TRUST.complain && before > TRUST.complain) note_(T.complains(KINDS[k].short));
}
function talk(k, good) { // one camp talk per leader between battles
  if (company.talked[k] === company.battles + 1 || company.gone[k]) return;
  company.talked[k] = company.battles + 1;
  addTrust(k, good ? TRUST.like : TRUST.dislike); saveCompany();
}
// ---- bonds -------------------------------------------------------------------------------
const pairKey = (a, b) => [a, b].sort().join('|');
const hasMade = key => company.made.includes(key);
const bondName = key => PRESET_BONDS[key] || (hasMade(key) && HIDDEN_BONDS[key]) || (hasMade(key) ? T.sworn : null);
const bondKeys = () => [...new Set([...Object.keys(PRESET_BONDS), ...company.made])].filter(key => key.split('|').every(k => !company.gone[k]));
const bondCount = k => bondKeys().filter(key => key.split('|').includes(k)).length;
const compLevel = key => Math.min(3, 1 + Math.floor((company.side[key] || 0) / BOND_N.every));
function canBond(a, b) {
  if (a === b || company.gone[a] || company.gone[b]) return T.bond_no;
  if (KINDS[a].cls === KINDS[b].cls) return T.bond_class;
  const key = pairKey(a, b);
  if (PRESET_BONDS[key] || hasMade(key)) return T.bond_have;
  if ((company.side[key] || 0) < BOND_N.every) return T.bond_side(BOND_N.every - (company.side[key] || 0));
  if (bondCount(a) >= BOND_N.max || bondCount(b) >= BOND_N.max) return T.bond_full;
  return null;
}
function makeBond(a, b) {
  const why = canBond(a, b); if (why) return why;
  company.made.push(pairKey(a, b)); note_(T.bonded(KINDS[a].short, KINDS[b].short));
  if (a === 'morwenna' || b === 'morwenna') addTrust('morwenna', TRUST.like);
  saveCompany(); return null;
}
function dropBonds(k) { company.made = company.made.filter(key => !key.split('|').includes(k)); }
// ---- in battle ---------------------------------------------------------------------------
const inCompany = () => usingSquad() && !!state;
const companyLeader = u => inCompany() && KINDS[u.kind] && KINDS[u.kind].leader && u.kind !== 'captain';
const leaderUnit = k => state.units.find(u => u.kind === k && u.down <= 0);
function bondWith(u, other) { // the live bond between a placed leader and a kind of leader, or null
  if (!inCompany() || !u.bonds) return null;
  return u.bonds.find(b => b.partner.kind === other && b.company) || null;
}
bondsAt = (orig => (kind, x, y, self) => {
  const out = orig(kind, x, y, self);
  if (!inCompany()) return out;
  for (const key of bondKeys()) {
    const [a, b] = key.split('|'), other = kind === a ? b : kind === b ? a : null;
    const p = other && state.units.find(v => v !== self && v.kind === other && v.down <= 0 && Math.hypot(v.x - x, v.y - y) <= tune.bond_range);
    if (p) out.push({ name: bondName(key), what: '', partner: p, company: true, key, m: BOND_N.levels[compLevel(key) - 1] });
  }
  return out;
})(bondsAt);
const isPlain = key => !PRESET_BONDS[key] && !HIDDEN_BONDS[key]; // a player-made bond: a small share of the other's class gift
stats = (orig => u => {
  const st = orig(u);
  if (!inCompany() || !state.units.length) return st;
  let dmg = 0, rate = 0, range = 0;
  for (const b of u.bonds || []) {
    if (!b.company) continue;
    const m = b.m, o = b.partner.kind, c = KINDS[o].cls, is = n => b.name === n;
    if (isPlain(b.key)) { if (c === 'martial') dmg += BOND_N.gift * m; if (c === 'ranger') range += BOND_N.gift * m; if (c === 'arcane') rate += BOND_N.gift * m; }
    if (is('Old Trade Road') && u.kind === 'brynja' && state.enemies.some(e => e.haskT > state.t && Math.hypot(e.x - u.x, e.y - u.y) <= st.range * 1.5)) rate += BOND_N.hit * m;
    if (is('Nobody\'s Following You') && u.kind === 'everdean') dmg += BOND_N.hit * m;
    if (is('Safe Distance') && u.kind === 'aldous') rate += BOND_N.gift * m;
    if (is('Special Order')) { if (u.kind === 'cassia') dmg += BOND_N.hit * m; else rate += BOND_N.hit * m; }
    if (is('No Heartbeat') && u.kind === 'ottoline') range += BOND_N.hit * m;
  }
  const sis = state.units.find(v => v.down > 0 && ((u.kind === 'morwenna' && v.kind === 'rosalind') || (u.kind === 'rosalind' && v.kind === 'morwenna')));
  if (sis && bondKeys().includes('morwenna|rosalind')) rate += BOND_N.hit * 1.5;
  if (range) st.range *= 1 + range; if (rate && st.rate) st.rate *= 1 + rate; if (dmg && st.dmg) st.dmg *= 1 + dmg;
  return st;
})(stats);
hurtEnemy = (orig => (e, dmg, crit = false, type = null, punct = false) => {
  if (inCompany() && SRC) {
    const k = SRC.kind;
    for (const b of SRC.bonds || []) {
      if (!b.company) continue;
      if (b.name === 'Old Trade Road' && k === 'hask' && e.blockedBy === b.partner) dmg *= 1 + BOND_N.hit * b.m;
      if (b.name === 'Everyone Crosses' && k === 'octavia' && e.blockedBy === b.partner) dmg *= 1 + BOND_N.hit * b.m;
      if (b.name === 'What Earth Left Behind' && CHANGED_WORLD.has(e.kind)) dmg *= 1 + BOND_N.hit * b.m;
      if (b.name === 'No Heartbeat' && k === 'lucian' && e.stungT > state.t) dmg *= 1 + BOND_N.hit * b.m;
    }
    if (k === 'hask') e.haskT = state.t + 2;
    if (k === 'ottoline') e.stungT = state.t + 3;
  }
  return orig(e, dmg, crit, type, punct);
})(hurtEnemy);
const SAFE = new Set(['osric', 'wolfkin', 'crowcaller']);
let splitting = false;
hurtUnit = (orig => (u, dmg) => {
  if (inCompany() && u.down <= 0 && !splitting) {
    const safe = SAFE.has(u.kind) && bondKeys().includes('aldous|osric') && leaderUnit('aldous') && leaderUnit('osric');
    if (safe) dmg *= 1 - BOND_N.cut;
    const vg = bondWith(u, 'octavia'); if (vg && u.kind === 'vanguard') dmg *= 1 - BOND_N.cut * vg.m;
    const sis = (u.bonds || []).find(b => b.name === 'Big Sisters');
    if (sis && sis.partner.down <= 0) { dmg *= BOND_N.split; splitting = true; orig(sis.partner, dmg); splitting = false; }
  }
  const was = u.down;
  orig(u, dmg);
  if (inCompany() && was <= 0 && u.down > 0) { const n = state.tally || (state.tally = { followers: 0, any: 0 }); n.any++; if (isFollower(u.kind)) n.followers++; }
})(hurtUnit);
killEnemy = (orig => e => { if (inCompany() && isBig(e)) state.bigKill = true; return orig(e); })(killEnemy);
function companyTick(dt) { // live regen for player-made Wildborn gifts, and Ryo rising faster beside EverDean
  if (!inCompany()) return;
  if (state.units.some(u => u.kind === 'rosalind' && u.broken)) state.boxBroke = true;
  for (const u of state.units) for (const b of u.bonds || []) if (b.company && isPlain(b.key) && KINDS[b.partner.kind].cls === 'wildborn' && u.down <= 0) u.hp = Math.min(stats(u).maxhp, u.hp + stats(u).maxhp * BOND_N.regen * b.m * dt);
  const ryo = state.units.find(u => u.kind === 'ryo' && u.down > 0);
  if (ryo && bondKeys().includes('everdean|ryo') && leaderUnit('everdean')) ryo.down = Math.max(0.01, ryo.down - dt);
}
function companyEnd(won) { // once per squad battle. Deaths and injuries only count on a win
  if (!inCompany() || state.counted) return;
  state.counted = true;
  const squad = pickedClasses().map(c => classPick[c]), tally = state.tally || { followers: 0, any: 0 };
  const placed = new Set(state.units.map(u => u.kind)), fates = state.outcomes;
  company.battles++;
  for (const k of Object.keys(company.hurt)) if (--company.hurt[k] <= 0) delete company.hurt[k];
  const like = (k, yes, no) => { if (!squad.includes(k)) return; if (yes) addTrust(k, TRUST.like); if (no) addTrust(k, TRUST.dislike); };
  like('cassia', won && state.gate >= 100, !won);
  if (won) {
    const dead = squad.filter(k => fates[k] === 'dead');
    for (const k of squad) addTrust(k, TRUST.win);
    like('ryo', state.gate >= 100, dead.length);
    like('vanguard', tally.followers === 0, tally.followers >= 10);
    like('brynja', state.bigKill && placed.has('brynja'));
    like('aldous', tally.any === 0);
    like('octavia', state.saved > 0 && !state.lost, state.lost > 0);
    like('rosalind', false, state.boxBroke);
    if (dead.some(k => bondCount(k) > (k === 'morwenna' ? 0 : 0))) like('morwenna', false, true);
    for (const key of squadPairs(squad)) {
      const [a, b] = key.split('|'), u = leaderUnit(a), v = leaderUnit(b);
      if (u && v && Math.hypot(u.x - v.x, u.y - v.y) <= tune.bond_range) company.side[key] = (company.side[key] || 0) + 1;
    }
    for (const k of squad) {
      if (fates[k] === 'dead') { company.gone[k] = 'dead'; dropBonds(k); note_(T.co_fell(KINDS[k].short)); }
      else if (fates[k] === 'injured') { company.hurt[k] = 1; note_(T.s_hurt(KINDS[k].short)); }
    }
  }
  if (company.gone.brynja === undefined) {
    company.sat.brynja = squad.includes('brynja') ? 0 : (company.sat.brynja || 0) + 1;
    if (company.sat.brynja >= 5) { addTrust('brynja', TRUST.dislike); company.sat.brynja = 0; }
  }
  for (const c of CLASS_ORDER) if (classPick[c] && unavailable(classPick[c])) classPick[c] = null;
  saveCompany(); saveSquad();
}
const squadPairs = squad => squad.flatMap((a, i) => squad.slice(i + 1).map(b => pairKey(a, b)));
endWave = (orig => () => { orig(); if (state.won) companyEnd(true); })(endWave);
