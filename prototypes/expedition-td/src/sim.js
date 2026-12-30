// PROTOTYPE - NOT FOR PRODUCTION
function updateBonds() { for (const u of state.units) u.bonds = u.down > 0 ? [] : bondsAt(u.kind, u.x, u.y, u); }

function simUnits(dt) {
  state.huntOn = !!haskUp(5, 'c'); state.trapMaster = !!haskUp(5, 'b');
  movePets(dt);
  for (const u of state.units.filter(v => v.dead)) removeUnit(u);
  updateBonds();
  updateSupports(dt);
  tickHero(dt);
  for (const f of state.flares) { f.t -= dt; for (const e of state.enemies) if (rdist(e, f) <= f.r) e.revealT = Math.max(e.revealT || 0, NUM.simUnits.revealT); }
  state.flares = state.flares.filter(f => f.t > 0);
  for (const l of state.units) if (l.kind === 'cassia' && l.b >= NUM.simUnits.b_limit && l.down <= 0) for (const e of state.enemies) if (rdist(e, l) <= stats(l).range) e.revealT = Math.max(e.revealT || 0, NUM.simUnits.revealT_2); // Full Arsenal: her whole range stays lit
  for (const u of state.units) {
    SRC = u; u.rushT = Math.max(0, (u.rushT || 0) - dt);
    u.anim += dt; u.flash = Math.max(0, u.flash - dt); u.blind = false;
    u.leadRallyT = Math.max(0, (u.leadRallyT || 0) - dt); u.rallyT = Math.max(0, u.rallyT - dt); u.unbreakT = Math.max(0, u.unbreakT - dt); u.unbreakCd = Math.max(0, u.unbreakCd - dt);
    if (u.down > 0) {
      let mul = 1;
      for (const s of state.units) if (s.kind === 'support' && s.down <= 0 && s.a >= 3 && rdist(s, u) <= stats(s).range) mul = NUM.simUnits.mul;
      if (isFollower(u.kind) && state.units.some(m => m.kind === 'monk' && m !== u && m.b >= 3 && m.down <= 0 && rdist(m, u) <= NUM.simUnits.rdist_limit)) mul = NUM.simUnits.mul_2; // Meditation
      if (u.kind === 'cassia') mul *= tune.slippery_up; // Slippery
      if (CREW[u.kind] && CREW[u.kind].downed) CREW[u.kind].downed(u, dt);
      if (stationFast(u)) mul = Math.max(mul, SUP.medic.rise); // Field Hospital
      u.down -= dt * mul;
      if (u.down <= 0 && ((state.mode === 'journey' && u.pid) || companyLeader(u))) { // nobody came: they die. Someone in range: they get up, hurt
        const helper = state.units.find(h => h !== u && h.down <= 0 && (h.kind === 'support' || h.kind === 'mc' || isSupport(h.kind)) && rdist(h, u) <= stats(h).range);
        if (!helper) {
          u.dead = true; state.outcomes[u.pid || u.kind] = 'dead'; state.gone[u.pid || u.kind] = 'dead'; if (!u.name) u.name = KINDS[u.kind].short; sfx.lose();
          say(T.died_nobody_reached_them_in(u.name), 4); fx({ type: 'text', x: u.x, y: u.y - 50, s: u.name + T.died, c: '#ff6a5a', t: 2 });
          continue;
        }
        state.outcomes[u.pid || u.kind] = 'injured';
      }
      if (u.down <= 0) { u.down = 0; u.hp = stats(u).maxhp * NUM.simUnits.hp; if (u.kind === 'brynja') { u.rematchT = tune.rematch_time; fx({ type: 'text', x: u.x, y: u.y - 68, s: T.rematch, c: '#ff9a5a', t: 1.4 }); } u.frenzy = 0; sfx.up(); fx({ type: 'text', x: u.x, y: u.y - 50, s: T.back_up, c: '#bff0a0', t: 1 }); }
      continue;
    }
    for (const k of ['stoneT', 'knockT', 'noHealT', 'dizzyT']) if (u[k] > 0) u[k] -= dt;
    if ((u.stoneT > 0 || u.knockT > 0 || u.noHealT > 0) && cleansed(u)) u.stoneT = u.knockT = u.noHealT = 0;
    if (state.phase !== 'wave' || flooded(u) || u.stoneT > 0 || u.knockT > 0) continue;
    if (u.marchT > 0) u.marchT -= dt; else u.marchK = u.marchD = u.marchCut = 0;
    if (u.broken) continue;
    const st = stats(u), rate = (st.rate || 1) * inspireMul(u);
    u.cd -= dt; u.abil -= dt; u.abil2 -= dt; u.snareCd = (u.snareCd || 0) - dt;
    if (u.kind === 'merchant') {
      if (u.cd <= 0) { u.cd = tune.merchant_tick; const g = Math.round(st.income); state.gold += g; fx({ type: 'text', x: u.x, y: u.y - 56, s: '+' + g, c: '#ffd75a', t: 0.9 }); sfx.gold(); }
      if (u.b >= 4 && u.abil <= 0) { u.abil = NUM.simUnits.abil; state.gold += NUM.simUnits.gold; fx({ type: 'text', x: u.x, y: u.y - 70, s: T.lucky_find_40, c: '#ffd75a', t: 1.2 }); }
      continue;
    }
    if (u.kind === 'support') {
      if (u.cd <= 0) {
        const allies = state.units.filter(v => v.down <= 0 && v.hp < stats(v).maxhp && rdist(v, u) <= st.range);
        if (allies.length) {
          allies.sort((p, q) => p.hp / stats(p).maxhp - q.hp / stats(q).maxhp);
          for (const v of st.area ? allies : [allies[0]]) { if (v.noHealT > 0) continue; v.hp = Math.min(stats(v).maxhp, v.hp + st.heal); fx({ type: 'heal', x: v.x, y: v.y - 20, t: 0.6 }); }
          u.cd = 1 / rate;
        }
      }
      if (u.a >= 4 && u.abil <= 0) {
        u.abil = NUM.simUnits.abil_2; fx({ type: 'ring', x: u.x, y: u.y, r: st.range * 1.5, t: 0.7, c: '#9dff9d', fill: true });
        for (const v of state.units) if (rdist(v, u) <= st.range * NUM.simUnits.rdist_limit_2) { if (v.down > 0) v.down = NUM.simUnits.down; else v.hp = stats(v).maxhp; }
        sfx.up();
      }
      if (u.b >= 4 && u.abil <= 0) {
        u.abil = NUM.simUnits.abil_3; fx({ type: 'ring', x: u.x, y: u.y, r: st.range, t: 0.7, c: '#ffcf6a', fill: true });
        for (const v of state.units) if (rdist(v, u) <= st.range) v.rallyT = NUM.simUnits.rallyT;
        sfx.level();
      }
      continue;
    }
    if (u.kind === 'captain' && u.a >= 5 && u.abil <= 0) { // Rally: followers in the aura swing twice as fast for a moment
      u.abil = NUM.simUnits.abil_4; const r = auraRange(u);
      for (const f of state.units) if (isFollower(f.kind) && rdist(f, u) <= r) f.leadRallyT = NUM.simUnits.leadRallyT;
      fx({ type: 'ring', x: u.x, y: u.y, r, t: 0.7, c: '#ffd75a', fill: true }); sfx.level();
    }
    const inRange = enemiesInRange(u, st.range, st.air);
    const foes = MELEE.has(u.kind) ? inRange : inRange.filter(e => isAir(e) || hasLos(u, e.x, aimY(e)));
    for (const e of state.enemies) if (e.blockedBy === u && e.hp > 0 && !hidden(e) && !foes.includes(e)) foes.push(e); // always hit what you hold, hero included
    if (u.aim) aimSort(u, foes);
    if (inRange.length && !foes.length) u.blind = true;
    if (u.kind === 'shield') {
      if (u.b >= 3 && u.abil <= 0 && foes.length) {
        const big = u.b >= 4 && (u.big || 0) <= 0, r = big ? NUM.simUnits.r : NUM.simUnits.r_2, d = big ? NUM.simUnits.d : NUM.simUnits.d_2;
        fx({ type: 'ring', x: u.x, y: u.y, r, t: 0.45, c: big ? '#ffd27a' : '#e0c090', fill: true }); sfx.slam();
        for (const e of state.enemies) if (e.hp > 0 && !hidden(e) && !isAir(e) && rdist(e, u) <= r) { hurtEnemy(e, d, false, 'might'); if (big) e.stun = Math.max(e.stun, NUM.simUnits.stun); }
        u.abil = NUM.simUnits.abil_5; if (big) u.big = NUM.simUnits.big;
      }
      if (u.big > 0) u.big -= dt;
    }
    if (u.kind === 'hunter') {
      if (u.a >= 4 && u.abil <= 0) { // Flock breaker
        const air = enemiesInRange(u, st.range * NUM.simUnits.enemiesInRange, true).filter(isAir);
        if (air.length) { u.abil = NUM.simUnits.abil_6; for (const e of air) hurtEnemy(e, NUM.simUnits.hurtEnemy, false, 'finesse'); fx({ type: 'ring', x: u.x, y: u.y - 40, r: st.range * 1.5, t: 0.5, c: '#bfe6ff' }); sfx.strike(); }
      }
      if (u.b >= 4 && u.abil2 <= 0 && foes.length) { // Pin the leader
        const lead = [...foes].sort((p, q) => progress(q) - progress(p))[0];
        u.abil2 = NUM.simUnits.abil2; hurtEnemy(lead, NUM.simUnits.hurtEnemy_2, false, 'finesse'); lead.stun = Math.max(lead.stun, lead.kind === 'greyback' ? NUM.simUnits.stun_alpha : NUM.simUnits.stun_2);
        fx({ type: 'text', x: lead.x, y: aimY(lead) - 24, s: T.pinned, c: '#ffe28a', t: 1 }); sfx.hit();
      }
    }
    specials(u, st, foes, dt);
    if (u.kind === 'hask') haskSpecials(u, st, dt);
    followerSpecials(u, st, foes, dt);
    if (u.kind === 'vanguard') vanguardSpecials(u, st, dt);
    if (u.kind === 'cassia') cassiaSpecials(u, st, foes, dt);
    if (u.kind === 'catchpole') catchpoleSpecials(u, dt);
    if (CREW[u.kind]) crewUpdate(u, st, foes, dt);
    if (!foes.length) continue;
    u.face = foes[0].x < u.x ? -1 : 1;
    if (u.kind === 'archer' && u.a >= 4 && u.abil <= 0) { u.abil = NUM.simUnits.abil_7; u.storm = NUM.simUnits.storm; fx({ type: 'storm', x: u.x, y: u.y, r: st.range, t: 2 }); sfx.strike(); }
    if (u.storm > 0) { u.storm -= dt; for (const e of foes) hurtEnemy(e, NUM.simUnits.hurtEnemy_3 * dt, false, 'finesse'); }
    if (u.kind === 'archer' && u.b >= 4 && u.abil2 <= 0) {
      const far = enemiesInRange(u, st.range * NUM.simUnits.enemiesInRange_2, true).filter(e => isAir(e) || hasLos(u, e.x, aimY(e))).sort((p, q) => q.hp - p.hp)[0];
      if (far) { u.abil2 = NUM.simUnits.abil2_2; shoot(u, far, 'snipe', NUM.simUnits.shoot); sfx.shot(); }
    }
    if (u.cd > 0) continue;
    u.cd = 1 / rate;
    if (u.sup && u.sup.echo && (u.echoN = (u.echoN || 0) + 1) % SUP.wardweaver.echo === 0) u.cd = 0.1; // Echo: it repeats itself
    foes.sort((p, q) => ((q.markT > 0) - (p.markT > 0)) || (u.kind === 'ninja' ? camo(q) - camo(p) : 0) || (progress(q) - progress(p))); // Marked enemies first; the Ninja goes for camo
    if (u.kind === 'mc') {
      heroAttack(u, st, foes);
    } else if (CREW[u.kind]) {
      crewAttack(u, st, foes);
    } else if (u.kind === 'archer') {
      for (let i = 0; i < Math.min(st.shots, foes.length); i++) {
        const crit = st.crit && rng() < NUM.simUnits.rng_limit;
        shoot(u, foes[i], 'arrow', st.dmg * (crit ? NUM.simUnits.shoot_2 : 1), { pierce: st.pierce, crit, bleed: u.a >= 2, punct: u.b >= 2 });
      }
      sfx.shot();
    } else if (u.kind === 'hunter') {
      const air = foes.find(isAir), e = air || foes[0];
      const snare = u.b >= 1 && !isAir(e) && (u.snareCd || 0) <= 0; if (snare) u.snareCd = tune.snare_every;
      shoot(u, e, 'arrow', st.dmg * (isAir(e) ? st.airMul : 1), { net: u.a >= 3 && isAir(e), mark: u.b >= 2, snare }); sfx.shot();
    } else if (u.kind === 'ryo') {
      ryoAttack(u, st, foes);
      if (u.a >= 3) u.cd *= (u.a >= 5 ? NUM.simUnits.cd_a5 : NUM.simUnits.cd) * NUM.simUnits.cd_2; // a combo takes longer than one swing
    } else if (u.kind === 'vanguard') {
      vanguardAttack(u, st, foes);
    } else if (u.kind === 'brynja') {
      brynjaAttack(u, st, foes);
    } else if (u.kind === 'berserker') {
      berserkerAttack(u, st, foes);
    } else if (u.kind === 'axethrower') {
      axeAttack(u, st, foes);
    } else if (u.kind === 'knight') {
      knightAttack(u, st, foes);
    } else if (u.kind === 'spearman') {
      spearmanAttack(u, st, foes);
    } else if (u.kind === 'hask') {
      haskShoot(u, st, foes);
    } else if (u.kind === 'cassia') {
      cassiaShoot(u, st, foes, rate);
    } else if (u.kind === 'arbalist') {
      arbalistShoot(u, st, foes);
    } else if (u.kind === 'catchpole') {
      for (const e of foes.slice(0, st.targets)) { hurtEnemy(e, st.dmg, false, 'might'); if (u.b >= 3) e.lowT = NUM.simUnits.lowT; }
      fx({ type: 'swing', x: u.x, y: u.y, face: u.face, t: 0.2 }); sfx.hit();
    } else if (u.kind === 'rarcher') {
      for (let i = 0; i < Math.min(st.shots, foes.length); i++) { const e = foes[i]; shoot(u, e, 'arrow', st.dmg * (isAir(e) && u.b >= 2 ? NUM.simUnits.shoot_b2 : 1), { whistle: u.b >= 3 && isAir(e) }); }
      u.vN = (u.vN || 0) + 1;
      if (u.a >= 3 && u.vN % (u.a >= 4 ? NUM.simUnits.amount_a4 : NUM.simUnits.amount) === 0) volley(u, st, foes[0]);
      sfx.shot();
    } else if (u.kind === 'hound') {
      houndBite(u, st, foes[0]);
    } else if (u.kind === 'houndmaster') {
    } else if (isSupport(u.kind)) { shoot(u, foes[0], 'orb', st.dmg); // supports barely do damage
    } else if (u.kind === 'monk') {
      const hit = st.sweep ? foes : [foes[0]]; sfx.hit();
      for (const e of hit) { hurtEnemy(e, st.dmg, false, 'might'); if (st.stun && e.hp > 0) { e.staggerT = tune.stagger_time; tipOnce('stagger'); } }
      fx({ type: st.sweep ? 'ring' : 'swing', x: u.x, y: u.y, face: u.face, r: st.range, t: 0.2, c: '#ffcf8a' });
    } else if (u.kind === 'ninja') {
      for (let i = 0; i < Math.min(st.shots, foes.length); i++) {
        const e = foes[i], sn = e.sneak || (e.sneak = {}); let d = st.dmg;
        if (u.a >= 2 && !sn[u.id]) { sn[u.id] = 1; d *= NUM.simUnits.d_3; } // Sneak Attack
        if (sneaky(e)) d *= tune.ninja_camo;
        shoot(u, e, 'star', d, { pierce: st.pierce });
      }
      sfx.shot();
    } else if (MELEE.has(u.kind)) {
      const e = foes[0]; sfx.hit(); // the swing lands on its target and on every enemy it is holding
      for (const h of state.enemies) if (h !== e && h.blockedBy === u && h.hp > 0) hurtEnemy(h, st.dmg, false, 'might', st.punct);
      if (st.execute && e.kind !== 'greyback' && e.hp < e.maxhp * NUM.simUnits.hp_limit) { hurtEnemy(e, e.hp + 1); fx({ type: 'text', x: e.x, y: e.y - 36, s: T.execute, c: '#ff8a7a', t: 0.8 }); }
      else hurtEnemy(e, st.dmg, false, 'might', st.punct);
      if (st.bleed && e.hp > 0) addBleed(e);
      fx({ type: 'swing', x: u.x, y: u.y, face: u.face, t: 0.2 });
      if (st.stun) { e.staggerT = tune.stagger_time; tipOnce('stagger'); } // Bash 1: every swing staggers
      if (st.knock && e.mode === 'walk' && e.kind !== 'greyback') { e.d = Math.max(0, e.d - NUM.simUnits.d_4); if (e.blockedBy === u) e.blockedBy = null; }
    }
  }
}

