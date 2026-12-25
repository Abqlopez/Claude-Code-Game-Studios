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
