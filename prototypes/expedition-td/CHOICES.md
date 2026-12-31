# Choices Made (decided without the designer)

## Stage 0
- The game's source is in `src/`. `node build.js 17` joins it into one file in `releases/`. Old builds are never overwritten.
- This work is on branch `claude/affectionate-hypatia-7hjx86`, not the old one Prototype Files mentions.
- Save slots and the test tools sit in a **Menu** panel (top right, or the ` key). The v16 screens are unchanged. The game waits while it is open.
- 5 save slots. They hold the journey between battles. Saving in the middle of a battle comes in Stage 6.
- Export makes a `.json` file; Import reads it back and refuses anything that is not a save.
- Test menu "wave" jumps clear the field and give 100 gold per wave.
- Crowns and the five endings don't exist yet: the menu stores Crowns in the save and jumps to v16's two journey endings.
- Numbers: the basics are in `src/config/numbers.js`, ability and upgrade numbers in `src/config/abilities.js`. Sizes, colors and animation timings stay in the code.
- Text: every line the player reads is in `src/text.js`. Names of people, places, enemies and upgrades stay beside their data.
- The bot keeps 7 people before it saves for upgrades, and follows one main path with a 2-tier splash.

# Known problems
- The bot is average: it loses some battles a person would win, and never sells or moves anyone.
- Some config names are machine-made (`m_3`, `amount_2`). They get better names as each system is rebuilt.
- Carried over from v16: losing snowballs in the journey; the lantern rest and camp healing are untested.

## Stage 1
- Supports are placed from a second shop row in Skirmish (H, or the button above the panel). Martial and Ranger test squads now carry their own support in place of the old placeholder Support.
- Supports are not in the journey yet: they unlock with leaders in Stages 4 and 7.
- Support prices 150 to 170 gold. All support and status numbers are in `src/config/supports.js`.
- A support with no upgrades still does a little of its job (a small heal, meal or shield).
- Healing per support: the Bannerman on each kill near the banner, the Cook at wave start, the Wardweaver by shields, the Medic by a station, the Herbalist over time.
- The Medic places the station himself, beside whoever has the most company.
- Class buffs on supports: Martial and Ranger work, Arcane is written but has no leader yet. Engineer (cheaper upgrades) and Wildborn (slow healing) come with their leaders.
- Golden rule growth: Brynja combo damage, Hask trap speed, Cassia trick bolt rate, Ninja Pierce +1, Houndmaster bite on Hidden.
- Burn comes from the Cook's Hot Peppers. Nothing uses Poison or Hushed yet; the Menu can apply all three.

## Known problems (Stage 1)
- Bannerman "Never Falter" and Medic "Clean Bandages" clearing bad effects do nothing: no enemy staggers or debuffs your people yet (Stage 2).
- Wardweaver, Medic and Herbalist are tested for working, not for balance.
- Without a support the bot rarely wins with Cassia (0 of 9) or Hask (1 of 9).

## Stage 2
- The 32: the 15 on Enemy Roster plus the 17 on New Enemies by Region. Scorched Greyback comes with the region bosses (Stage 8).
- Pip, Walker, Swarm, Burrower, Glider and Alpha are now Brushhare, Tuskback, Fieldrats, Delver Badger, Carrion Kite and Old Greyback, in the same waves. Placing the other new ones in waves waits for the maps and regions (Stages 6 and 8); until then use Menu > Spawn.
- Numbers: `src/config/enemies.js`. Rules: `src/traits.js`.
- Delver Badger walks underground (Hidden, nobody can block him) and surfaces 45% along the road.
- Pierce past the Hoarback Bull means Puncture, piercing shots or through shots. Melee pierce does not count.
- Crab "claw side" is above or below it, and switches every 6 seconds with a click.
- Scarab: the boulder soaks damage from anyone further along the road than he is.
- Mixed pairs (Toad, Basilisk, Jackal, Scarab) keep a resistance until its own breaker is used.
- Twicedead Aurochs comes back Warded with half health.
- Puncture on Hollow holes the shell: Devotion gets in for 4 seconds.
- Elites (6) pay Cassia double, Greyback five times.
- Art is still simple shapes. A mark shows each property: plates, crystal, dark hole, wet shine, stone arc, sprouts, white ring (Unshakable).

## Known problems (Stage 2)
- All numbers are first guesses; the new enemies are tested for their rules, not for balance.
- Children left by broods (spiderlings, hollow kits, wreck crabs, coral pieces) are extra, not among the 32.

## Stage 3
- Numbers: `src/config/hero.js`. Gear: `src/data/hero.js`. Rules: `src/hero/`.
- Legendary damage uses the listed values. The two ending weapons (not specified): Worldeater is a greatsword (Might 24, Devotion 24), Godless a sword (Might 24, Finesse 24), both 15% over legendary-type damage.
- One Echo button (Q or W). Ground Echoes land at the cursor; a click on the button aims at the strongest enemy.
- Echo level: 1 + one per 6.6 useful casts, up to 10. +5% damage and duration per level. Level 10 holds two charges.
- Echo cooldown: the weapon's listed cooldown for its own Echo; world Echoes have their own (16 to 30 s).
- Battle level comes from kill gold: 30, then +11 per level.
- Weapon bar: 80 kills counts as one "battle". Smith cost 20/30/45/60/80 lasting gold. Echo copy 30.
- "Lasting gold" is the journey's supplies for now; the real gold arrives with the campaign (Stage 7).
- Stat reset: 50 gold, +50 each time. Buying basic gear: weapon 60, armor 60, accessory 40.
- Rare and legendary gear, keepsakes and world Echoes are "not found yet" until regions and quests exist (Stages 8 and 9). Menu > Hero > Unlock all opens them.
- The four old journey skills (Sharp, Hardy, Quick, Veteran) are gone; stats and levels replace them. Sharp/Veteran live on as the Whetted Fang and Veteran's Medal.
- A hero is made at New journey and kept on this device; skirmishes use the same hero.
- Looks: color, skin, hair, face, eyes, beard, marks, helmet. Leader outfits wait for main art.
- Nicknames and reply choices wait for the story stages.

## Known problems (Stage 3)
- Arcane and Engineer are the weakest starts: each won only 1 of 3 test setups (Martial 2, Ranger 3, Wildborn 2, sword+arcana hybrid 2).
- A strong squad can win some maps with the hero doing nothing, so a win does not prove the hero is balanced.
- Not every Echo, weapon skill level or charm effect is checked for its exact number; the test checks they run without errors.
- The bot plays the hero crudely (it places once and casts on cooldown).
- Gear screens are plain lists; no comparison view.

## v21
- Skirmish has its own hero, saved apart from the journey's, with all gear and Echoes unlocked. The map screen has New hero (N) and Change build (H), plus +10 levels and Weapon level buttons there for testing. Stat requirements still apply.

## v22
- Relic damage doubled after play feedback ("weak up close"): basic 3 to 6, rare 4 to 8, legendary 4.6 to 9.2. Range stays 120. This differs from the Hero Weapons page, which still lists the old numbers.

## v23
- Ranges pulled in after play feedback (Hask covered half the map). Guide: in BTD6 a starting tower reaches about a ninth of the map width. Longest unbuffed units now reach about 235 (was 478) on a 1280 wide map. Melee reach and hero weapon ranges are unchanged.
- Healers can heal themselves (Cook, Herbalist, hero Seal; the Healer, Medic and Bannerman already could).
- Fixed: v20 to v22 crashed when an enemy attacked near a Knight (a setting was deleted by mistake).
- Ranges here differ from the design pages.

## v24 (Stage 4)
- Work continues on branch claude/gifted-cori-5z0l1l.
- New numbers are first guesses: cost, health, range and damage in src/config/crew.js; some ability numbers are inside src/crew/*.js.
- Leaders cost 320, followers 110 to 175.
- The squad picker (Q on the map screen) is skirmish only. The campaign reuses it in Stage 7.
- Morwenna's mind control: the enemy walks back and hits its own side. Bosses can't be taken. Her damage was raised (22 to 34, slightly slower) because she lost every test path.
- Barricades, decoys, the Bear, the tree, Barnaby and a Kinship animal block the road as objects with health.
- Rosalind's box breaks only while she is down.
- Ancient tech: one dead turret on each map wakes at wave 6 and shoots for anyone. With an Engineer on the field, two payments of 150 gold repair and then improve it.

## Known problems (Stage 4)
- Balance is rough. In bot runs Brynja and EverDean lose some paths near wave 20; Kestrane, Rosalind and Osric hold the gate easily.
- "Main and second damage types" covers Ryo, Brynja, Voss, Osric and Rosalind only.
- Vanguard is not yet renamed to Voss in the game.
- All 30 new people use simple placeholder art; some is oversized on the squad screen.

## v25 (Stage 5, trust and bonds)
- Applies to squad skirmishes, saved on the device. The camp screen is squad screen > The Company. Stage 7 moves it to the campfire.
- All 15 leaders are in the company from the start at trust 30. Start over resets it.
- One camp talk per leader per battle: kind reply +10, bad reply -10. Talk lines are placeholders.
- Battle likes are checked automatically for Ryo, Voss, Brynja, Cassia, Aldous, Octavia, Rosalind and Morwenna. The others change only through talk until their systems exist (quests, hunts, journal).
- "Cassia: full Crowns bonus" reads as "won with the gate untouched" until Crowns exist.
- Special Order gives Cassia damage and Octavia speed (the design says wider splash).
- Morwenna/Rosalind split damage is 50/50; Ryo rises twice as fast beside EverDean.
- Test: node tools/stage5-test.js

## v26 (Stages 6 and 7)
- 14 new maps follow the grid layouts on Campaign Maps, drawn as placeholder shapes. The three old maps keep their own layouts.
- Campaign waves are generated from a health budget per wave and each region's enemy pool (src/world/waves.js). Early waves hold back fliers, flocks and resistant kinds.
- Short-road and harder maps have lighter waves (ease, at the bottom of src/world/maps17.js). The bot is weak: it wins most maps; Fogwatch, Wreckers' Cove, Sunderstone and the Last Ascent were losing late and were eased again after the last full run.
- Campaign battles start with 650 gold. Early boss visits have 35% health. Bosses are still Old Greyback until Stage 8.
- Vultures give up after 8 s of circling (they could freeze a wave forever). Fixed a Spearman crash against resistant enemies.
- The battle saves at the start and end of every wave. Speed 1x/2x/3x (F or click), auto-start (G).
- Campaign replaces the old Journey on the title screen (old code is left in, unused).
- Crowns: 30 + 2 per wave, +50 first win; a loss drops 20% there. Potion 50, lantern 60, amulet 120.
- Join quests are simplified checks (gate health, nobody down, potion, amulet). Cassia's "more kills than her" reads as "gate untouched".
- Story lines are short placeholders (src/campaign/stops.js).
- (Fixed in v35: the test menu now works on the campaign.)

## v27 (Stage 8)
- Six bosses follow Region Bosses; every number is a first guess (src/campaign/bosses.js). They replace Old Greyback in the six boss maps.
- Scorched Greyback burns people near it (fire on the fields is not a map effect yet). The False Lighthouse drops a fake light that walks ahead of it.
- "Freezes towers" is read as: the Unchanging freezes the two nearest people for 3 s. It undoes the last 5 s of damage every 16 s; Hush blocks it.
- Choir: 4 singers; one that falls while another still sings rises after 4 s at 60% health.
- Boss reward: pick one of two second-tier weapons or armors you don't own (the named legendary boss gear is still undecided on Notion).
- The Order and the Crownless are story lines on stops. Journal pages land in the Journal. Only Original Gods is open until Stage 9.
- Vanguard now shows as Voss.

## v28 (Stage 9)
- All 15 quests: one 12-wave battle each with the story told as text pages; the walking/searching steps are not playable yet. A simple rule stands in for each twist (Brynja alone, Cassia no kill gold, Lucian stays up, Morwenna nobody down, Octavia gate 50+, Ottoline sits out).
- Reward: keepsake, +25 trust, +5% damage for that leader. Outfits are not in yet.
- Remnants: absorb or keep, then return at the four side stops. Absorbing removes the leader named on Notion.
- Worldeater and Godless are the hero's weapon renamed with its Echo. Godless skips the journal pages and the three parts for now.
- Trials are normal side battles (No Prayers bans Wildborn); "protect Octavia" and the god-self fight are not built.
- Shatter ends with a 5-wave fuse battle.

## v29 (Stage 10, first pass)
- Free Play (from the campaign map) uses joined leaders and your hero on any map; nothing is written back to the campaign.
- Settings: volume, starting speed, auto-start, 3 campaign save slots.
- tools/balance.js lets the bot play the main road in order.

## v30
- Fixed: bosses other than Greyback were walking in early at full strength.
- Eased the coast (Tide) and Wreckers maps after bot runs.

## v31
- Quest searching steps: a simple "click what glows" screen before most quest battles.
- Trial No Prayers: Octavia is in the squad and the trial is lost if she goes down.
- Trial The One Who Took It: Your God Self walks in the last wave, stronger for each leader who left over a Remnant.

## v32
- Leader outfits: a finished quest lets the hero wear that leader's colour (button at the campfire).
- Fixed: the quest board only showed 10 of the ready quests.

## v33
- Campaign end screens now say what changed (Crowns, hero point, who joined) and no longer say "choose a map".

## v34
- The Last Fuse now needs both explorer pages (the wall of names, the last explorer's page) and three charge parts (one per region you win in after Octavia's quest) before Godless can be made. The "elite guards" are not separate fights.

## v35
- The test menu (` key) now has campaign tools (open the map, join all leaders, +500 Crowns, clear the next stop) in place of the old Journey saves and buttons. Campaign save slots are under Settings on the title screen.

