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
