// PROTOTYPE - NOT FOR PRODUCTION
// ---- Scenes -----------------------------------------------------------------------------
function startMap(i) { loadMap(i); reset(); scene = 'play'; }
const scenes = {
  figures: {
    update(dt) { state.t += dt; },
    draw() {
      clear('#6f9a4c'); text(T.figures, W / 2, 50, 32, '#fff', 'center', true);
      const people = ['mc', 'archer', 'shield', 'support', 'hunter', 'merchant', 'villager'], foes = ['brushhare', 'tuskback', 'fieldrats', 'badger', 'kite', 'greyback'];
      const names = { mc: T.hero, archer: T.archer, shield: T.shield_fighter, support: T.support, hunter: T.hunter, merchant: T.merchant, villager: T.villager };
      people.forEach((k, i) => { const x = 110 + i * 176; drawPerson(k, x, 290, 1, state.t); text(names[k], x, 320, 18, '#fff', 'center', true); });
      foes.forEach((k, i) => { const x = 130 + i * 204; drawEnemy(k, x, 580, 1, state.t); text(ENEMY[k].name, x, 610, 18, '#fff', 'center', true); });
    },
  },
  title: {
    update() {
      const items = titleItems();
      if (pressed('ArrowUp')) titleSel = (titleSel + items.length - 1) % items.length;
      if (pressed('ArrowDown')) titleSel = (titleSel + 1) % items.length;
      titleSel = Math.min(titleSel, items.length - 1);
      let pick = (pressed('Enter') || pressed('Space')) ? titleSel : -1;
      items.forEach((_, i) => { if (pressed('Digit' + (i + 1))) pick = i; });
      while (clicks.length) { const c = clicks.shift(); items.forEach((_, i) => { if (inR(titleRect(i), c.x, c.y)) pick = i; }); }
      if (pick >= 0) { if (items[pick].id !== 'new') confirmNew = false; titleSel = pick; titleAction(items[pick].id); }
    },
    draw() {
      drawGround(); ctx.fillStyle = 'rgba(25,18,10,0.75)'; ctx.fillRect(0, 0, W, H);
      text(TITLE, W / 2, 90, 68, '#ffe2a0', 'center', true);
      text(BUILD, W - 16, H - 16, 13, '#a89880', 'right');
      text(T.your_hero_is_the_main, W / 2, 150, 21, '#f2ead2');
      ['mc', 'archer', 'shield', 'support', 'hunter', 'merchant'].forEach((k, i) => drawPerson(k, W / 2 - 300 + i * 120, 260, 1, clock.now()));
      titleItems().forEach((it, i) => {
        const R = titleRect(i), on = i === titleSel;
        panelBox(R, true, on);
        text(`${i + 1}  ${it.label}`, R.x + R.w / 2, R.y + 23, 19, on ? '#ffe2a0' : '#f2ead2', 'center', true);
      });
      CONTROLS.forEach((c, i) => text(c, W / 2, 500 + i * 30, 16, '#d8c8a8'));
      text('Arrows and Enter, a number key, or click', W / 2, H - 40, 18, '#fff', 'center', true);
    },
  },
  journey: {
    update() {
      const next = NODE(J.node).next;
      next.forEach((id, i) => { if (pressed('Digit' + (i + 1))) goNode(id); });
      while (scene === 'journey' && clicks.length) {
        const c = clicks.shift();
        for (const id of next) { const q = nodeXY(NODE(id)); if (Math.hypot(c.x - q.x, c.y - q.y) < 40) { goNode(id); break; } }
        if (c.y > 578 && c.x > 40 && c.x < 204) openHero('journey');
      }
      if (pressed('KeyH')) openHero('journey');
      if (pressed('Escape')) scene = 'title';
      if (J.over && pressed('Enter')) scene = 'end';
    },
    draw: drawJourney,
  },
  squad: {
    update() {
      const live = J.roster.filter(r => !r.dead);
      const toggle = r => {
        if (!r || r.injured > 0) { sfx.deny(); return; }
        if (squadPick.includes(r.pid)) squadPick = squadPick.filter(q => q !== r.pid);
        else if (squadPick.length < slots()) squadPick.push(r.pid);
        else { sfx.deny(); return; }
        sfx.place();
      };
      live.forEach((r, i) => { if (pressed('Digit' + (i + 1))) toggle(r); });
      while (clicks.length) { const c = clicks.shift(); live.forEach((r, i) => { if (inR(squadRect(i), c.x, c.y)) toggle(r); }); }
      if (pressed('Escape')) scene = 'journey';
      else if (pressed('Enter') || pressed('Space')) startJourneyBattle();
    },
    draw: drawSquad,
  },
  note: {
    update() {
      note.shop.forEach((it, i) => { if (pressed('Digit' + (i + 1))) buy(it); });
      while (clicks.length) { const c = clicks.shift(); note.shop.forEach((it, i) => { if (inR(noteShopRect(i), c.x, c.y)) buy(it); }); }
      if (pressed('KeyH') && !J.over) openHero('note');
      else if (pressed('Enter') || pressed('Space')) scene = J.over ? 'end' : 'journey';
    },
    draw: drawNote,
  },
  create: { update() { clickButtons(); if (pressed('Escape')) scene = 'title'; }, draw() { drawCreate(); } },
  loot: { update() { clickButtons(); }, draw() { drawLoot(); } },
  ending: { update() { clickButtons(); }, draw() { drawEnding(); } },
  settings: { update() { clickButtons(); if (pressed('Escape')) scene = 'title'; }, draw() { drawSettings(); } },
  search: { update() { clickButtons(); if (pressed('Escape')) scene = 'quests'; }, draw() { drawSearch(); } },
  quests: { update() { clickButtons(); if (pressed('Escape')) scene = 'campfire'; }, draw() { drawQuestBoard(); } },
  choice: { update() { clickButtons(); }, draw() { drawChoice(); } },
  remnant: { update() { clickButtons(); }, draw() { drawRemnant(); } },
  story: { update() { storyStep(); }, draw() { drawStory(); } },
  bear: { update() { clickButtons(); }, draw() { drawBear(); } },
  route: { update() { clickButtons(); if (pressed('Escape')) leaveCamp(); }, draw() { drawRoute(); } },
  campfire: { update() { clickButtons(); if (pressed('Escape')) scene = 'route'; }, draw() { drawCampfire(); } },
  campsquad: { update() { clickButtons(); if (pressed('Escape')) scene = 'campfire'; }, draw() { drawCampSquad(); } },
  trader: { update() { clickButtons(); if (pressed('Escape')) scene = 'campfire'; }, draw() { drawTrader(); } },
  journal: { update() { clickButtons(); if (pressed('Escape')) scene = 'campfire'; }, draw() { drawJournal(); } },
  cordelia: { update() { if (clicks.length || pressed('Escape') || pressed('Enter') || pressed('Space')) { clicks.length = 0; scene = 'campfire'; } }, draw() { drawCordelia(); } },
  atlas: { update() { clickButtons(); if (pressed('Escape')) scene = 'maps'; }, draw() { drawAtlas(); } },
  company: { update() { clickButtons(); if (pressed('Escape')) scene = 'squad'; }, draw() { drawCompany(); } },
  squad: { update() { clickButtons(); if (pressed('Escape') || pressed('KeyQ')) scene = 'maps'; }, draw() { drawSquadScreen(); } },
  hero: { update() { clickButtons(); if (pressed('Enter') || pressed('Escape') || pressed('KeyH')) scene = heroBack; }, draw() { drawHero(); } },
  end: {
    update() { if (pressed('Enter') || clicks.length) { clicks.length = 0; clearJ(); J = null; titleSel = 0; scene = 'title'; } },
    draw: drawEnd,
  },
  maps: {
    update() {
      if (pressed('ArrowLeft')) mapSel = (mapSel + 2) % 3;
      if (pressed('ArrowRight')) mapSel = (mapSel + 1) % 3;
      if (pressed('KeyL')) testSquad = (testSquad + 1) % 7;
      ['Digit1', 'Digit2', 'Digit3'].forEach((c, i) => { if (pressed(c)) startMap(i); });
      if (scene === 'maps' && (pressed('Enter') || pressed('Space'))) startMap(mapSel);
      while (scene === 'maps' && clicks.length) { const c = clicks.shift(); for (let i = 0; i < 3; i++) if (inR(cardRect(i), c.x, c.y)) { if (testSquad === SQUAD) testSquad = 0; startMap(i); } if (inR(MAP_SQUAD, c.x, c.y)) openSquad(); if (inR(MAP_ATLAS, c.x, c.y)) openAtlas(); mapClick(c); }
      if (pressed('KeyN')) openCreate();
      if (pressed('KeyQ')) openSquad();
      if (pressed('KeyH')) openHero('maps');
      clicks.length = 0;
    },
    draw() {
      clear('#1f1a12');
      text(T.choose_a_map, W / 2, 80, 44, '#ffe2a0', 'center', true);
      text('Arrows or 1-3, Enter to start. Different maps need different plans.', W / 2, 128, 18, '#d8c8a8');
      for (let i = 0; i < 3; i++) drawMapCard(i);
      drawMapHeroButtons();
      text(T.hero_gear_carries_over(HWEAPONS[hero.weapon].name, HARMOR[hero.armor].name), W / 2, 630, 17, '#9ee7ff');
      text(T.l_leader_test_squad(testSquad === 6 ? T.brynja_brynja_berserker_axe_thrower : testSquad === 5 ? T.vanguard_vanguard_knight_spearman_archer : testSquad === 4 ? T.full_team_ryo_swarms_hask : testSquad === 3 ? T.cassia_cassia_catchpole_arbalist_shield : testSquad === 2 ? T.hask_hask_houndmaster_archer_shield : testSquad ? T.ryo_ryo_ninja_monk_archer : T.off_old_towers), W / 2, 662, 18, testSquad ? '#ffd75a' : '#d8c8a8', 'center', true);
    },
  },
  play: {
    update(dt) {
      if (pressed('KeyP') || (pressed('Escape') && !state.placing)) { scene = 'pause'; clicks.length = 0; return; }
      if (pressed('Escape')) state.placing = null;
      if (pressed('KeyF')) state.speed = state.speed % 3 + 1;
      if (pressed('KeyG')) state.auto = !state.auto;
      if (state.auto && state.phase === 'build' && state.wave > 0) { state.autoT = (state.autoT || 0) + dt; if (state.autoT > 2) { state.autoT = 0; startWave(); } } else state.autoT = 0;
      const mv = 420 * dt;
      if (down.has('ArrowLeft')) mouse.x -= mv; if (down.has('ArrowRight')) mouse.x += mv;
      if (down.has('ArrowUp')) mouse.y -= mv; if (down.has('ArrowDown')) mouse.y += mv;
      mouse.x = Math.max(0, Math.min(W, mouse.x)); mouse.y = Math.max(TOP, Math.min(H, mouse.y));
      shopEntries().forEach((_, i) => { if (pressed('Digit' + (i + 1))) choose(i); });
      if (pressed('Enter') && state.placing) placeAt(mouse.x, mouse.y);
      while (clicks.length) {
        const c = clicks.shift();
        if (c.right) { state.placing = null; state.selected = null; } else trySelectOrPlace(c.x, c.y);
      }
      if (pressed('KeyU')) upgrade(0);
      if (pressed('KeyI')) upgrade(1);
      if (pressed('KeyO')) upgrade(2);
      if (pressed('KeyX') || pressed('Delete')) sell();
      if (pressed('KeyH')) toggleShelf();
      if (pressed('KeyQ')) castEcho();
      if (pressed('KeyE')) useAbility(0);
      if (pressed('KeyR')) useAbility(1);
      if (pressed('KeyT')) useAbility(2);
      ['KeyY', 'KeyJ', 'KeyK', 'KeyL'].forEach((c, i) => { if (pressed(c)) useAbility(3 + i); });
      if (pressed('KeyW')) castEcho();
      if (pressed('Space')) startWave();
      for (let i = 0; i < state.speed && scene === 'play'; i++) simStep(dt);
    },
    draw() { drawWorld(); drawHUD(); },
  },
  pause: {
    update() { if (pressed('KeyP') || pressed('Escape')) scene = 'play'; clicks.length = 0; },
    draw() { scenes.play.draw(); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 0, W, H); text(T.paused, W / 2, H / 2, 56, '#fff', 'center', true); text(T.p_to_resume, W / 2, H / 2 + 50, 22, '#ddd'); },
  },
  over: {
    update() {
      if (camp) { if (pressed('Enter') || clicks.length) scene = 'route'; if (pressed('KeyR') && state.stop) playStop(state.stop); clicks.length = 0; return; }
      if (state.mode === 'journey') { if (pressed('Enter')) finishJourneyBattle(false); clicks.length = 0; return; }
      if (pressed('KeyR')) { reset(); scene = 'play'; } else if (pressed('Enter')) scene = 'maps'; clicks.length = 0;
    },
    draw() {
      scenes.play.draw(); ctx.fillStyle = 'rgba(30,0,0,0.55)'; ctx.fillRect(0, 0, W, H);
      text(state.gained || T.game_over, W / 2, H / 2 - 50, 54, '#ffb0a0', 'center', true);
      text(T.you_held_until_wave(M.name, state.wave), W / 2, H / 2 + 10, 24, '#f2ead2');
      text(camp ? (state.stop ? T.camp_retry : T.camp_back) : state.mode === 'journey' ? T.enter_fall_back_and_carry : T.r_retry_this_map_enter, W / 2, H / 2 + 60, 24, '#fff');
      drawCampNote();
    },
  },
  results: {
    update() {
      if (camp) { if (pressed('Enter') || clicks.length) afterBattle(); clicks.length = 0; return; }
      if (state.mode === 'journey') { if (pressed('Enter')) finishJourneyBattle(true); clicks.length = 0; return; }
      if (pressed('KeyR')) { reset(); scene = 'play'; } else if (pressed('Enter')) scene = 'maps'; clicks.length = 0;
    },
    draw() {
      scenes.play.draw(); ctx.fillStyle = 'rgba(10,20,0,0.55)'; ctx.fillRect(0, 0, W, H);
      text(state.gained, W / 2, H / 2 - 60, 56, '#ffe2a0', 'center', true);
      text(T.all_waves_held_gate_hero(state.waves.length, Math.ceil(state.gate), tune.gate_hp, state.mcLevel), W / 2, H / 2 + 4, 22, '#f2ead2');
      text(camp ? T.enter_carry_on : state.mode === 'journey' ? T.enter_carry_on : T.r_play_this_map_again, W / 2, H / 2 + 56, 24, '#fff');
      drawCampNote();
    },
  },
};