function blockCap(s) {
  if (s.down > 0 || flooded(s)) return 0;
  if (MELEE.has(s.kind)) return stats(s).block;
  if (s.kind === 'mc') return stats(s).block;
  return 0;
}
function groundSpeed(e) {
  let sp = foeSpeed(e);
  if (ENEMY[e.kind].unshakable) return sp;
  if (inMud(e.x, e.y)) sp *= 1 - tune.mud_slow;
  if (tidePhase() === 'high' && onFlats(e.x, e.y)) sp *= 1 - tune.tide_slow;
  for (const z of state.zones) if (rdist(e, z) <= z.r) sp *= 1 - tune.frost_slow;
  if (e.slowT > 0) sp *= 1 - e.slowK;
  if (e.caughtT > 0) return 0;
  if (e.snareT > 0) sp = e.kind === 'greyback' ? sp * NUM.groundSpeed.sp_alpha : 0;
  return sp;
}
function simEnemies(dt) {
  for (const s of state.units) { s.engaged = 0; s.guardN = 0; }
  for (const e of state.enemies) if (e.blockedBy && e.hp > 0) {
    if (blockCap(e.blockedBy) <= 0 || !state.units.includes(e.blockedBy) || !detects(e.blockedBy, e)) e.blockedBy = null;
    else e.blockedBy.engaged += e.kind === 'greyback' ? NUM.simEnemies.engaged_alpha : 1;
  }
  for (const e of state.enemies) {
    if (e.hp <= 0) continue;
    e.anim += dt; e.flash = Math.max(0, e.flash - dt); e.markT = Math.max(0, e.markT - dt); e.revealT = Math.max(0, (e.revealT || 0) - dt);
    if (state.huntOn && e.kind === 'greyback' && !hidden(e)) { e.markT = Math.max(e.markT, NUM.simEnemies.markT); e.haskMark = true; } // The Hunt
    if (e.slowT > 0) e.slowT -= dt;
    e.sunderT = Math.max(0, e.sunderT - dt); e.snareT = Math.max(0, e.snareT - dt);
    e.lowT = Math.max(0, (e.lowT || 0) - dt); e.caughtT = Math.max(0, (e.caughtT || 0) - dt);
    if (e.caughtT > 0 && (!state.units.includes(e.catcher) || e.catcher.down > 0)) e.caughtT = 0; // he went down: it slips the collar
    if (e.weak > 1) { e.weakT -= dt; if (e.weakT <= 0) { e.weak--; e.weakT = tune.weak_fade; } } // extra stacks fade to the base
    if (!tickStatus(e, dt)) continue;
    if (crewStep(e, dt)) continue;
    if (foeStep(e, dt) || e.hp <= 0) continue;
    if (e.bleed > 0) { e.bleedT -= dt; hurtEnemy(e, tune.bleed_dps * e.bleed * dt); if (e.bleedT <= 0) e.bleed = 0; if (e.hp <= 0) continue; }
    if (e.kind === 'greyback' && (e.stun > 0 || e.staggerT > 0)) { e.stun = 0; e.staggerT = 0; if (e.windup > 0) { e.windup = 0; e.slamCd = Math.max(e.slamCd, NUM.simEnemies.slamCd); } } // the boss never stops walking
    if (e.stun > 0) { e.stun -= dt; continue; }
    if (e.staggerT > 0) { e.staggerT -= dt; if (e.windup > 0) { e.windup = 0; e.slamCd = Math.max(e.slamCd, NUM.simEnemies.slamCd_2); } continue; } // loses the attack it was about to make
    if (e.mode === 'gather') {
      e.t -= dt; e.x += Math.sin(e.anim * 9) * 20 * dt; e.y += Math.cos(e.anim * 7) * 20 * dt;
      if (e.t <= 0) { e.mode = 'walk'; e.d = 0; }
      continue;
    }
    if (e.mode === 'shadow') { e.t -= dt; if (e.t <= 0) { e.mode = 'fly'; e.x = 10; } continue; }
    if (e.mode === 'fly' && e.groundT > 0) { e.groundT -= dt; continue; } // netted: stuck on the ground for a moment
    if (e.mode === 'fly') {
      let sp = foeSpeed(e); if (e.slowT > 0) sp *= 1 - e.slowK;
      const dd = Math.hypot(M.gate.x - e.x, M.gate.y - e.y);
      e.x += (M.gate.x - e.x) / dd * sp * dt; e.y += (M.gate.y - e.y) / dd * sp * dt; e.face = 1;
      if (dd < NUM.simEnemies.dd_limit) gateHit(e);
      continue;
    }
    if (e.mode === 'tell') {
      e.t -= dt; state.shake = Math.max(state.shake, 0.05);
      if (e.t <= 0) {
        e.mode = 'attack'; e.t = tune.burrower_attack_time; sfx.slam(); fx({ type: 'puff', x: e.x, y: e.y, t: 0.5, r: 30 });
        for (const h of state.units) if (h.kind === 'hunter' && h.b >= 1 && h.down <= 0 && rdist(h, e) <= stats(h).range) {
          e.snareT = tune.snare_time; tipOnce('snare'); fx({ type: 'text', x: e.x, y: e.y - 40, s: T.snared_2, c: '#bff0a0', t: 1 }); break;
        }
      }
      continue;
    }
    if (e.mode === 'attack') {
      e.t -= dt;
      let tgt = e.target && e.target.down <= 0 && state.units.includes(e.target) ? e.target : null;
      const g = tgt && guardFor(tgt);
      if (g) { tgt = e.target = g; fx({ type: 'text', x: g.x, y: g.y - 62, s: T.guards, c: '#9fd0ff', t: 0.8 }); }
      if (tgt) {
        tgt.guardN = (tgt.guardN || 0) + 1;
        let tx = tgt.x, ty = tgt.y, reach = NUM.simEnemies.reach;
        if (ENEMY[e.kind].hunts) { // circles first (the tell), then goes in from its own side
          const R = e.circleT > 0 ? NUM.simEnemies.R : NUM.simEnemies.R_2; if (e.circleT > 0) e.ang += 1.5 * dt;
          tx += Math.cos(e.ang) * R; ty += Math.sin(e.ang) * R * PERSP; reach = NUM.simEnemies.reach_2;
          if (e.circleT > 0 && Math.hypot(tgt.x - e.x, tgt.y - e.y) < NUM.simEnemies.hypot_limit) e.circleT -= dt;
        }
        const dd = Math.hypot(tx - e.x, ty - e.y), close = Math.hypot(tgt.x - e.x, tgt.y - e.y) <= NUM.simEnemies.hypot_limit_2;
        if (dd > reach && !(e.snareT > 0) && !(e.caughtT > 0)) { const mv = Math.min(dd, offSpeed(e) * dt); e.x += (tx - e.x) / dd * mv; e.y += (ty - e.y) / dd * mv; }
        e.face = tgt.x < e.x ? -1 : 1;
        if (close && !(e.circleT > 0)) { if (ENEMY[e.kind].sting) tgt.noHealT = FOE_RULE.sting_time; hurtUnit(tgt, foeDps(e) * dt); }
      }
      if (e.t <= 0 || !tgt) { if (e.called) e.called = false; else { const n = nearestRoad(e.x, e.y); e.ri = n.ri; e.d = n.d; } e.mode = 'join'; }
      continue;
    }
    if (e.mode === 'join') {
      const p = posAt(M.roadPaths[e.ri], e.d), dd = Math.hypot(p.x - e.x, p.y + e.off - e.y);
      if (dd < NUM.simEnemies.dd_limit_2) e.mode = 'walk';
      else { const mv = Math.min(dd, offSpeed(e) * dt); e.x += (p.x - e.x) / dd * mv; e.y += (p.y + e.off - e.y) / dd * mv; }
      continue;
    }
    if (ENEMY[e.kind].hunts && !e.hunted && !(e.hushT > 0) && e.d > NUM.simEnemies.d_limit) { // the pack leaves the road, once
      const t = loneliest(); if (t) { e.hunted = true; e.mode = 'attack'; e.target = t; e.t = ENEMY[e.kind].latch ? 999 : tune.wolf_hunt_time; e.blockedBy = null; continue; }
    }
    // walking the road: shields and a sword-hero hold ground enemies
    if (!e.blockedBy && !ENEMY[e.kind].rush) {
      for (const s of state.units) {
        const cap = blockCap(s); if (!cap) continue;
        if (!detects(s, e)) continue; // camo slips past anyone who can't see it
        if (e.passed && e.passed.includes(s.pet || s.id)) continue; // the boss only stops once per guard; a whole pack counts as one
        if (Math.hypot(s.x - e.x, s.y - e.y) < NUM.simEnemies.hypot_limit_3 && s.engaged + (e.kind === 'greyback' ? cap : 1) <= cap) {
          e.blockedBy = s; s.engaged += e.kind === 'greyback' ? NUM.simEnemies.engaged_alpha_2 : 1; break;
        }
      }
    }
    if (!e.blockedBy && ENEMY[e.kind].rush) {
      for (const s of state.units) {
        if (!(s.kind === 'shield' || s.kind === 'captain') || blockCap(s) <= 0 || !stats(s).taunt) continue;
        if (Math.hypot(s.x - e.x, s.y - e.y) < NUM.simEnemies.hypot_limit_4 && s.engaged < stats(s).block + 2) { e.blockedBy = s; s.engaged++; break; }
      }
    }
    if (e.kind === 'greyback') {
      e.slamCd -= dt;
      if (e.windup > 0) {
        e.windup -= dt;
        if (e.windup <= 0) {
          sfx.slam(); state.shake = 0.4;
          fx({ type: 'ring', x: e.sx, y: e.sy, r: tune.alpha_slam_radius, t: 0.5, c: '#ff6a4a', fill: true });
          for (const u of state.units) if (rdist(u, { x: e.sx, y: e.sy }) <= tune.alpha_slam_radius) hurtUnit(u, tune.alpha_slam_damage * lowBlow(e));
          e.slamCd = tune.alpha_slam_every;
        }
        continue;
      }
      if (e.slamCd <= 0 && !(e.hushT > 0)) {
        let best = null, bestN = 0;
        for (const u of state.units) {
          if (u.down > 0 || Math.hypot(u.x - e.x, u.y - e.y) > NUM.simEnemies.hypot_limit_5) continue;
          const n = state.units.filter(v => v.down <= 0 && rdist(v, u) <= tune.alpha_slam_radius).length;
          if (n > bestN) { bestN = n; best = u; }
        }
        if (best) { e.windup = tune.alpha_slam_windup; e.wmax = e.windup; e.sx = best.x; e.sy = best.y; sfx.windup(); continue; }
      }
    }
    if (e.blockedBy) {
      const b = e.blockedBy; e.face = b.x < e.x ? -1 : 1;
      if ((e.kind === 'greyback' || ENEMY[e.kind].elite) && (e.holdT = (e.holdT || 0) + dt) >= (e.kind === 'greyback' ? tune.boss_hold : 7)) { // big ones cannot be pinned for ever // a few seconds per guard, then it shoves through
        e.holdT = 0; (e.passed = e.passed || []).push(b.pet || b.id); e.blockedBy = null;
        fx({ type: 'text', x: e.x, y: e.y - 50, s: T.breaks_through, c: '#ff8a5a', t: 1 }); state.shake = 0.25; continue;
      }
      const dps = foeDps(e);
      hurtUnit(b, b.kind === 'monk' && b.a >= NUM.simEnemies.a_limit ? dps * dt * NUM.simEnemies.hurtUnit_a4 : dps * dt); // Unmoving Mountain: heals back some of each hit
      if (b.kind === 'monk' && b.a >= NUM.simEnemies.a_limit_2 && (b.mtnCd = (b.mtnCd || 0) - dt) <= 0 && e.kind !== 'greyback' && e.mode === 'walk') {
        b.mtnCd = NUM.simEnemies.mtnCd; e.d = Math.max(0, e.d - NUM.simEnemies.d); e.blockedBy = null; fx({ type: 'text', x: e.x, y: e.y - 30, s: T.pushed_back, c: '#ffcf8a', t: 0.6 });
      }
      continue;
    }
    if (wallAhead(e)) continue;
    const path = M.roadPaths[e.ri];
    e.d += groundSpeed(e) * dt;
    const p = posAt(path, e.d); e.x = p.x; e.y = p.y + e.off; e.face = p.dx < 0 ? -1 : 1;
    if (e.d >= path.total) gateHit(e);
  }
  // market stalls: wrecked by ground enemies passing close
  for (const s of state.stalls) {
    if (s.hp <= 0) continue;
    for (const e of state.enemies) if (e.hp > 0 && (e.mode === 'walk' || e.mode === 'attack') && Math.hypot(e.x - s.x, e.y - s.y) < tune.stall_reach) s.hp -= tune.stall_dps * dt;
    if (s.hp <= 0) { s.hp = 0; sfx.down(); fx({ type: 'text', x: s.x, y: s.y - 50, s: T.stall_wrecked, c: '#ff8a7a', t: 1.4 }); }
  }
  // villagers: killed by any enemy that touches them
  for (const v of state.villagers) {
    if (v.done) continue;
    v.d += tune.villager_speed * dt; v.anim += dt;
    const p = posAt(M.vPath, v.d); v.x = p.x; v.y = p.y; v.face = p.dx < 0 ? -1 : 1;
    for (const e of state.enemies) if (e.hp > 0 && (e.mode === 'walk' || e.mode === 'attack') && Math.hypot(e.x - v.x, e.y - v.y) < ENEMY[e.kind].r + NUM.simEnemies.hypot_limit_6) {
      v.done = 'lost'; state.lost++; fx({ type: 'text', x: v.x, y: v.y - 30, s: T.villager_lost, c: '#ff8a7a', t: 1.2 }); sfx.down(); break;
    }
    if (!v.done && v.d >= M.vPath.total) {
      v.done = 'saved'; state.saved++; state.gold += tune.villager_gold; sfx.gold();
      fx({ type: 'text', x: v.x, y: v.y - 30, s: T.saved + tune.villager_gold, c: '#ffd75a', t: 1.2 });
    }
  }
  state.villagers = state.villagers.filter(v => !v.done);
  state.enemies = state.enemies.filter(e => e.hp > 0);
}
function gateHit(e) {
  e.hp = 0; const g = ENEMY[e.kind].boss && state.mode === 'journey' ? FOE_RULE.boss_gate_journey : ENEMY[e.kind].gate;
  state.gate -= g; state.shake = 0.2; sfx.gate();
  fx({ type: 'text', x: M.gate.x - 20, y: M.gate.y - 60, s: '-' + g, c: '#ff6a5a', t: 1 });
  events.push({ type: 'gate', dmg: g });
}

