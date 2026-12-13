'use strict';
/* Lanternfall — deterministic screenshot states (?shot=cover|map|draft|boss).
   Each one builds a real mid-run position through the same engine the
   player uses, then pins the exact hand, intents and statuses so the
   four marketing frames always show the game at its clearest. */
window.G = window.G || {};

G.setupShot = function (name, seed) {
  G.shotMode = true;
  const run = G.newRun(seed || '7');
  G.state.run = run;
  const giveDeck = (ids) => ids.forEach((id) => run.deck.push({ id, up: false }));

  if (name === 'cover') {
    run.hp = 58; run.gold = 147; run.floor = 7;
    run.relics = ['emberCharm', 'brassCompass', 'moonDial'];
    run.potions = ['emberFlask', 'starDraught', null];
    giveDeck(['searingBrand', 'twinSparks', 'tidalGuard', 'slowPyre', 'chartShoals', 'keptEmber',
      'undertow', 'moonpull', 'cinderChain']);
    const node = { id: 'shot', row: 6, col: 0, x: 0.5, type: 'battle', next: [] };
    G.startCombat(run, node, ['tideWraith', 'barnacleBrute']);
    const c = G.state.combat;
    c.turn = 3; c.energy = 2; c.block = 9; c.str = 1;
    c.tide = 4; c.cardsThisTurn = 2;
    c.hand = [{ id: 'undertow', up: false }, { id: 'twinSparks', up: true },
      { id: 'moonpull', up: false }, { id: 'cinderChain', up: false },
      { id: 'keptEmber', up: false }];
    c.drawPile = c.drawPile.slice(0, 9);
    c.discardPile = [{ id: 'strike', up: false }, { id: 'brace', up: false },
      { id: 'kindling', up: false }, { id: 'focus', up: false }];
    const wraith = c.enemies[0], brute = c.enemies[1];
    wraith.hp = 21; wraith.maxHp = 38; wraith.burn = 6; wraith.vuln = 2;
    wraith.intent = { kind: 'attackWeak', dmg: 8, weak: 1, label: 'Cold Grasp' };
    brute.hp = 34; brute.maxHp = 46; brute.block = 0;
    brute.intent = { kind: 'attack', dmg: 10, label: 'Claw Slam' };
    c.selectedTarget = wraith.uid;
    c.log = ['FLOOD — the water is high. Your Attacks deal +2 per hit.',
      'One more card kindles the lantern for +1 Energy.'];
    G.state.screen = 'combat';
  } else if (name === 'map') {
    run.hp = 63; run.gold = 182; run.floor = 7; run.kills = 9; run.ascension = 1;
    run.relics = ['brassCompass', 'gildedWick', 'ironLantern'];
    giveDeck(['searingBrand', 'twinSparks', 'tidalGuard', 'slowPyre', 'chartShoals', 'stoke']);
    /* walk a real path down six floors so the taken route lights up */
    let node = run.map[0][1] || run.map[0][0];
    for (let step = 0; step < 6; step++) {
      run.visited.push(node.id);
      run.currentNode = node.id;
      const nexts = node.next.map((id) => G.nodeById(run, id));
      node = nexts[Math.min(1, nexts.length - 1)] || node;
    }
    run.floor = (G.nodeById(run, run.currentNode).row + 1);
    G.state.screen = 'map';
  } else if (name === 'draft') {
    run.hp = 52; run.gold = 214; run.floor = 9; run.kills = 14;
    run.relics = ['emberCharm', 'phoenixFeather', 'starChart'];
    run.potions = ['emberFlask', 'starDraught', null];
    giveDeck(['searingBrand', 'twinSparks', 'tidalGuard', 'slowPyre', 'chartShoals', 'stoke', 'fogbank']);
    G.state.reward = {
      node: { id: 'shot', row: 8, col: 0, x: 0.5, type: 'elite', next: [] },
      gold: 64, relic: 'phoenixFeather', potion: 'starDraught',
      cards: [{ id: 'drownedStar', up: false }, { id: 'highWater', up: false },
        { id: 'crestingWave', up: false }, { id: 'emberstorm', up: false }],
    };
    G.state.screen = 'reward';
  } else if (name === 'boss') {
    run.hp = 41; run.gold = 96; run.floor = 13; run.kills = 21;
    run.relics = ['emberCharm', 'ironLantern', 'phoenixFeather', 'drownedBell', 'saltCrown'];
    run.potions = ['tideTonic', 'emberFlask', null];
    giveDeck(['searingBrand', 'twinSparks', 'tidalGuard', 'slowPyre', 'chartShoals',
      'stoke', 'fogbank', 'doomBell', 'fanFlames', 'perfectMirror']);
    const node = { id: 'boss', row: 12, col: 0, x: 0.5, type: 'boss', next: [] };
    G.startCombat(run, node, ['motherGloom', 'gloomJelly']);
    const c = G.state.combat;
    c.turn = 6; c.energy = 3; c.block = 14; c.str = 3;
    c.tide = 5; c.cardsThisTurn = 1;
    c.hand = [{ id: 'drownedStar', up: false }, { id: 'fanFlames', up: false },
      { id: 'ebbAndFlow', up: false }, { id: 'twinSparks', up: true },
      { id: 'phoenixDraft', up: false }];
    c.drawPile = c.drawPile.slice(0, 11);
    c.discardPile = [{ id: 'strike', up: false }, { id: 'brace', up: false }, { id: 'kindling', up: false }];
    const boss = c.enemies[0], jelly = c.enemies[1];
    boss.hp = 84; boss.maxHp = 148; boss.phase = 2; boss.str = 0; boss.burn = 9; boss.vuln = 1; boss.weak = 0;
    boss.intent = { kind: 'attack', dmg: 22, label: 'Snuff the Light', charge: true };
    jelly.hp = 18; jelly.maxHp = 27; jelly.weak = 1;
    jelly.intent = { kind: 'attack', dmg: 7, label: 'Sting' };
    c.selectedTarget = boss.uid;
    c.log = ['The Mother of Gloom ENRAGES — her brood answers faster now.',
      'She is charging Snuff the Light: 22 damage next turn. Block, or burn her down.'];
    G.state.screen = 'combat';
  } else {
    G.state.screen = 'title';
  }
  G.render();
  if (name === 'cover' || name === 'boss') {
    G.shotFloaters = true;
    const c = G.state.combat;
    if (c && c.enemies[0]) {
      G.spawnFloater('[data-enemy="' + c.enemies[0].uid + '"]',
        name === 'cover' ? '-12' : 'Burn 9', 'dmg shot-floater');
    }
    G.shotFloaters = false;
  }
};
