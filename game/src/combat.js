'use strict';
/* Lanternfall — turn-based combat engine.
   Player turn: 3 Energy, draw 5, play cards, End Turn.
   Enemy turn: Burn ticks, then each creature performs the intent it
   telegraphed, then rolls a fresh intent for the player to plan around.
   Two rhythms run under every fight:
     TIDE    a 0-5 gauge that rises at the start of your turn and
             crashes back to 0 past 5. Flood (4-5): Attacks +2 per hit.
             Ebb (0-1): Block from cards +3. Tidebound cards scale
             with the gauge; Ebb cards spend it.
     KINDLED every 3rd card you play in a turn kindles the lantern:
             +1 Energy on the spot (and a draw, with the Flint Heart). */
window.G = window.G || {};

G.TIDE_MAX = 5;
G.tidePhase = function (tide) {
  return tide >= 4 ? 'flood' : tide <= 1 ? 'ebb' : 'rising';
};

G.startCombat = function (run, node, enemyIds) {
  const c = {
    node, turn: 0, busy: false, over: false,
    enemies: enemyIds.map((id) => G.spawnEnemy(run.rng, id, node.row, run.ascension || 0)),
    drawPile: run.rng.shuffle(run.deck.map((card) => ({ id: card.id, up: card.up }))),
    hand: [], discardPile: [], exhaustPile: [],
    energy: 3, block: 0, str: 0, weak: 0, vuln: 0,
    tide: G.hasRelic(run, 'moonDial') ? 3 : 1,
    cardsThisTurn: 0, kindledThisCombat: 0,
    powers: { retainBlock: 0, energyTurn: 0, regen: 0, thorns: 0, burnAllTurn: 0, tideBlock: 0 },
    selectedTarget: null, selectedCard: -1, log: [],
  };
  G.state.combat = c;
  if (G.hasRelic(run, 'emberCharm')) c.str += 1;
  if (G.hasRelic(run, 'ironLantern')) c.block += 7;
  if (G.hasRelic(run, 'drownedBell')) c.enemies.forEach((e) => { e.weak += 1; });
  if (G.hasRelic(run, 'stormBottle') && c.enemies.length) run.rng.pick(c.enemies).burn += 3;
  if ((run.ascension || 0) >= 3) {
    c.enemies.forEach((e) => { if (e.elite || e.boss) e.str += 1; });
  }
  c.selectedTarget = c.enemies[0] ? c.enemies[0].uid : null;
  G.combatLog(c, node.type === 'boss' ? 'The Mother of Gloom rises from the black water.'
    : node.type === 'elite' ? 'An elite of the Gloom bars the stair.'
    : 'The Gloom closes in. Keep the light alive.');
  G.startPlayerTurn(true);
  return c;
};

G.combatLog = function (c, text) {
  c.log.unshift(text);
  if (c.log.length > 6) c.log.pop();
};

G.aliveEnemies = function (c) { return c.enemies.filter((e) => e.hp > 0); };
G.enemyByUid = function (c, uid) { return c.enemies.find((e) => e.uid === uid) || null; };

