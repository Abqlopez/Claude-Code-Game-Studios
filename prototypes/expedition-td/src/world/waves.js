// PROTOTYPE - NOT FOR PRODUCTION
// ---- Stage 6: campaign waves. A health budget per wave, filled with the region's enemies ---
const POOLS = [null, ['brushhare', 'tuskback', 'fieldrats', 'badger'], ['kite', 'scalecurl', 'greymane', 'broodspinner', 'thornback', 'hollowhare'],
  ['crab', 'bogleech', 'petrel', 'lanternfry', 'mireslug', 'glasswing', 'veilmoth'], ['scorpion', 'vulture', 'basilisk', 'jackal', 'mireslug'], ['crawler', 'toad', 'gravehound', 'bats'], ['gravehound', 'jackal', 'crawler', 'glasswing', 'bats', 'thornback']];
const ELITES = [null, ['badger'], ['hoarback'], ['tortoise'], ['scarab', 'cairnback'], ['aurochs'], ['lion', 'aurochs']];
const WAVE_N = { base: 100, per: 58, slowAfter: 25, slow: 30, gold: 650 }; // health budget of wave 1, and what each later wave adds
const waveBudget = w => WAVE_N.base + WAVE_N.per * (Math.min(w, WAVE_N.slowAfter) - 1) + WAVE_N.slow * Math.max(0, w - WAVE_N.slowAfter);
function campaignWaves(m, opt = {}) {
  const n = opt.waves || m.waves_n, out = [];
  let s = 7 + [...m.id].reduce((a, c) => a * 31 + c.charCodeAt(0), 0) % 100000;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647, pick = a => a[Math.floor(r() * a.length)];
  const safe = k => !opt.noSpecial || !(ENEMY[k].flying || ENEMY[k].hidden);
  const len = m.roads.reduce((a, pts) => a + makePath(pts).total, 0) / m.roads.length, roomy = Math.max(0.6, Math.min(1, len / 1800)); // short roads get lighter waves
  const earlier = POOLS.slice(1, m.region).flat().filter(safe), own = POOLS[m.region].filter(safe);
  const groupOf = (kind, hp, delay, road) => {
    const each = FOE_NUM[kind][0] * (ENEMY[kind].flock || 1), count = Math.max(1, Math.min(24, Math.round(hp / each)));
    return Object.assign({ kind, count, gap: Math.max(0.25, Math.min(2.5, 14 / count)), delay }, road != null && { road });
  };
  for (let w = 1; w <= n; w++) {
    const third = w <= n / 3 ? 0 : w <= 2 * n / 3 ? 1 : 2, budget = waveBudget(w) * roomy * (opt.ease || m.ease || 1), groups = [];
    const warm = earlier.length ? earlier : own.slice(0, 2);
    const pool = third === 0 ? warm : third === 1 ? warm.slice(-2).concat(own.slice(0, 1 + Math.ceil(own.length * (w / n)))) : own;
    const parts = w < 3 ? 1 : w < 8 ? 2 : 3;
    const gentle = k => w >= 12 || !(ENEMY[k].flying || ENEMY[k].hidden || ENEMY[k].flock || ENEMY[k].res.length || ENEMY[k].brood);
    const open = pool.filter(gentle).length ? pool.filter(gentle) : POOLS[1];
    for (let i = 0; i < parts; i++) { // a new player meets the gentlest kinds first
      const kind = m.region === 1 && w <= 2 ? own[0] : w <= 3 ? open[i % Math.min(2, open.length)] : pick(open);
      groups.push(groupOf(kind, budget / parts, i * 5));
    }
    if (third === 2 && w % 4 === 0) groups.push(groupOf(pick(ELITES[m.region]), budget * 0.25, 8));
    if (w === n && !m.bosses.length) groups.push(groupOf(pick(ELITES[m.region]), budget * 0.5, 10));
    if (m.bosses.includes(w)) groups.push({ kind: 'greyback', count: 1 + (w === n && m.region >= 4 ? 1 : 0), gap: 12, delay: 6 });
    out.push({ groups, villagers: m.twist === 'villagers' && w % 3 === 0 });
  }
  return out;
}
