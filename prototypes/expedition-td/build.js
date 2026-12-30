// PROTOTYPE - NOT FOR PRODUCTION
// node build.js [number]  ->  releases/expedition-td-v<number>.html (without a number: play.html, not committed)
// Joins every source file, in this order, into one page that plays offline.
const fs = require('fs'), path = require('path');
const FILES = ['config/numbers', 'config/abilities', 'config/supports', 'config/enemies', 'config/crew', 'config/hero', 'text', 'engine', 'geometry', 'data/maps', 'maps', 'data/people', 'data/hero', 'people', 'data/enemies', 'enemies', 'traits',
  'battle', 'combat', 'leaders/ryo', 'leaders/vanguard', 'leaders/brynja', 'leaders/hask', 'leaders/cassia', 'supports', 'crew/core', 'crew/ranger', 'crew/arcane', 'crew/engineer', 'crew/wildborn', 'crew/draw', 'crew/ruins', 'crew/squad', 'company/data', 'company/company', 'company/screen', 'world/maps17', 'world/waves', 'world/twists', 'world/save', 'world/atlas', 'campaign/stops', 'campaign/campaign', 'campaign/screens', 'campaign/bosses', 'campaign/story', 'campaign/quests', 'campaign/final', 'campaign/polish', 'hero/profile', 'hero/echoes', 'hero/combat', 'sim', 'ui/panel', 'draw/ground', 'draw/figures', 'draw/foes',
  'draw/world', 'ui/hud', 'ui/mapselect', 'ui/hero', 'data/journey', 'journey', 'scenes', 'saves', 'campaign/intro', 'campaign/prologue', 'campaign/camptour', 'campaign/mainmenu', 'campaign/playtest', 'bot', 'testmenu', 'loop'];
const src = f => path.join(__dirname, 'src', f);
function build(version) {
  const js = FILES.filter(f => fs.existsSync(src(f + '.js'))).map(f => `// ==== ${f}.js\n` + fs.readFileSync(src(f + '.js'), 'utf8').trim()).join('\n\n');
  const put = (page, mark, s) => page.split(mark).join(s);
  return put(put(fs.readFileSync(src('page.html'), 'utf8'), '/*GAME*/', js), '__VERSION__', version);
}
module.exports = { build };
if (require.main === module) {
  const v = process.argv[2], out = path.join(__dirname, v ? `releases/expedition-td-v${v}.html` : 'play.html');
  if (v && fs.existsSync(out)) { console.error(`${out} exists. Old builds are never overwritten: use the next number.`); process.exit(1); }
  fs.writeFileSync(out, build(v ? 'v' + v : 'dev')); console.log(out);
}