## v36

- Campaign: you can place only the followers of leaders you have recruited, plus that class's support (Followers page). The support shelf (H) is off in the campaign. Skirmish and the test tools still allow everything.

## v37

- Introduction: Idris Vell, an old healer who leads every class support, talks you through the first battle. Voss now joins before wave 5 of The road out, with 800 bonus gold and the Bannerman. Idris is not a tower. His name, lines, look and the gold are placeholders.

## v38

- Fixed: a unit could hold an enemy it could not reach or see (claws hero, enemy above or below, or behind a tree), so neither got anywhere. Whoever holds an enemy can now always hit it.

## v39

- Idris floats and drifts around the first map. The intro talk is speech bubbles over the battlefield, the battle waits for your click, and Voss walks in from the edge.

## v40

- Every campaign stop opens as a cut scene on its own map: the hero and speakers walk in and talk in bubbles, narration sits in a box. The Old Greyback choice screen, endings and after-battle screens are unchanged. Anselm and Isolde are placeholder robed figures.

## v41

- New campaign opens with a playable prologue: build your hero, opening narration, wake up in your room, Emberwheat Vale (Tamsin, the traveler's cart, Voss, Magnolia), the book "The Unfinished Adventure", then Idris saves you on the road. Reply choices are flavor only. Skip button bottom right.
- The first page no longer says "I took it. I am sorry." (it gave away the twist). Map 1 only keeps two short Idris lines at the start.
- Still placeholder: room, village and road art; Tamsin and Magnolia figures. The hero shows their armor and weapon from the first scene.

## v42

- Village clothes and no weapon until Magnolia at the forge. The hero maker shows the build's stats, damage, range, HP and Echo.
- The campfire is now a scene you can click: Magnolia, the journal, quest board, map table, trader, Cordelia, the fire, the leaders.
- After the first battle Idris talks, then tours the camp: click all eight (map last). Skip button bottom right. Older saves do not see it.
- Art is still placeholder.

## v43

- The camp tour covers only the smith, leaders and map. Every other spot is explained the first time you click it.
- The trader only passes through: at camp after every third win or hunt, until the next one. Otherwise "Trader (away)".

## v44

- New main menu (Continue, New game, Load game, Settings) over a dusk campfire scene. The old hero and skirmish rows are gone; Skirmish is under Settings.
- Three save slots that save themselves as you play, with Load, Delete and replace. An older campaign moves into a free slot.
- Buttons and panels across the game are rounded and shaded.

## v45

- "Wren" is gone: an unnamed hero is "Traveler" (old saves named Wren too).
- Front cover shows only the hero in village clothes by the fire. No Idris or Voss, no save line.

## v46

- Saving: the prologue resumes where you left it; a battle saves every 2 seconds while you build and when the page closes; Continue drops you back into the battle. Quitting during Voss's arrival replays it instead of losing him.
- Settings: Export saves / Import saves to carry slots to a new version. A warning shows if the viewer cannot save.
- Mid-wave quits still restart that wave.

## v47
Fixes from the first full playtest. New code: `src/campaign/playtest.js`; test: `tools/stage11-test.js`.
- Economy: start gold 650 to 500, wave bonus lower, campaign kill gold x0.7, followers cost x1.6, follower upgrades x0.8 of list (was x0.5).
- Knight Champion line: holds 3 (was 4), less range and damage, knockback 12 (was 30).
- Upgrade tier cap by region: 2, 3, 4, then 5. Hero battle level cap 8 in region 1.
- Bugs: stat points were paid as 1 experience each; hero got no high-ground range; only one side of a split group was announced.
- Stat points: 3 per new main stop, 1 per side stop or hunt, and paid back for stops already won.
- Leader quests are three battles (6, 9, 12 waves) with a regular battle with that leader between.
- No leader slot limit (still one per class). Join scenes for every leader (draft lines). Target button (T). Unit side bar.
- Your tent (stats, outfits, cloak, helmet). Weapon, armor and charm shop shows numbers, class and needs.
- Region 1 Greyback has 55% HP. Elites break free after 7 s. Snow is explained and warned.

## v48
Found by the new four-player test (`tools/persona-test.js speed|quit|cheat|kid`) and a full test run.
- Hunts no longer give stat points (they could be repeated for ever).
- Greyed-out buttons did their thing anyway: equipping weapons without the stats, playing locked endings, starting Free Play early.
- Deleting or replacing a save ignores a second tap inside 0.7 s.
- Controls list shows T. "1 leader joined".
- Stage 2 test brought up to date (40 enemies, decoy has no gate damage, longer boss window).
