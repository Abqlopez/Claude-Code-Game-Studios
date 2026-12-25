// PROTOTYPE - NOT FOR PRODUCTION
// node tools/stage1-test.js  ->  every support, status and golden rule fix does what its page says.
const assert = require('assert'), { load } = require('./run.js'), { build } = require('../build.js');
const g = load(build('test'), 'test=6&seed=1'), is = (code, what) => assert(g.run(code), what);
g.run(`startMap(0); var K = () => addUnit('knight', 400, 300);
  var fresh = () => { startMap(0); state.gold = 9999; state.wave = 1; state.phase = 'wave'; state.queue = [{ t: 1e9, kind: 'villager' }]; };
  var run = s => { for (let i = 0; i < s * 60; i++) step(); };
  var sup = (k, a, b, x = 440) => Object.assign(addUnit(k, x, 300), { a, b });
  var foe = () => { const e = spawn('tuskback', 0); e.x = 420; e.y = 300; e.hp = e.maxhp = 9999; e.stun = 1e9; return e; };`);

// Bannerman: heals on kills, protects
is(`fresh(); var k = K(); sup('bannerman', 1, 0); k.hp = 50; var e = foe(); step(); hurtEnemy(e, 1e9); k.hp > 50`, 'bannerman heals on a kill');
is(`fresh(); var k = K(), k2 = K(); sup('bannerman', 0, 4); step(); k.sup.cut > 0.15 && k.sup.dmg === SUP.bannerman.warDmg`, 'bannerman protects');
is(`var cut = k.sup.cut; sup('bannerman', 0, 4, 420); step(); Math.abs(k.sup.cut - cut) < 0.021 && k.sup.dmg === SUP.bannerman.warDmg`, 'two bannermen do not stack');
// Cook: meal at wave start, range
is(`fresh(); var k = K(); sup('cook', 1, 1); sup('cook', 1, 1, 420); k.hp = 50; state.phase = 'build'; state.wave = 0; if (!heroUnit()) addUnit('mc', 100, 300); startWave(); k.hp === 50 + SUP.cook.meal[0]`, 'one meal per wave, not two');
is(`step(); Math.abs(k.sup.range - SUP.cook.range[0]) < 1e-9`, 'carrot stew gives range');
// Wardweaver: shield takes the hit
is(`fresh(); var k = K(); sup('wardweaver', 1, 1); run(2); var w = k.ward, hp = k.hp; hurtUnit(k, 10); w > 0 && k.hp === hp && k.ward < w && k.sup.rate > 0`, 'ward absorbs, quicken speeds up');
// Medic: station heals, tune-up boosts
is(`fresh(); var k = K(); k.hp = 50; sup('medic', 1, 1); var e = foe(); run(3); state.stations.length === 1 && k.hp > 55 && k.sup.dmg > 0`, 'station heals and tune-up boosts');
// Herbalist: heal over time, tonic
is(`fresh(); var k = K(); k.hp = 50; sup('herbalist', 1, 1); run(2); k.hp > 53 && k.sup.dmg > 0`, 'herbalist heals over time, tonic');
// Golden rule: every tier grows
for (const k of ['bannerman', 'cook', 'wardweaver', 'herbalist']) is(`[[${k === 'cook' ? "'meal'" : k === 'wardweaver' ? "'ward'" : "'heal'"}]].every(([f]) => [2,3,4].every(t => tiered(SUP.${k}[f], t) > tiered(SUP.${k}[f], t - 1)))`, k + ' grows');
is(`[1,2,3,4,5].every(t => stats({ kind: 'brynja', a: t, b: 0, c: 0 }).dmg > stats({ kind: 'brynja', a: t - 1, b: 0, c: 0 }).dmg)`, "Brynja's Fury damage grows");
is(`[0,1,2,3,4].every(t => stats({ kind: 'ninja', a: t, b: 0 }).pierce === t)`, 'Ninja pierce +1 per tier');
is(`[2,3,4].every(t => grow(t - 1, GOLDEN.houndHidden) > grow(t - 2, GOLDEN.houndHidden) && grow(t - 1, GOLDEN.haskTraps) > grow(t - 2, GOLDEN.haskTraps) && tricks({ b: t }) > tricks({ b: t - 1 }))`, 'hound, traps and trick bolts grow');
// Statuses
is(`fresh(); var e = foe(); addBurn(e); run(0.5); var first = 9999 - e.hp; addBurn(e); run(1.5); addBurn(e); var mid = e.hp; run(0.5); mid - e.hp > first`, 'burn grows while lit');
is(`run(4); var h = e.hp; run(1); h === e.hp && (addBurn(e), e.burnFor === 0)`, 'burn goes out and starts over');
is(`fresh(); var e = foe(); addPoison(e, 3); addPoison(e, 1); e.poisonDps === 3 && !canHeal(e)`, 'strongest poison wins');
is(`fresh(); var a = spawn('greyback', 0), w = spawn('tuskback', 0); addHush(a); addHush(w); a.hushT < w.hushT && w.hushT === tune.hush_time`, 'hush is shorter on bosses');
console.log('stage 1 test passed');
