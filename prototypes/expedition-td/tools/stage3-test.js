// PROTOTYPE - NOT FOR PRODUCTION
// Stage 3 checks: every weapon, Echo, armor and charm runs; the rules; and six builds play 20 waves.
const fs = require('fs'), path = require('path');
const { load } = require('./run.js');
require('child_process').execSync('node ' + path.join(__dirname, '..', 'build.js'), { stdio: 'ignore' });
const html = fs.readFileSync(path.join(__dirname, '..', 'play.html'), 'utf8');
let failed = 0;
const check = (ok, what) => { if (!ok) { failed++; console.log('FAIL', what); } };
const g = load(html, 'test=6');
const run = c => g.run(c);
check(run('Object.values(HWEAPONS).filter(w => w.tier < 3).length') === 30, '30 weapons');
check(run('Object.values(HWEAPONS).filter(w => w.tier === 3).length') === 2, '2 ending weapons');
check(run('Object.values(ECHOES).filter(e => !e.ending).length') === 42, '42 Echoes');
check(run('Object.keys(HARMOR).length') === 15 && run('Object.keys(HACC).length') === 10 && run('Object.keys(KEEPSAKES).length') === 15, 'armor, accessories, keepsakes');
run(`function arena(w) {
  hero = newHero('martial', 'wayfarer'); for (const s of STATS) hero.stats[s] = 40; hero.weapon = w; hero.wlv[w] = 5; hero.owned[w] = true;
  loadMap(0); reset(); state.squad = []; state.gold = 9999; scene = 'play'; placeAt(M.start.x, M.start.y); startWave(); state.queue = []; state.villagers = [];
  const h = heroUnit();
  let p = M.roadPaths[0], best = 0, bd = 1e9; for (let d = 0; d < p.total; d += 10) { const q = posAt(p, d), dd = Math.hypot(q.x - h.x, q.y - h.y); if (dd < bd) { bd = dd; best = d; } }
  for (const k of ['tuskback', 'brushhare', 'kite', 'greyback', 'tuskback']) { spawn(k, 0); const e = state.enemies[state.enemies.length - 1]; e.ri = 0; e.d = Math.max(0, best - 30); const q = posAt(p, e.d); e.x = q.x; e.y = q.y; e.mode = 'walk'; }
  h.x = posAt(p, best).x; h.y = posAt(p, best).y - 12; return h;
}
function steps(n) { for (let i = 0; i < n; i++) simStep(1 / 30); }`);
const bad = (code) => { try { run(code); return ''; } catch (e) { return e.message; } };
for (const w of run('Object.keys(HWEAPONS)')) {
  const err = bad(`arena('${w}'); steps(90); state.sparks = 8; state.seen = 1; for (const e of state.enemies) e.hp = e.maxhp = 1e5; steps(30); mouse.x = state.enemies[0].x; mouse.y = state.enemies[0].y; castEcho(); steps(120)`);
  check(!err, `weapon ${w}: ${err}`);
  check(run('state.enemies.some(e => e.hp < e.maxhp) || state.kills > 0'), `weapon ${w} hurts`);
}
for (const id of run('Object.keys(ECHOES)')) {
  const w = run(`Object.keys(HWEAPONS).find(w => echoFits('${id}', w))`);
  check(!!w, `Echo ${id} fits a weapon`);
  for (const lv of [0, 3]) {
    const err = bad(`arena('${w}'); hero.wlv['${w}'] = ${lv}; setEcho('${id}'); for (const e of state.enemies) e.hp = e.maxhp = 1e5; steps(20); mouse.x = state.enemies[0].x; mouse.y = state.enemies[0].y; state.sparks = 5; state.hz.push({ x: mouse.x, y: mouse.y, r: 40, t: 9, crack: true, c: '#000' }); var h = heroUnit(); h.hp -= 50; castEcho(); steps(200)`);
    check(!err, `Echo ${id} at ${lv}: ${err}`);
  }
}
for (const a of run('Object.keys(HARMOR)')) { const err = bad(`arena('wayfarer'); hero.armor = '${a}'; steps(30); hurtUnit(heroUnit(), 30); steps(60); hurtUnit(heroUnit(), 9999); steps(600)`); check(!err, `armor ${a}: ${err}`); }
for (const a of run('[...Object.keys(HACC), ...Object.keys(KEEPSAKES)]')) { const err = bad(`arena('longbow'); hero.acc = ['${a}', null]; waveHero(); steps(30); for (const e of state.enemies) { SRC = heroUnit(); hurtEnemy(e, 9999); } SRC = null; steps(300); hurtUnit(heroUnit(), 9999); steps(600)`); check(!err, `charm ${a}: ${err}`); }
// rules
run(`hero = newHero('ranger', 'roadwarden')`);
check(Math.abs(run(`hero.stats.finesse = 30; statBonus('wayfarer')`) - 1.44) < 0.001, 'finesse 30 gives +44%');
check(Math.abs(run(`hero.stats.might = 30; hero.stats.arcana = 30; hero.weapon = 'emberwake'; hero.stats.finesse = 30; statBonus('emberwake')`) - 1.528) < 0.001, 'two-stat weapon');
check(run(`levelCost(1)`) === 100 && run(`levelCost(2)`) === 108, 'level price');
check(run(`hero = newHero('ranger','longbow'); gainPoints(200); hero.level`) === 2, 'battle points level up');
check(run(`hero.stats.finesse = 20; hero.points = 0; resetStats(10)`) === 0 && run(`resetStats(100)`) === 50 && run('hero.points') === 4 && run(`resetStats(60)`) === 0, 'reset costs more each time');
check(run(`hero = newHero('arcane','staff'); hero.acc = ['swordcord', null]; accessoryFits('warbead', 1)`) === false && run(`accessoryFits('swordcord', 1)`) === false && run(`accessoryFits('fang', 1)`) === true, 'one keepsake, no doubles');
check(run(`hero.weapon = 'thorn'; echoFits('seal', 'thorn')`) === false, 'Thornbound cannot heal');
check(run(`echoFits('wayfarer', 'longbow')`) === false && run(`echoFits('homeward', 'longbow')`) === true, 'Echo fit groups');
check(run(`fillWeapon(80); smithUp(hero.weapon)`) === false || run('weaponLevel()') === 1, 'weapon upgrade');
run(`arena('wayfarer'); for (const e of state.enemies) e.hp = 0; state.enemies = []; addXp(1e6)`);
check(run('state.mcLevel') === 20, 'battle level caps at 20');
run(`arena('wayfarer'); hurtUnit(heroUnit(), 1e6)`);
check(run('heroUnit().down') >= 10 && run('heroUnit().down') <= 15, 'hero down 10-15 s');
run('steps(500)'); check(run('heroUnit() && heroUnit().down') <= 0, 'hero gets up, never dies');
run(`hero = newHero('wildborn','claws'); J = null; saveHero()`); check(run('loadHero().weapon') === 'claws', 'hero is saved');
for (const s of ['create', 'hero']) { const err = bad(`scene = 'title'; ${s === 'create' ? 'openCreate()' : "openHero('title')"}; scenes['${s}'].draw(); ${s === 'hero' ? "for (const t of TABS) { heroTab = t; page = 0; scenes.hero.draw(); for (let i = 0; i < 4; i++) { page = i; scenes.hero.draw(); } }" : 'for (const c in CLASSES) { pickClass(c); scenes.create.draw(); }'}`); check(!err, `${s} screen: ${err}`); }
if (process.argv[2] !== 'quick') {
  // six builds, a normal squad, 20 waves. The bot spends stats as it levels.
  const BUILDS = [
    ['martial', 'gatekeeper', {}], ['ranger', 'longbow', {}], ['arcane', 'staff', {}], ['wildborn', 'claws', {}], ['engineer', 'satchel', {}],
    ['hybrid sword+arcana (Emberwake)', 'emberwake', { finesse: 24, arcana: 20 }, 'arcane'],
  ];
  const play = (cls, w, stats, map, squad, noHero) => {
    const p = load(html, 'seed=1');
    return JSON.parse(p.run(`hero = newHero('${cls}', '${w}'); Object.assign(hero.stats, ${JSON.stringify(stats)}); testSquad = ${squad}; startMap(${map});
      var mine = 0, all = 0; const o = hurtEnemy; hurtEnemy = (e, d, ...r) => { const before = e.hp; o(e, d, ...r); const did = Math.max(0, before - Math.max(0, e.hp)); all += did; if (SRC && SRC.kind === 'mc') mine += did; };
      if (${!!noHero}) heroAttack = () => {}, castEcho = () => {};
      bot.on = true; for (let i = 0; i < 60 * 60 * 25 && scene === 'play' && state.gate > 0; i++) { botStep(); simStep(1 / 60); }
      JSON.stringify([!!state.won, state.wave, state.mcLevel, Math.round(100 * mine / all)])`));
  };
  for (const [name, w, stats, cls] of BUILDS) {
    const out = [];
    for (const [map, squad] of [[0, 1], [0, 3], [1, 3], [0, 2], [0, 6]]) {
      const [won, wave, lv, share] = play(cls || name, w, stats, map, squad);
      out.push(`m${map}s${squad}: ${won ? 'won' : 'w' + wave} lv${lv} ${share}%`);
    }
    console.log(name.padEnd(32), out.join('  '));
    check(out.filter(o => o.includes('won')).length >= 1, `${name} can win 20 waves`);
  }
  console.log('control, hero does nothing:', [[0, 1], [0, 3], [1, 3]].map(([m, sq]) => { const r = play('ranger', 'longbow', {}, m, sq, true); return r[0] ? 'won' : 'w' + r[1]; }).join(' '));
}
console.log(failed ? `${failed} checks FAILED` : 'all Stage 3 checks pass');
process.exit(failed ? 1 : 0);