G.startPlayerTurn = function (first) {
  const run = G.state.run, c = G.state.combat;
  c.turn += 1;
  c.cardsThisTurn = 0;
  if (!first && !c.powers.retainBlock) c.block = 0;
  /* the sea keeps its own schedule: Tide rises, then crashes */
  if (!first) {
    c.tide += 1;
    if (c.tide > G.TIDE_MAX) {
      c.tide = 0;
      G.combatLog(c, 'The Tide crashes back to Ebb. Block cards are stronger now.');
      if (G.hasRelic(run, 'ebbCharm')) {
        c.block += 8;
        G.combatLog(c, 'The Ebb Charm catches the backwash: +8 Block.');
      }
      if (G.spawnFloater) G.spawnFloater('[data-keeper]', 'EBB', 'tide-floater');
    } else if (c.tide === 4) {
      G.combatLog(c, 'FLOOD — the water is high. Your Attacks deal +2 per hit.');
      if (G.spawnFloater) G.spawnFloater('[data-keeper]', 'FLOOD', 'tide-floater');
    }
  }
  if (c.tide >= 4) G.unlockAchievement('floodRider');
  c.energy = 3 + c.powers.energyTurn +
    (first && G.hasRelic(run, 'saltCrown') ? 1 : 0);
  if (c.powers.regen) G.healRun(run, c.powers.regen);
  if (c.powers.tideBlock && c.tide > 0) c.block += c.powers.tideBlock * c.tide;
  if (c.powers.burnAllTurn) {
    for (const e of G.aliveEnemies(c)) e.burn += c.powers.burnAllTurn;
  }
  const drawCount = 5 + (first && G.hasRelic(run, 'brassCompass') ? 1 : 0);
  G.drawCards(c, drawCount);
  for (const e of G.aliveEnemies(c)) if (!e.intent) G.chooseIntent(run.rng, e, c.turn);
  c.selectedCard = -1;
  const alive = G.aliveEnemies(c);
  if (!alive.some((e) => e.uid === c.selectedTarget)) {
    c.selectedTarget = alive[0] ? alive[0].uid : null;
  }
};

G.drawCards = function (c, count) {
  for (let i = 0; i < count; i++) {
    if (c.hand.length >= 10) return;
    if (!c.drawPile.length) {
      if (!c.discardPile.length) return;
      c.drawPile = G.state.run.rng.shuffle(c.discardPile);
      c.discardPile = [];
      G.combatLog(c, 'The discard pile is shuffled back into the deck.');
    }
    c.hand.push(c.drawPile.pop());
  }
};

/* Damage to an enemy, honouring Block, Vulnerable and the boss phase. */
G.damageEnemy = function (c, enemy, raw, opts) {
  opts = opts || {};
  if (enemy.hp <= 0) return 0;
  let amount = raw;
  if (!opts.pierce && enemy.vuln > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp -= dealt;
  enemy.flash = Date.now();
  if (G.spawnFloater) {
    G.spawnFloater('[data-enemy="' + enemy.uid + '"]',
      blocked && !dealt ? 'Blocked' : '-' + dealt, dealt ? 'dmg' : 'blocked');
  }
  if (enemy.boss && enemy.phase === 1 && enemy.hp > 0 && enemy.hp <= enemy.maxHp / 2) {
    enemy.phase = 2;
    enemy.str += 2;
    G.combatLog(c, 'The Mother of Gloom ENRAGES — her brood answers faster now.');
    if (G.spawnFloater) G.spawnFloater('[data-enemy="' + enemy.uid + '"]', 'ENRAGED', 'enrage');
  }
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    G.state.run.kills += 1;
    G.combatLog(c, enemy.name + ' dissolves into the dark.');
    if (enemy.elite) {
      G.ledger.elites += 1;
      G.ledgerSave();
      G.unlockAchievement('eliteSlayer');
    }
  }
  return dealt;
};

