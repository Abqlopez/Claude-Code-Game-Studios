// PROTOTYPE - NOT FOR PRODUCTION
// node tools/stage5-test.js: trust, leaving, locking, bonds, hurt and death.
const { load } = require('./run'), { build } = require('../build');
const g = load(build('dev'), 'seed=1'), run = c => g.run(c);
let bad = 0; const check = (name, ok) => { console.log((ok ? 'ok   ' : 'FAIL ') + name); if (!ok) bad++; };
run(`company = freshCompany(); classPick = { martial: 'ryo', ranger: 'hask', arcane: 'everdean', engineer: 'octavia', wildborn: 'ottoline' }`);
check('a leader can be pushed to leave', run(`for (let i = 0; i < 4; i++) { company.battles = i; talk('ryo', false); } company.gone.ryo === 'left' && classPick.martial === null`));
check('a leader can fill the bar and lock', run(`for (let i = 0; i < 9; i++) { company.battles = i; talk('hask', true); } addTrust('hask', -50); trustOf('hask') === 100`));
check('same class cannot bond', run(`!!canBond('brynja', 'vanguard')`));
check('player bond after two battles', run(`company.side[pairKey('brynja', 'cassia')] = 2; makeBond('brynja', 'cassia') === null && bondCount('brynja') === 2`));
check('preset bond works in battle', run(`company = freshCompany(); classPick = { martial: 'ryo', arcane: 'everdean' }; testSquad = SQUAD; startMap(0); state.gold = 9999; addUnit('ryo', 600, 420); addUnit('everdean', 640, 440); updateBonds(); state.units.some(u => (u.bonds || []).some(b => b.company))`));
check('a fallen leader dies on a win', run(`state.outcomes.ryo = 'dead'; companyEnd(true); company.gone.ryo === 'dead' && company.side['everdean|ryo'] === 1`));
check('deaths do not count on a loss', run(`company = freshCompany(); classPick = { martial: 'ryo' }; startMap(0); state.outcomes.ryo = 'dead'; companyEnd(false); !company.gone.ryo`));
check('hurt leader sits out one battle', run(`startMap(0); classPick = { martial: 'ryo' }; state.outcomes.ryo = 'injured'; companyEnd(true); const a = unavailable('ryo'); startMap(0); companyEnd(true); a === 'hurt' && !unavailable('ryo')`));
check('a downed leader can die', run(`company = freshCompany(); classPick = { martial: 'ryo' }; startMap(0); state.placing = null; addUnit('ryo', 100, 100); const u = state.units[0]; u.down = 0.01; u.hp = 0; simStep(1 / 30); state.outcomes.ryo === 'dead'`));
check('camp screen draws', run(`openCompany(); campPick = 'hask'; drawCompany(); buttons.length > 15`));
run(`company = freshCompany()`);
console.log(bad ? bad + ' FAILED' : 'all Stage 5 checks pass'); process.exit(bad ? 1 : 0);