function simShots(dt) {
  for (const s of state.shots) {
    const e = s.e, tx = e.x, ty = aimY(e), dd = Math.hypot(tx - s.x, ty - s.y), mv = s.speed * dt;
    if (e.hp <= 0) { s.done = true; continue; }
    if (dd <= mv) {
      s.done = true; SRC = s.src;
      if (s.siege) { e.sunderT = Math.max(e.sunderT, tune.sunder_time * NUM.simShots.sunderT); if (e.res.length) tipOnce('sunder'); }
      PIERCING = !!(s.pierce || s.through);
      if (s.mc) heroShot(s, e); else if (s.blast) blastHit(s, e); else hurtEnemy(e, s.dmg, s.crit, s.type, s.punct); sfx.hit();
      if (s.suppress && e.hp > 0) suppress(e, s.src);
      if (s.through && !s.mc && !isAir(e)) state.enemies.filter(o => o !== e && o.hp > 0 && !hidden(o) && !camo(o) && !isAir(o) && o.mode !== 'gather' && Math.hypot(o.x - e.x, o.y - e.y) < NUM.simShots.hypot_limit).slice(0, s.through).forEach(o => { hurtEnemy(o, s.dmg * NUM.simShots.hurtEnemy, false, s.type); if (s.suppress && o.hp > 0) suppress(o, s.src); });
      if (s.netDown && e.hp > 0 && isAir(e)) groundFlyer(e, s.src.b >= NUM.simShots.b_limit);
      if (s.netDown && s.src.b === NUM.simShots.amount && e.groundT > 0) e.groundT = tune.net_time * NUM.simShots.groundT;
      if (s.pin && e.hp > 0 && e.kind !== 'greyback' && !isAir(e)) { e.snareT = Math.max(e.snareT, NUM.simShots.snareT); fx({ type: 'text', x: e.x, y: e.y - 36, s: T.pinned_2, c: '#bff0a0', t: 0.7 }); }
      if (s.siege && e.hp > 0 && e.mode === 'walk' && e.kind !== 'greyback') { e.d = Math.max(0, e.d - NUM.simShots.d); e.blockedBy = null; }
      if (s.bleed) addBleed(e);
      if (s.snare && e.mode === 'walk') { e.snareT = tune.snare_time; tipOnce('snare'); fx({ type: 'text', x: e.x, y: e.y - 36, s: T.snared, c: '#bff0a0', t: 0.8 }); }
      if (s.net) { e.slowT = NUM.simShots.slowT; e.slowK = NUM.simShots.slowK; }
      if (s.mark) { e.markT = tune.mark_time_hunter; tipOnce('mark'); }
      if (s.haskMark) markIt(e);
      if (s.whistle) { e.slowT = NUM.simShots.slowT_2; e.slowK = Math.max(e.slowK, NUM.simShots.slowK_2); }
      if (s.pierce) for (const next of state.enemies.filter(o => o !== e && o.hp > 0 && o.mode === 'walk' && Math.hypot(o.x - e.x, o.y - e.y) < NUM.simShots.hypot_limit_2).slice(0, Number(s.pierce))) // how many more it goes through
        hurtEnemy(next, s.dmg * NUM.simShots.hurtEnemy_2, false, s.type, s.punct);
      PIERCING = false;
    } else { s.x += (tx - s.x) / dd * mv; s.y += (ty - s.y) / dd * mv; s.ang = Math.atan2(ty - s.y, tx - s.x); }
  }
  state.shots = state.shots.filter(s => !s.done);
}