/* Damage to the Keeper, honouring Block, Vulnerable and the Feather. */
G.damagePlayer = function (c, raw, source) {
  const run = G.state.run;
  let amount = raw;
  if (c.vuln > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(c.block, amount);
  c.block -= blocked;
  const dealt = amount - blocked;
  run.hp -= dealt;
  if (G.spawnFloater) {
    G.spawnFloater('[data-keeper]', blocked && !dealt ? 'Blocked' : '-' + dealt,
      dealt ? 'hurt' : 'blocked');
  }
  if (dealt > 0) G.audio.play('hurt'); else if (blocked) G.audio.play('block');
  if (source && c.powers.thorns && source.hp > 0) {
    G.damageEnemy(c, source, c.powers.thorns, { pierce: true });
  }
  if (run.hp <= 0) {
    if (G.hasRelic(run, 'phoenixFeather') && !run.featherUsed) {
      run.featherUsed = true;
      run.hp = Math.ceil(run.maxHp * 0.3);
      G.combatLog(c, 'The Phoenix Feather flares — the Keeper refuses to go out!');
      G.audio.play('relic');
    } else {
      run.hp = 0;
    }
  }
  return dealt;
};

/* Play hand[index]. Returns 'played', 'needsTarget' or 'cant'. */
G.playCard = function (index, targetUid) {
  const run = G.state.run, c = G.state.combat;
  if (!c || c.busy || c.over) return 'cant';
  const inst = c.hand[index];
  if (!inst) return 'cant';
  const def = G.cardDef(inst), fx = G.cardFx(inst), cost = G.cardCost(inst);
  if (cost > c.energy) { G.combatLog(c, 'Not enough Energy for ' + def.name + '.'); return 'cant'; }
  const alive = G.aliveEnemies(c);
  let target = targetUid ? G.enemyByUid(c, targetUid) : null;
  if (def.target === 'enemy') {
    if (!target || target.hp <= 0) target = G.enemyByUid(c, c.selectedTarget);
    if (!target || target.hp <= 0) target = alive[0];
    if (!target) return 'cant';
    if (alive.length > 1 && !targetUid && c.selectedCard !== index) {
      c.selectedCard = index;
      return 'needsTarget';
    }
  }
  c.energy -= cost;
  c.hand.splice(index, 1);
  c.selectedCard = -1;
  run.cardsPlayed += 1;
  G.audio.play('card');

  const targets = def.target === 'all' ? alive.slice()
    : def.target === 'enemy' ? [target] : [];
  const tideAtPlay = c.tide;
  const phase = G.tidePhase(tideAtPlay);
  if (phase === 'flood') G.unlockAchievement('floodRider');
  if (fx.doubleBurn && target) {
    target.burn = target.burn * 2;
    G.combatLog(c, def.name + ' fans ' + target.name + '\u2019s Burn to ' + target.burn + '.');
  }
  if (fx.dmg) {
    const hits = fx.hits || 1;
    const base = fx.dmg + (fx.tideDmg || 0) * tideAtPlay +
      (fx.chainDmg || 0) * c.cardsThisTurn;
    for (const t of targets) {
      for (let h = 0; h < hits; h++) {
        let raw = base + c.str + (phase === 'flood' ? 2 : 0);
        if (c.weak > 0) raw = Math.floor(raw * 0.75);
        G.damageEnemy(c, t, Math.max(0, raw));
        G.audio.play('hit');
      }
    }
  }
  for (const t of targets) {
    if (fx.burn) t.burn += fx.burn;
    if (fx.vuln) t.vuln += fx.vuln;
    if (fx.weak) t.weak += fx.weak;
  }
  if (fx.block || fx.tideBlock) {
    const gained = (fx.block || 0) + (fx.tideBlock || 0) * tideAtPlay +
      (phase === 'ebb' ? 3 : 0);
    c.block += gained;
    G.audio.play('block');
    if (fx.tideBlock) G.combatLog(c, def.name + ' rides Tide ' + tideAtPlay + ': +' + gained + ' Block.');
  }
  if (fx.str) c.str += fx.str;
  if (fx.heal) G.healRun(run, fx.heal);
  if (fx.tideHeal) G.healRun(run, fx.tideHeal * tideAtPlay);
  if (fx.energy) c.energy += fx.energy;
  if (fx.tideUp) {
    c.tide = Math.min(G.TIDE_MAX, c.tide + fx.tideUp);
    if (c.tide >= 4) G.unlockAchievement('floodRider');
    G.combatLog(c, 'The Tide rises to ' + c.tide + (c.tide >= 4 ? ' — FLOOD.' : '.'));
  }
  if (fx.power) {
    for (const k of Object.keys(fx.power)) {
      if (k === 'str') c.str += fx.power.str;
      else c.powers[k] = (c.powers[k] || 0) + fx.power[k];
    }
    G.combatLog(c, def.name + ' takes hold for the rest of the fight.');
  }
  if (fx.draw) G.drawCards(c, fx.draw);
  if (fx.ebbDraw) {
    const spent = c.tide;
    c.tide = 0;
    if (spent > 0) G.drawCards(c, spent);
    if (spent >= 3) c.energy += 1;
    G.combatLog(c, def.name + ' spends Tide ' + spent + ': drew ' + spent +
      (spent >= 3 ? ' and gained 1 Energy.' : '.'));
  }

  if (def.type === 'power' || fx.exhaust) c.exhaustPile.push(inst);
  else c.discardPile.push(inst);

  /* Kindled: every 3rd card in a turn feeds the lantern back. */
  c.cardsThisTurn += 1;
  if (c.cardsThisTurn % 3 === 0) {
    c.kindledThisCombat += 1;
    c.energy += 1;
    G.ledger.kindled += 1;
    G.ledgerSave();
    G.unlockAchievement('kindled');
    G.combatLog(c, 'KINDLED — three cards feed the flame: +1 Energy.');
    if (G.spawnFloater) G.spawnFloater('[data-keeper]', 'KINDLED +1', 'kindled-floater');
    G.audio.play('relic');
    if (G.hasRelic(run, 'flintHeart')) G.drawCards(c, 1);
  }

  G.afterAction();
  return 'played';
};

G.usePotion = function (slot) {
  const run = G.state.run, c = G.state.combat;
  if (!c || c.busy || c.over) return false;
  const id = run.potions[slot];
  if (!id) return false;
  run.potions[slot] = null;
  if (id === 'emberFlask') {
    const t = G.enemyByUid(c, c.selectedTarget) || G.aliveEnemies(c)[0];
    if (t) G.damageEnemy(c, t, 14, { pierce: false });
    G.audio.play('hit');
  } else if (id === 'tideTonic') G.healRun(run, 16);
  else if (id === 'starDraught') { c.energy += 2; G.drawCards(c, 2); }
  else if (id === 'ironSalve') c.block += 14;
  G.combatLog(c, 'Used ' + G.POTIONS[id].name + '.');
  G.afterAction();
  return true;
};

/* After any player action: win check, target tidy-up, re-render. */
G.afterAction = function () {
  const c = G.state.combat;
  if (!c || c.over) { G.render(); return; }
  if (!G.aliveEnemies(c).length) { G.winCombat(); return; }
  if (G.state.run.hp <= 0) { G.loseCombat(); return; }
  const alive = G.aliveEnemies(c);
  if (!alive.some((e) => e.uid === c.selectedTarget)) c.selectedTarget = alive[0].uid;
  G.render();
};

G.endTurn = function () {
  const run = G.state.run, c = G.state.combat;
  if (!c || c.busy || c.over) return;
  c.busy = true;
  c.selectedCard = -1;
  /* hand cleanup: Retain stays, Ethereal burns away, the rest discards */
  const kept = [];
  for (const inst of c.hand) {
    const fx = G.cardFx(inst);
    if (fx.retain) kept.push(inst);
    else if (fx.ethereal) c.exhaustPile.push(inst);
    else c.discardPile.push(inst);
  }
  c.hand = kept;
  if (c.weak > 0) c.weak -= 1;
  if (c.vuln > 0) c.vuln -= 1;
  G.audio.play('turn');
  G.render();

  const queue = G.aliveEnemies(c).slice();
  const step = () => {
    if (c.over) return;
    if (run.hp <= 0) { G.loseCombat(); return; }
    const enemy = queue.shift();
    if (!enemy) {
      for (const e of G.aliveEnemies(c)) {
        if (e.vuln > 0) e.vuln -= 1;
        if (e.weak > 0) e.weak -= 1;
        G.chooseIntent(run.rng, e, c.turn + 1);
      }
      c.busy = false;
      G.startPlayerTurn(false);
      G.render();
      return;
    }
    if (enemy.hp > 0) G.enemyAct(enemy);
    G.render();
    if (!G.aliveEnemies(c).length) { G.winCombat(); return; }
    if (run.hp <= 0) { G.loseCombat(); return; }
    setTimeout(step, G.shotMode ? 0 : 620);
  };
  setTimeout(step, G.shotMode ? 0 : 420);
};

/* One creature's turn: Burn first, then its telegraphed move. */
G.enemyAct = function (enemy) {
  const run = G.state.run, c = G.state.combat;
  if (enemy.burn > 0) {
    const tick = enemy.burn;
    enemy.burn -= 1;
    G.damageEnemy(c, enemy, tick, { pierce: true });
    G.combatLog(c, enemy.name + ' burns for ' + tick + '.');
    if (enemy.hp <= 0) return;
  }
  enemy.block = 0;
  const m = enemy.intent || { kind: 'attack', dmg: 5, label: 'Lunge' };
  const strike = (dmg) => {
    let raw = dmg + enemy.str;
    if (enemy.weak > 0) raw = Math.floor(raw * 0.75);
    G.damagePlayer(c, Math.max(0, raw), enemy);
  };
  switch (m.kind) {
    case 'attack':
      for (let h = 0; h < (m.hits || 1); h++) strike(m.dmg);
      G.combatLog(c, enemy.name + ' uses ' + m.label + '.');
      break;
    case 'attackWeak':
      strike(m.dmg); c.weak += m.weak || 1;
      G.combatLog(c, enemy.name + ' numbs your arm with ' + m.label + '.');
      break;
    case 'attackVuln':
      strike(m.dmg); c.vuln += m.vuln || 1;
      G.combatLog(c, enemy.name + ' marks you with ' + m.label + '.');
      break;
    case 'defend':
      enemy.block += m.block;
      G.combatLog(c, enemy.name + ' braces behind ' + m.block + ' Block.');
      break;
    case 'buff':
      enemy.str = Math.min(6, enemy.str + m.str);
      G.combatLog(c, enemy.name + ' grows stronger (+' + m.str + ' Strength).');
      break;
    case 'debuff':
      if (m.vuln) c.vuln += m.vuln;
      if (m.weak) c.weak += m.weak;
      G.combatLog(c, enemy.name + ' curses you with ' + m.label + '.');
      break;
    case 'tideDrain': {
      strike(m.dmg);
      const drained = Math.min(c.tide, m.tide || 2);
      c.tide -= drained;
      G.combatLog(c, enemy.name + ' commands the Ebb — your Tide falls to ' + c.tide + '.');
      if (G.spawnFloater && drained > 0) {
        G.spawnFloater('[data-keeper]', 'Tide -' + drained, 'tide-floater');
      }
      break;
    }
    case 'summon': {
      enemy.broodCalled = (enemy.broodCalled || 0) + 1;
      let added = 0;
      while (G.aliveEnemies(c).length < 3 && added < 2) {
        const jelly = G.spawnEnemy(run.rng, 'gloomJelly', c.node.row, run.ascension || 0);
        G.chooseIntent(run.rng, jelly, c.turn);
        c.enemies.push(jelly);
        added += 1;
      }
      G.combatLog(c, added ? enemy.name + ' calls ' + added + ' Gloom Jell' + (added > 1 ? 'ies' : 'y') + ' from the deep.'
        : enemy.name + ' shrieks, but her brood is already here.');
      break;
    }
    default: break;
  }
  enemy.intent = null;
};

G.winCombat = function () {
  const run = G.state.run, c = G.state.combat;
  if (c.over) return;
  c.over = true;
  if (G.hasRelic(run, 'tidePearl')) G.healRun(run, 3);
  /* catch your breath over the spoils: a little after any fight, more after an elite */
  G.healRun(run, c.node.type === 'elite' ? 8 : 2);
  if (c.node.type === 'boss') {
    run.won = true;
    run.over = true;
    G.ledgerRunEnded(run, true);
    G.audio.play('victory');
    G.state.screen = 'victory';
    G.render();
    return;
  }
  G.audio.play('coin');
  G.openReward(c.node);
};

G.loseCombat = function () {
  const run = G.state.run, c = G.state.combat;
  if (c && c.over) return;
  if (c) c.over = true;
  run.over = true;
  run.won = false;
  G.ledgerRunEnded(run, false);
  G.audio.play('defeat');
  G.state.screen = 'defeat';
  G.render();
};
