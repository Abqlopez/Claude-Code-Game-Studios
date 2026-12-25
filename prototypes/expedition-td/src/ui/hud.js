// PROTOTYPE - NOT FOR PRODUCTION
// ---- HUD --------------------------------------------------------------------------------
function panelBox(r, on, hot) {
  ctx.fillStyle = on ? (hot ? '#5a4628' : '#3e3122') : '#2a241c'; ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.strokeStyle = on ? '#c9a46a' : '#5a4a36'; ctx.lineWidth = 2; ctx.strokeRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2);
}
function drawHUD() {
  ctx.fillStyle = '#2a2118'; ctx.fillRect(0, 0, W, TOP);
  ctx.fillStyle = '#c9a46a'; ctx.fillRect(0, TOP - 3, W, 3);
  text(T.gold(Math.floor(state.gold)), 20, 24, 22, '#ffd75a', 'left', true);
  text(T.gate(Math.ceil(state.gate), tune.gate_hp), 180, 24, 22, state.gate > tune.gate_hp * 0.3 ? '#f2ead2' : '#ff8a7a', 'left', true);
  text(T.wave(state.wave, state.waves.length), 380, 24, 22, '#f2ead2', 'left', true);
  text(T.hero_lv(state.mcLevel), 540, 24, 20, '#9ee7ff', 'left', true);
  let extra = state.node ? state.node.name : M.name;
  if (M.twist === 'villagers' && state.saved + state.lost) extra += T.villagers_saved_lost(state.saved, state.lost);
  if (M.twist === 'tide') extra += T.tide(tidePhase() === 'high' ? 'HIGH' : tidePhase() === 'warn' ? 'rising' : 'low');
  if (M.twist === 'merchants') extra += T.stalls_standing(state.stalls.filter(s => s.hp > 0).length, state.stalls.length);
  text(extra, 690, 24, 16, '#d8c49a', 'left');
  text(state.speed > 1 ? T.speed_x2_f : T.speed_x1_f, 1260, 24, 16, '#c9b48a', 'right');
  let m = '';
  if (state.msgT > 0) m = state.msg;
  else if (!heroUnit()) m = T.place_your_hero_move_the;
  else if (state.phase === 'build') m = T.build_phase_space_start_wave(state.wave + 1);
  if (m) {
    ctx.font = `bold 17px ${FONT}`; const tw = ctx.measureText(m).width + 30;
    ctx.fillStyle = 'rgba(30,22,14,0.85)'; ctx.fillRect(W / 2 - tw / 2 - 60, TOP + 8, tw, 30);
    text(m, W / 2 - 60, TOP + 23, 17, '#fff4d8', 'center', true);
  }
  ctx.fillStyle = '#2a2118'; ctx.fillRect(0, BOTTOM, W, H - BOTTOM);
  ctx.fillStyle = '#c9a46a'; ctx.fillRect(0, BOTTOM, W, 3);
  const hasMc = !!heroUnit();
  shopEntries().forEach((en, i) => {
    const k = en.kind, r = shopRect(i), c = costOf(k), placed = en.pid && state.units.some(v => v.pid === en.pid), gone = en.pid && state.gone[en.pid];
    const on = k === 'mc' ? !hasMc : hasMc && !placed && !gone && state.gold >= c;
    panelBox(r, on, state.placing === k && state.placingPid === (en.pid || null));
    drawPerson(k, r.x + r.w - 17, r.y + 66, 1, state.t * 0.3, { scale: 0.75, weapon: loadout.weapon, plate: loadout.armor === 'plate' });
    text(en.name || KINDS[k].short, r.x + 7, r.y + 16, 14, on || placed ? '#fff4d8' : '#a89880', 'left', true);
    const nf = state.units.filter(v => isFollower(v.kind)).length, lp = isLeader(k) && state.units.some(v => v.kind === k);
    const sub = k === 'mc' ? (hasMc ? T.placed : T.free) : gone === 'dead' ? T.fallen : gone ? T.pulled_back : placed || lp ? T.placed : T.gold_2(c);
    text(sub, r.x + 7, r.y + 37, 13, gone === 'dead' ? '#ff8a7a' : on ? '#ffd75a' : '#a89880', 'left');
    text(en.name ? KINDS[k].short : T.key(i + 1), r.x + 7, r.y + 58, 13, '#c9b48a', 'left');
    const dt0 = k === 'mc' ? WEAPON_TYPE[loadout.weapon] : KIND_TYPE[k];
    if (dt0) { ctx.fillStyle = DTYPES[dt0].c; ctx.beginPath(); ctx.arc(r.x + r.w - 9, r.y + 10, 5, 0, 7); ctx.fill(); }
  });
  const mc = heroUnit(), ready = mc && mc.down <= 0 && state.strikeCd <= 0, ready2 = mc && mc.down <= 0 && state.skillCd <= 0;
  panelBox(STRIKE_RECT, ready, false);
  text(T.q_strike, STRIKE_RECT.x + 37, STRIKE_RECT.y + 24, 14, ready ? '#9ee7ff' : '#a89880', 'center', true);
  text(state.strikeCd > 0 ? T.s(Math.ceil(state.strikeCd)) : mc ? T.ready : '-', STRIKE_RECT.x + 37, STRIKE_RECT.y + 50, 13, '#c9b48a');
  panelBox(SKILL_RECT, ready2, false);
  text(T.w + WEAPONS[loadout.weapon].skill, SKILL_RECT.x + 37, SKILL_RECT.y + 24, 14, ready2 ? '#9ee7ff' : '#a89880', 'center', true);
  text(state.skillCd > 0 ? T.s(Math.ceil(state.skillCd)) : mc ? T.ready : '-', SKILL_RECT.x + 37, SKILL_RECT.y + 50, 13, '#c9b48a');
  const u = state.selected;
  if (u) {
    const st = stats(u);
    text(KINDS[u.kind].short + (u.high ? T.hill : ''), 796, BOTTOM + 20, 14, '#fff4d8', 'left', true);
    text(T.hp(Math.ceil(u.hp), Math.round(st.maxhp)), 796, BOTTOM + 40, 13, '#c9b48a', 'left');
    const line3 = u.kind === 'houndmaster' ? T.hounds(state.units.filter(h => h.pet === u.id).length) : u.kind === 'support' ? T.heal_n(st.heal) : isSupport(u.kind) ? T.support_job[u.kind] : u.kind === 'merchant' ? `+${Math.round(st.income)} / ${tune.merchant_tick}s` : T.dmg_n(st.dmg.toFixed(1));
    text(line3, 796, BOTTOM + 58, 13, '#c9b48a', 'left');
    const dt1 = dtypeOf(u);
    if (dt1 && u.kind !== 'support' && !isSupport(u.kind)) { ctx.font = `13px ${FONT}`; text(DTYPES[dt1].name, 796 + ctx.measureText(line3).width + 10, BOTTOM + 58, 13, DTYPES[dt1].c, 'left', true); }
    if ((u.bonds || []).length) text(u.bonds.map(b => b.name).join(', '), 796, BOTTOM + 76, 13, '#ffd75a', 'left');
    else if (isSupport(u.kind)) text(leaderFor(u) ? T.class_buff : T.no_leader_aura, 796, BOTTOM + 76, 13, leaderFor(u) ? '#ffd75a' : '#a89880', 'left');
    else if (isFollower(u.kind)) text(leaderFor(u) ? T.aura(Math.round(100 * (KINDS[u.kind].cls === 'ranger' ? tune.ranger_buff : tune.martial_buff)), KINDS[u.kind].cls === 'ranger' ? T.range : T.damage) : T.no_leader_aura, 796, BOTTOM + 76, 13, leaderFor(u) ? '#ffd75a' : '#a89880', 'left');
    else if (isLeader(u.kind)) text(T.leader((u.kind === 'ryo' && u.c >= 4) || u.kind === 'hask' || u.kind === 'cassia' ? T.hits_flyers : T.ground), 796, BOTTOM + 76, 13, '#ffd75a', 'left');
    if (u.kind === 'cassia' && u.c >= 1) text(T.bounty_gold_this_wave(state.bountyPaid, tune.bounty_cap, u.c >= 5 ? T.most_wanted_collected(u.collected || 0) : ''), 892, BOTTOM - 14, 14, '#ffd75a', 'left', true);
    if (u.kind === 'mc') {
      const can = state.phase === 'build';
      const gear = [[T.u_weapon, WEAPONS[loadout.weapon].name, `W: ${WEAPONS[loadout.weapon].skill}`], [T.i_armor, ARMORS[loadout.armor], loadout.armor === 'plate' ? T.tough_slower : T.light]];
      for (let p = 0; p < 2; p++) {
        const r = UP_RECT[p]; panelBox(r, can, false);
        text(gear[p][0], r.x + 10, r.y + 18, 14, '#fff4d8', 'left', true);
        text(gear[p][1] + ' · ' + gear[p][2], r.x + 10, r.y + 40, 13, '#9ee7ff', 'left');
        text(can ? T.click_to_swap : T.swap_between_waves, r.x + 10, r.y + 60, 13, '#a89880', 'left');
      }
    } else if (isLeader(u.kind)) {
      for (let p = 0; p < 3; p++) {
        const r = UP3_RECT[p], tier = tierOf(u, p), ok = canUpLeader(u, p), c = tier < 5 ? upPrice(u, tier) : 0;
        panelBox(r, ok && state.gold >= c, false);
        text(`${'UIO'[p]} ${KINDS[u.kind].paths[p]}`, r.x + 7, r.y + 14, 13, '#fff4d8', 'left', true);
        text('|'.repeat(tier) + '.'.repeat(5 - tier), r.x + 7, r.y + 30, 13, '#ffd75a', 'left', true);
        if (ok) { text(KINDS[u.kind].tiers[p][tier], r.x + 7, r.y + 48, 12, '#bff0a0', 'left'); text(T.gold_2(c), r.x + 7, r.y + 64, 12, state.gold >= c ? '#ffd75a' : '#a89880', 'left'); }
        else text(capReason(u, p), r.x + 7, r.y + 52, 11, '#a89880', 'left');
      }
      panelBox(SELL_RECT, true, false);
      text(T.x_sell, SELL_RECT.x + 36, SELL_RECT.y + 24, 14, '#fff4d8', 'center', true);
      text(`+${Math.floor(u.spent * tune.sell_refund)}`, SELL_RECT.x + 36, SELL_RECT.y + 50, 14, '#ffd75a');
    } else {
      for (let p = 0; p < 2; p++) {
        const r = UP_RECT[p], tier = p === 0 ? u.a : u.b, ok = canUp(u, p), c = tier < 4 ? upPrice(u, tier) : 0;
        panelBox(r, ok && state.gold >= c, false);
        text(`${p === 0 ? T.u : T.i} ${KINDS[u.kind].paths[p]} ${'|'.repeat(tier)}${'.'.repeat(4 - tier)}`, r.x + 10, r.y + 18, 14, '#fff4d8', 'left', true);
        if (ok) { text(KINDS[u.kind].tiers[p][tier], r.x + 10, r.y + 40, 13, '#bff0a0', 'left'); text(T.gold_2(c), r.x + 10, r.y + 60, 13, state.gold >= c ? '#ffd75a' : '#a89880', 'left'); }
        else text(capReason(u, p), r.x + 10, r.y + 46, 13, '#a89880', 'left');
      }
      panelBox(SELL_RECT, true, false);
      text(T.x_sell, SELL_RECT.x + 36, SELL_RECT.y + 24, 14, '#fff4d8', 'center', true);
      text(`+${Math.floor(u.spent * tune.sell_refund)}`, SELL_RECT.x + 36, SELL_RECT.y + 50, 14, '#ffd75a');
    }
  } else text(T.click_a_person_to_see, 900, BOTTOM + 44, 14, '#a89880', 'left');
  if (state.mode !== 'journey') { panelBox(SHELF_RECT, true, supportShelf); text(supportShelf ? T.back_to_squad : T.show_supports, SHELF_RECT.x + SHELF_RECT.w / 2, SHELF_RECT.y + 12, 13, '#fff4d8', 'center', true); }
  drawAbilities();
}