function simWave(dt) {
  state.waveT += dt;
  const before = tidePhase(); state.tideT += dt; const now = tidePhase();
  if (now !== before) {
    if (now === 'warn') { say(T.the_tide_is_rising_people, 3); sfx.tide(); }
    if (now === 'high') { for (const u of state.units) if (onFlats(u.x, u.y) && u.down <= 0) fx({ type: 'text', x: u.x, y: u.y - 50, s: T.flooded, c: '#9ad0ff', t: 1.2 }); }
    if (now === 'low' && before === 'high') say(T.the_tide_goes_out, 1.5);
  }
  warnNext();
  while (state.queue.length && state.queue[0].t <= state.waveT) {
    const q = state.queue.shift();
    if (q.n) spawnSwarm(q.n, q.ri, q.kind);
    else if (q.kind === 'villager') state.villagers.push({ d: 0, x: M.vpath[0][0], y: M.vpath[0][1], anim: rng() * 6, face: 1 });
    else spawn(q.kind, q.ri);
  }
  if (!state.queue.length && !state.enemies.length && !state.villagers.length) endWave();
}

function simStep(dt) {
  state.t += dt;
  state.skillCd = Math.max(0, state.skillCd - dt);
  state.guardT = Math.max(0, state.guardT - dt);
  state.msgT = Math.max(0, state.msgT - dt);
  state.shake = Math.max(0, state.shake - dt);
  for (const z of state.zones) z.t -= dt;
  state.zones = state.zones.filter(z => z.t > 0);
  if (state.phase === 'wave') simWave(dt);
  tickRuin(dt); companyTick(dt); tickTwist(dt);
  simUnits(dt); tickWalls(dt); SRC = null; simEnemies(dt); simShots(dt); SRC = null;
  for (const f of state.fx) f.t -= dt;
  state.fx = state.fx.filter(f => f.t > 0);
  if (state.gate <= 0) {
    state.gate = 0; state.gained = T.the_gate_has_fallen; companyEnd(false); clearBattle(); scene = 'over'; sfx.lose(); events.push({ type: 'lose' });
  }
}
