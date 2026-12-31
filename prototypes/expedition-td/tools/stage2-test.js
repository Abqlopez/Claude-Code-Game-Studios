// PROTOTYPE - NOT FOR PRODUCTION
// node tools/stage2-test.js: every enemy spawns and runs, and each rule does what its page says.
const { load } = require('./run'), { build } = require('../build');
const g = load(build('dev'), 'seed=1'), run = c => g.run(c);
let bad = 0;
const check = (name, ok) => { if (!ok) { bad++; console.log('FAIL', name); } };
run(`function fresh() { startMap(0); state.placing = null; state.phase = 'wave'; state.wave = 1; state.queue = []; state.gold = 99999; }
  function mk(k, d = 200) { const e = spawn(k, 0); e.mode = ENEMY[k].flying ? 'fly' : 'walk'; e.d = d; const p = posAt(M.roadPaths[0], d); e.x = p.x; e.y = p.y; return e; }
  function steps(s) { for (let i = 0; i < s * 60; i++) simEnemies(1 / 60); }`);
const kinds = run(`Object.keys(ENEMY).filter(k => !ENEMY[k].small)`);
check('40 enemies, got ' + kinds.length, kinds.length === 40);
check('every enemy has a sign, a tip and numbers', run(`Object.keys(ENEMY).every(k => T.sign[k] && T.tip[k] && ENEMY[k].hp > 0 && (ENEMY[k].gate > 0 || ENEMY[k].decoy))`));
for (const k of kinds) {
  try { // a full squad against it, from the test-menu path to its death or the gate
    run(`testSquad = 4; fresh(); bot.on = true; for (let i = 0; i < 40; i++) botStep(), bot.wait = 0; state.phase = 'wave'; state.queue = []; mk('${k}', 0);`);
    run(`for (let i = 0; i < 60 * 200 && state.phase === 'wave'; i++) { bot.wait = 99; simStep(1 / 60); if (i % 20 === 0) drawWorld(); }`);
    check(k + ' ends', run(`state.phase !== 'wave' || !state.enemies.length`));
  } catch (err) { check(k + ': ' + err.message, false); }
}
const hit = (k, type, setup = '', punct = false) => run(`fresh(); (() => { const e = mk('${k}'); e.under = false; ${setup}; const h = e.hp; hurtEnemy(e, 10, false, '${type}', ${punct}); return (h - e.hp) / 10; })()`);
check('Armored resists Finesse', hit('scalecurl', 'finesse') < 0.5);
check('Might beats Armored', hit('scalecurl', 'might') === 1);
check('Puncture gets partly through', hit('scalecurl', 'finesse', '', true) > 0.5);
check('Pliant resists Might, Burn breaks it', hit('bogleech', 'might') < 0.5 && hit('bogleech', 'might', 'e.burnT = 2') === 1);
check('Warded resists Arcana, a crack breaks it', hit('glasswing', 'arcana') < 0.5 && hit('glasswing', 'arcana', 'e.staggerT = 1; foeStep(e, 0.01)') === 1);
check('Hollow resists Devotion, Puncture holes it', hit('hollowhare', 'devotion') < 0.5 && hit('hollowhare', 'devotion', '', true) === 1);
check('Blastproof resists Artifice, Weakened breaks it', hit('cairnback', 'artifice') < 0.5 && hit('cairnback', 'artifice', 'addWeak(e)') >= 1);
check('Unshakable ignores stagger, slow and knockback', run(`fresh(); (() => { const e = mk('cairnback'); foeStep(e, 0.01); e.staggerT = 2; e.snareT = 2; e.d -= 50; foeStep(e, 0.01); return !e.staggerT && !e.snareT && e.d === 200; })()`));
check('Hidden until Marked', run(`fresh(); (() => { const e = mk('veilmoth'); const a = camo(e); e.markT = 1; return a && !camo(e); })()`));
check('Veilmoth hides others', run(`fresh(); mk('veilmoth', 200); (() => { const e = mk('tuskback', 200); steps(0.05); return camo(e); })()`));
check('Regrowing heals, Poison stops it', run(`fresh(); (() => { const e = mk('thornback'); e.hp = e.maxhp / 2; steps(4); const a = e.hp; addPoison(e, 0.001, 99); steps(2); return a > e.maxhp / 2 && e.hp <= a; })()`));
check('Brood splits', run(`fresh(); (() => { const e = mk('broodspinner'); hurtEnemy(e, 9999); return state.enemies.filter(o => o.kind === 'spiderling').length === 5; })()`));
check('Jackal reforms, Burn stops it', run(`fresh(); (() => { const a = mk('jackal'); hurtEnemy(a, 9999); steps(3); const b = mk('jackal'); addBurn(b); hurtEnemy(b, 9999); return a.hp > 1 && a.mode !== 'downed' && b.hp <= 0; })()`));
check('Aurochs rises Warded', run(`fresh(); (() => { const e = mk('aurochs'); hurtEnemy(e, 99999, false, 'might'); steps(3); return e.hp > 1 && e.res[0] === 'arcana'; })()`));
check('Tortoise shell breaks into crabs', run(`fresh(); (() => { const e = mk('tortoise'); hurtEnemy(e, e.hp * 0.6); return !e.res.length && state.enemies.filter(o => o.kind === 'crablet').length === 5; })()`));
check('Toad wakes the fallen', run(`fresh(); (() => { mk('toad', 200); const e = mk('tuskback', 210); hurtEnemy(e, 9999); steps(8); return state.enemies.some(o => o.woken); })()`));
check('Badger surfaces', run(`fresh(); (() => { const e = mk('badger', 0); steps(20); return !e.under; })()`));
check('Lion stands still and barely takes damage', run(`fresh(); (() => { const e = mk('lion'); steps(4.5); const h = e.hp; hurtEnemy(e, 100); return e.stillT > 0 && h - e.hp < 20; })()`));
check('Hoarback takes hits for the small', run(`fresh(); (() => { const b = mk('hoarback', 230), r = mk('fieldrats', 200); hurtEnemy(r, 5); return r.hp === r.maxhp && b.hp < b.maxhp; })()`));
check('a warning comes before the enemy', run(`fresh(); state.queue = [{ t: 2, kind: 'lion', ri: 0 }]; simWave(0.01); state.fx.some(f => f.s === T.sign.lion) && !state.enemies.length`));
check('Never Falter clears bad effects', run(`fresh(); (() => { const k = addUnit('knight', 400, 300), s = addUnit('bannerman', 430, 300); s.b = 3; k.stoneT = 3; simUnits(1 / 60); return k.stoneT === 0; })()`));
check('elites pay Cassia more', run(`ELITE.greyback === 5 && ELITE.lion === 2 && !ELITE.tuskback`));
console.log(bad ? bad + ' failed' : 'all Stage 2 checks pass');
process.exit(bad ? 1 : 0);
