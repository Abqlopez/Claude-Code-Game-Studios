# Expedition TD

Design lives in Notion (Full Game Handoff, 2026-12-24). Decisions: `CHOICES.md`.

```sh
node build.js            # play.html, to try changes
node build.js 18         # releases/expedition-td-v18.html
node tools/menu-test.js  # saves and test menu
node tools/parity.js     # same play as v16 (about 5 minutes; only meaningful until Stage 1 changes the rules)
```

Stage 1 checks:

```sh
node tools/stage1-test.js    # supports, statuses, golden rule fixes
node tools/supports-test.js  # bot runs with and without supports (about 6 minutes)
```

Stage 2 checks:

```sh
node tools/stage2-test.js    # all 32 enemies and their rules
node tools/maps-test.js      # the bot on every map with every squad
node tools/stage4-test.js    # every leader on every path with followers (about 20 minutes; add quick)
```

Stage 3 checks:

```sh
node tools/stage3-test.js        # all gear runs, the rules, six builds play 20 waves (a few minutes)
node tools/stage3-test.js quick  # the same without the 20-wave games
```
