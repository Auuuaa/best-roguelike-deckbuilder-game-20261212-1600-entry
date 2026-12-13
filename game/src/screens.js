'use strict';
/* Lanternfall — every non-combat screen: title, the branching map,
   reward drafts, shop, rest, mystery events, treasure and run endings.
   Also owns entering a room and opening post-battle rewards. */
window.G = window.G || {};
G.screens = {};

/* ---------- flow ---------- */
G.enterNode = function (node) {
  const run = G.state.run;
  run.currentNode = node.id;
  run.floor = node.row + 1;
  run.visited.push(node.id);
  G.ledgerSyncRun(run);
  G.state.overlay = null;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    G.startCombat(run, node, G.encounterFor(run, node));
    G.state.screen = 'combat';
  } else if (node.type === 'rest') {
    G.state.screen = 'rest';
  } else if (node.type === 'shop') {
    G.state.shop = G.makeShop(run);
    G.state.screen = 'shop';
  } else if (node.type === 'event') {
    G.state.event = G.rollEvent(run);
    G.state.screen = 'event';
  } else if (node.type === 'treasure') {
    const gold = run.rng.int(40, 70) + (G.hasRelic(run, 'keepersKey') ? 60 : 0);
    const relic = G.rollRelic(run);
    G.gainGold(run, gold);
    if (relic) run.relics.push(relic);
    G.state.treasure = { gold, relic };
    G.audio.play('relic');
    G.state.screen = 'treasure';
  }
  G.render();
};

G.openReward = function (node) {
  const run = G.state.run;
  const gold = G.battleGold(run, node);
  G.gainGold(run, gold);
  let relic = null;
  if (node.type === 'elite') {
    relic = G.rollRelic(run);
    if (relic) run.relics.push(relic);
  }
  let potion = null;
  const freeSlot = run.potions.indexOf(null);
  if (freeSlot >= 0 && run.rng.chance(0.4)) {
    potion = G.rollPotion(run);
    run.potions[freeSlot] = potion;
  }
  const count = G.hasRelic(run, 'starChart') ? 4 : 3;
  G.state.reward = {
    node, gold, relic, potion,
    cards: G.rollDraft(run.rng, node.row, count),
  };
  for (const inst of G.state.reward.cards) G.ledgerNoteCard(inst.id);
  if (relic) G.ledgerNoteRelic(relic);
  G.state.screen = 'reward';
  G.render();
};

G.makeShop = function (run) {
  const priceFor = (id) => {
    const r = G.CARDS[id].rarity;
    const base = r === 'rare' ? 115 : r === 'uncommon' ? 72 : 46;
    return base + run.rng.int(-6, 10);
  };
  const cards = G.rollDraft(run.rng, run.floor, 4).map((inst) => ({
    inst, price: priceFor(inst.id), sold: false,
  }));
  const relics = [];
  for (let i = 0; i < 2; i++) {
    const id = G.rollRelic(run);
    if (id && !relics.some((r) => r.id === id)) {
      relics.push({ id, price: 135 + run.rng.int(0, 30), sold: false });
    }
  }
  return {
    cards, relics,
    potion: { id: G.rollPotion(run), price: 48, sold: false },
  };
};

/* ---------- mystery events ---------- */
G.EVENTS = [
  { id: 'shrine', title: 'Shrine of the First Keeper', art: 'lantern', hue: 46,
    text: 'A stone lantern burns with no oil and no wick. A brass plate reads: "Give, and be given."',
    choices: [
      { label: 'Offer 35 gold', hint: 'Gain a relic', can: (run) => run.gold >= 35,
        apply(run) { G.gainGold(run, -35); const r = G.rollRelic(run); if (r) run.relics.push(r);
          return r ? 'The flame bows. You take the ' + G.RELICS[r].name + '.' : 'The flame bows, but the shelf is empty.'; } },
      { label: 'Pray quietly', hint: 'Heal 14 HP',
        apply(run) { G.healRun(run, 14); return 'Warmth spreads through your coat. +14 HP.'; } },
      { label: 'Leave it burning', hint: 'Nothing happens',
        apply() { return 'You tip your hat and descend.'; } },
    ] },
  { id: 'wreck', title: 'The Wreck of the Bright Anne', art: 'sail', hue: 190,
    text: 'A brigantine hangs impossibly in the stairwell, sails full of a wind that is not there. Something glints in the hold.',
    choices: [
      { label: 'Climb into the hold', hint: 'Gain 70 gold, take 8 damage',
        apply(run) { G.gainGold(run, 70); run.hp = Math.max(1, run.hp - 8);
          return 'Splinters and doubloons. +70 gold, -8 HP.'; } },
      { label: 'Search the captain\u2019s desk', hint: 'Upgrade a random card',
        apply(run) { const pool = run.deck.filter((c) => !c.up);
          if (!pool.length) return 'Every page is already annotated.';
          const c = run.rng.pick(pool); c.up = true;
          return 'Marginalia in a steady hand: ' + G.cardName(c) + ' upgraded.'; } },
      { label: 'Sail on by', hint: 'Nothing happens',
        apply() { return 'The Bright Anne watches you go.'; } },
    ] },
  { id: 'moth', title: 'The Polite Moth', art: 'ghost', hue: 300,
    text: '"A trade, Keeper?" it whispers, unfolding wings like pages. "One of your memories for one of mine."',
    choices: [
      { label: 'Trade a memory', hint: 'Remove a card, gain a rare card',
        apply(run) { if (run.deck.length > 5) run.deck.splice(run.rng.int(0, run.deck.length - 1), 1);
          const rare = G.DRAFT_POOL.filter((id) => G.CARDS[id].rarity === 'rare');
          const id = run.rng.pick(rare); run.deck.push({ id, up: false });
          return 'You forget something small. You learn ' + G.CARDS[id].name + '.'; } },
      { label: 'Offer it a snack', hint: 'Heal 10 HP',
        apply(run) { G.healRun(run, 10); return 'It eats the light off your sleeve and leaves you rested. +10 HP.'; } },
    ] },
  { id: 'forge', title: 'Drowned Forge', art: 'pyre', hue: 18,
    text: 'An anvil the size of a boat. The hammer still rings, once a minute, struck by no one.',
    choices: [
      { label: 'Work the forge', hint: 'Upgrade 2 random cards, take 6 damage',
        apply(run) { run.hp = Math.max(1, run.hp - 6);
          const pool = run.rng.shuffle(run.deck.filter((c) => !c.up));
          const done = pool.slice(0, 2); done.forEach((c) => { c.up = true; });
          return done.length ? 'Sparks fly: ' + done.map(G.cardName).join(' and ') + ' upgraded. -6 HP.'
            : 'Nothing left to improve. The hammer rings on.'; } },
      { label: 'Melt down scrap', hint: 'Gain 45 gold',
        apply(run) { G.gainGold(run, 45); return 'Brass, copper, one gold tooth. +45 gold.'; } },
    ] },
  { id: 'tidepool', title: 'A Pool of Fallen Stars', art: 'star', hue: 255,
    text: 'The water is black and full of slow, bright points. Each one, you realise, is a star that fell and drowned.',
    choices: [
      { label: 'Drink deep', hint: 'Gain 6 max HP',
        apply(run) { run.maxHp += 6; G.healRun(run, 6); return 'It tastes of cold iron and distance. +6 max HP.'; } },
      { label: 'Bottle the light', hint: 'Gain 2 potions',
        apply(run) { let n = 0;
          for (let i = 0; i < run.potions.length && n < 2; i++) {
            if (!run.potions[i]) { run.potions[i] = G.rollPotion(run); n++; }
          }
          return n ? 'You cork ' + n + ' flask' + (n > 1 ? 's' : '') + ' of starlight.' : 'Your belt is already full of flasks.'; } },
      { label: 'Leave the stars sleeping', hint: 'Nothing happens',
        apply() { return 'Some lights are not yours to carry.'; } },
    ] },
  { id: 'tidebell', title: 'The Tide Bell', art: 'moon', hue: 222,
    text: 'A bell hangs in a flooded arch, ringing as the water rises and falls. Its rope is braided from drowned flags. The inscription reads: "Strike me at the Flood, or wait for the Ebb."',
    choices: [
      { label: 'Ring it at the Flood', hint: 'Gain Undertow+ (Tidebound), take 6 damage',
        apply(run) { run.hp = Math.max(1, run.hp - 6);
          run.deck.push({ id: 'undertow', up: true });
          return 'The bell booms and the sea answers. Undertow+ joins your deck. -6 HP.'; } },
      { label: 'Wait for the Ebb', hint: 'Heal 12 HP, gain Moonpull',
        apply(run) { G.healRun(run, 12); run.deck.push({ id: 'moonpull', up: false });
          return 'In the quiet water you mend and learn the Moonpull. +12 HP.'; } },
      { label: 'Muffle the clapper', hint: 'Gain 55 gold',
        apply(run) { G.gainGold(run, 55);
          return 'Silence, then coins in the silt where the sound used to be. +55 gold.'; } },
    ] },
  { id: 'ledger', title: 'Ledger of the Keepers', art: 'chart', hue: 260,
    text: 'A dry book on a dry shelf, impossibly. Every Keeper before you signed a page: their seed, their floor, how the light went out — or did not.',
    choices: [
      { label: 'Study their mistakes', hint: 'Upgrade a random card, remove a random starter',
        apply(run) { const pool = run.deck.filter((c) => !c.up);
          let note = 'The margins are full of warnings.';
          if (pool.length) { const c = run.rng.pick(pool); c.up = true;
            note = 'One warning stands out: ' + G.cardName(c) + ' upgraded.'; }
          const starterIdx = run.deck.findIndex((c) => G.CARDS[c.id].rarity === 'starter');
          if (starterIdx >= 0 && run.deck.length > 6) {
            const gone = G.cardName(run.deck[starterIdx]);
            run.deck.splice(starterIdx, 1);
            note += ' You tear out your own first page (' + gone + ' removed).';
          }
          return note; } },
      { label: 'Sign your name', hint: 'Gain 5 max HP',
        apply(run) { run.maxHp += 5; G.healRun(run, 5);
          return 'The ink is warm. Whatever happens below, you were here. +5 max HP.'; } },
    ] },
];
G.rollEvent = function (run) {
  return { def: run.rng.pick(G.EVENTS), result: null };
};

/* ---------- title ---------- */
G.screens.title = function () {
  const samples = [{ id: 'undertow', up: false }, { id: 'mirrorAegis', up: true },
    { id: 'drownedStar', up: false }];
  const asc = G.state.pendingAscension || 0;
  const save = G.peekSave();
  const led = G.ledger;
  const continueBtn = save
    ? '<button type="button" class="big-btn continue-btn" data-action="continue-run">' +
      'Continue Descent<span>floor ' + Math.min(save.floor + (save.currentNode ? 0 : 1), 13) +
      ' · ' + save.hp + '/' + save.maxHp + ' HP · seed ' + G.esc(save.seed) +
      ((save.ascension || 0) > 0 ? ' · A' + save.ascension : '') + '</span></button>'
    : '';
  return '<main class="stage title-stage"><div class="stars"></div><div class="beam"></div>' +
    '<div class="title-keeper">' + G.keeperArt() + '</div>' +
    '<div class="title-boss">' + G.enemyArt('leviathan', 255, true) + '</div>' +
    '<h1 class="game-title">LANTERN<span>FALL</span></h1>' +
    '<p class="game-subtitle">Deck of the Drowned Stars — a roguelike deckbuilder</p>' +
    '<p class="title-blurb">You are the last Keeper of the astral lighthouse. Descend the Sunken Stair, ' +
    'ride the Tide from Ebb to Flood, kindle your lantern with three-card chains, read every ' +
    'creature\u2019s intent, and relight the sky before the Mother of Gloom snuffs your light.</p>' +
    '<div class="title-cards">' + samples.map((c) => G.cardHtml(c, { small: true })).join('') + '</div>' +
    '<div class="title-actions">' +
      '<label class="seed-label">Seed <input id="seed-input" type="text" maxlength="24" ' +
        'value="' + G.esc(G.state.pendingSeed || '') + '" placeholder="random"></label>' +
      '<button type="button" class="big-btn" data-action="start-run">Begin the Descent</button>' +
      continueBtn +
    '</div>' +
    '<div class="title-actions title-actions-2">' +
      '<button type="button" class="ghost-btn" data-action="daily-run" ' +
        'data-tip="One shared seed for every Keeper today: ' + G.esc(G.dailySeed()) + '">' +
        G.icon('moon', 17) + ' Daily Descent</button>' +
      '<button type="button" class="ghost-btn asc-btn" data-action="cycle-ascension" ' +
        'data-tip="' + G.esc(G.ASCENSIONS[asc].text) + ' Click to change tier.">' +
        G.icon('up', 17) + ' Ascension ' + asc + ' — ' + G.esc(G.ASCENSIONS[asc].name) + '</button>' +
      '<button type="button" class="ghost-btn" data-action="ledger">' +
        G.icon('chart', 17) + ' Keeper\u2019s Ledger</button>' +
      '<button type="button" class="ghost-btn" data-action="help">How to play</button>' +
    '</div>' +
    (led.runs > 0
      ? '<p class="title-ledger-line">' + led.runs + ' descent' + (led.runs > 1 ? 's' : '') +
        ' · ' + led.wins + ' sky-relighting' + (led.wins === 1 ? '' : 's') +
        ' · best floor ' + led.bestFloor + ' · best score ' + led.bestScore +
        (led.ascCleared >= 0 ? ' · Ascension ' + led.ascCleared + ' cleared' : '') + '</p>'
      : '') +
    '<p class="title-keys">Click cards or press 1–9 · Tab cycles target · E ends turn · H help · M mute</p>' +
    '</main>';
};

/* ---------- map ---------- */
G.screens.map = function () {
  const run = G.state.run;
  const reachable = G.reachableNodes(run);
  const pos = (n) => ({ x: n.x * 100, y: 5 + ((G.MAP_ROWS - n.row) / G.MAP_ROWS) * 90 });
  let lines = '';
  for (const row of run.map) for (const n of row) {
    const a = pos(n);
    for (const nextId of n.next) {
      const b = pos(G.nodeById(run, nextId));
      const taken = run.visited.indexOf(n.id) >= 0 && run.visited.indexOf(nextId) >= 0;
      const open = reachable.indexOf(nextId) >= 0 && run.currentNode === n.id;
      lines += '<line x1="' + (a.x * 10) + '" y1="' + (a.y * 6) + '" x2="' + (b.x * 10) +
        '" y2="' + (b.y * 6) + '" class="map-line' + (taken ? ' taken' : open ? ' open' : '') + '"/>';
    }
  }
  let nodes = '';
  for (const row of run.map) for (const n of row) {
    const p = pos(n);
    const kind = G.NODE_TYPES[n.type];
    const state = run.currentNode === n.id ? 'current'
      : reachable.indexOf(n.id) >= 0 ? 'reachable'
      : run.visited.indexOf(n.id) >= 0 ? 'visited' : 'locked';
    nodes += '<button type="button" class="map-node node-' + n.type + ' ' + state + '"' +
      ' style="left:' + p.x + '%;top:' + p.y + '%;--hue:' + kind.hue + '"' +
      (state === 'reachable' ? ' data-action="node" data-id="' + n.id + '"' : ' disabled') +
      ' data-tip="' + kind.label + ' — floor ' + (n.row + 1) + '">' +
      G.icon(kind.icon, n.type === 'boss' ? 30 : 21) +
      (n.type === 'boss' ? '<span class="boss-label">MOTHER OF GLOOM</span>' : '') + '</button>';
  }
  const legend = Object.keys(G.NODE_TYPES).map((k) => {
    const t = G.NODE_TYPES[k];
    return '<li style="--hue:' + t.hue + '">' + G.icon(t.icon, 17) + t.label + '</li>';
  }).join('');
  return G.hudHtml() +
    '<main class="stage map-stage"><div class="stars"></div>' +
    '<div class="map-head"><h2>The Sunken Stair</h2>' +
    '<p>' + (run.currentNode ? 'Choose your next room — the Gloom waits below.'
      : 'Choose your first room. Every path ends at the Mother of Gloom.') + '</p></div>' +
    '<div class="map-board"><svg class="map-lines" viewBox="0 0 1000 600" preserveAspectRatio="none">' +
      lines + '</svg>' + nodes + '</div>' +
    '<aside class="map-side"><h3>Rooms</h3><ul class="legend">' + legend + '</ul>' +
    '<div class="map-summary"><p>Deck <strong>' + run.deck.length + ' cards</strong></p>' +
    '<p>Relics <strong>' + run.relics.length + '</strong> · Kills <strong>' + run.kills + '</strong></p>' +
    '<p>Score so far <strong>' + G.runScore(run) + '</strong></p></div></aside></main>';
};

/* ---------- reward draft ---------- */
G.screens.reward = function () {
  const r = G.state.reward;
  const loot = ['<span class="loot-chip">' + G.icon('coin', 18) + '+' + r.gold + ' gold</span>'];
  if (r.relic) loot.push('<span class="loot-chip relic-loot">' + G.icon(G.RELICS[r.relic].icon, 18) +
    G.esc(G.RELICS[r.relic].name) + '</span>');
  if (r.potion) loot.push('<span class="loot-chip">' + G.icon(G.POTIONS[r.potion].icon, 18) +
    G.esc(G.POTIONS[r.potion].name) + '</span>');
  const relicNote = r.relic
    ? '<p class="reward-relic">' + G.esc(G.RELICS[r.relic].name) + ' — ' + G.esc(G.RELICS[r.relic].text) + '</p>' : '';
  return G.hudHtml() +
    '<main class="stage panel-stage"><div class="stars"></div>' +
    '<h2 class="panel-title">' + (r.node.type === 'elite' ? 'Elite Vanquished!' : 'Victory!') + '</h2>' +
    '<div class="loot-row">' + loot.join('') + '</div>' + relicNote +
    '<p class="panel-sub">Choose a card to add to your deck — or skip to keep it lean.</p>' +
    '<div class="draft-row">' + r.cards.map((inst, i) =>
      G.cardHtml(inst, { action: 'draft', index: i })).join('') + '</div>' +
    '<button type="button" class="ghost-btn" data-action="skip-draft">Skip — take no card</button>' +
    '</main>';
};

/* ---------- shop ---------- */
G.screens.shop = function () {
  const run = G.state.run, shop = G.state.shop;
  const cardSlots = shop.cards.map((slot, i) => slot.sold
    ? '<div class="sold-slot">SOLD</div>'
    : '<div class="shop-slot">' + G.cardHtml(slot.inst, { small: true, price: slot.price }) +
      '<button type="button" class="buy-btn" data-action="buy-card" data-index="' + i + '"' +
      (run.gold < slot.price ? ' disabled' : '') + '>Buy · ' + slot.price + 'g</button></div>').join('');
  const relicSlots = shop.relics.map((slot, i) => {
    const r = G.RELICS[slot.id];
    return '<div class="shop-item' + (slot.sold ? ' sold' : '') + '" style="--hue:' + r.hue + '">' +
      '<span class="shop-item-icon">' + G.icon(r.icon, 30) + '</span>' +
      '<div><strong>' + G.esc(r.name) + '</strong><p>' + G.esc(r.text) + '</p></div>' +
      (slot.sold ? '<span class="sold-tag">SOLD</span>'
        : '<button type="button" class="buy-btn" data-action="buy-relic" data-index="' + i + '"' +
          (run.gold < slot.price ? ' disabled' : '') + '>' + slot.price + 'g</button>') + '</div>';
  }).join('');
  const p = G.POTIONS[shop.potion.id];
  const potionSlot = '<div class="shop-item' + (shop.potion.sold ? ' sold' : '') + '" style="--hue:' + p.hue + '">' +
    '<span class="shop-item-icon">' + G.icon(p.icon, 30) + '</span>' +
    '<div><strong>' + G.esc(p.name) + '</strong><p>' + G.esc(p.text) + '</p></div>' +
    (shop.potion.sold ? '<span class="sold-tag">SOLD</span>'
      : '<button type="button" class="buy-btn" data-action="buy-potion"' +
        (run.gold < shop.potion.price || run.potions.indexOf(null) < 0 ? ' disabled' : '') +
        '>' + shop.potion.price + 'g</button>') + '</div>';
  return G.hudHtml() +
    '<main class="stage panel-stage shop-stage"><div class="stars"></div>' +
    '<h2 class="panel-title">The Drowned Market</h2>' +
    '<p class="panel-sub">"Everything washed down here eventually, Keeper. Even you." — you have ' +
      run.gold + ' gold.</p>' +
    '<div class="shop-cards">' + cardSlots + '</div>' +
    '<div class="shop-items">' + relicSlots + potionSlot +
      '<div class="shop-item remove-item"><span class="shop-item-icon">' + G.icon('flame', 30) + '</span>' +
      '<div><strong>Card Removal</strong><p>Burn one card out of your deck forever.</p></div>' +
      '<button type="button" class="buy-btn" data-action="remove-card"' +
      (run.gold < run.removeCost ? ' disabled' : '') + '>' + run.removeCost + 'g</button></div>' +
    '</div>' +
    '<button type="button" class="big-btn" data-action="leave">Leave the market</button></main>';
};

/* ---------- rest / event / treasure ---------- */
G.screens.rest = function () {
  const run = G.state.run;
  const healPct = G.hasRelic(run, 'wovenSail') ? 0.6 : 0.35;
  const healAmt = Math.round(run.maxHp * healPct);
  return G.hudHtml() +
    '<main class="stage panel-stage"><div class="stars"></div>' +
    '<div class="panel-art" style="--hue:130">' + G.icon('camp', 84) + '</div>' +
    '<h2 class="panel-title">A Dry Ledge</h2>' +
    '<p class="panel-sub">For once, the stair is quiet. Mend your coat, or hone a card by lantern-light.</p>' +
    '<div class="choice-row">' +
      '<button type="button" class="choice-card" data-action="rest-heal">' + G.icon('heart', 34) +
        '<strong>Rest</strong><span>Heal ' + healAmt + ' HP (' + Math.round(healPct * 100) + '% of max)</span></button>' +
      '<button type="button" class="choice-card" data-action="rest-upgrade">' + G.icon('up', 34) +
        '<strong>Smith</strong><span>Upgrade one card in your deck</span></button>' +
    '</div></main>';
};

G.screens.event = function () {
  const run = G.state.run, ev = G.state.event;
  const body = ev.result
    ? '<p class="event-result">' + G.esc(ev.result) + '</p>' +
      '<button type="button" class="big-btn" data-action="leave">Descend</button>'
    : '<div class="choice-col">' + ev.def.choices.map((ch, i) =>
        '<button type="button" class="choice-btn" data-action="event-choice" data-index="' + i + '"' +
        (ch.can && !ch.can(run) ? ' disabled' : '') + '><strong>' + G.esc(ch.label) +
        '</strong><span>' + G.esc(ch.hint) + '</span></button>').join('') + '</div>';
  return G.hudHtml() +
    '<main class="stage panel-stage"><div class="stars"></div>' +
    '<div class="panel-art" style="--hue:' + ev.def.hue + '">' + G.icon(ev.def.art, 84) + '</div>' +
    '<h2 class="panel-title">' + G.esc(ev.def.title) + '</h2>' +
    '<p class="panel-sub event-text">' + G.esc(ev.def.text) + '</p>' + body + '</main>';
};

G.screens.treasure = function () {
  const t = G.state.treasure;
  const relic = t.relic ? G.RELICS[t.relic] : null;
  return G.hudHtml() +
    '<main class="stage panel-stage"><div class="stars"></div>' +
    '<div class="panel-art" style="--hue:52">' + G.icon('chest', 84) + '</div>' +
    '<h2 class="panel-title">Sunken Treasure</h2>' +
    '<div class="loot-row"><span class="loot-chip">' + G.icon('coin', 18) + '+' + t.gold + ' gold</span>' +
    (relic ? '<span class="loot-chip relic-loot">' + G.icon(relic.icon, 18) + G.esc(relic.name) + '</span>' : '') +
    '</div>' + (relic ? '<p class="reward-relic">' + G.esc(relic.text) + '</p>' : '') +
    '<button type="button" class="big-btn" data-action="leave">Take it and descend</button></main>';
};

/* ---------- endings ---------- */
G.endingHtml = function (won) {
  const run = G.state.run;
  const mins = Math.max(1, Math.round((Date.now() - run.startedAt) / 60000));
  const stats = [
    ['Floor reached', Math.min(run.floor, 13) + ' / 13'],
    ['Creatures dissolved', run.kills],
    ['Cards in deck', run.deck.length],
    ['Relics carried', run.relics.length],
    ['Cards played', run.cardsPlayed],
    ['Gold earned', run.goldEarned],
    ['Time', mins + ' min'],
    ['Ascension', (run.ascension || 0) + ' — ' + G.ASCENSIONS[run.ascension || 0].name],
    ['Seed', run.seed],
  ].map((s) => '<div class="stat-row"><span>' + s[0] + '</span><strong>' + G.esc(String(s[1])) + '</strong></div>').join('');
  const led = G.ledger;
  return G.hudHtml() +
    '<main class="stage panel-stage ending-stage"><div class="stars"></div>' +
    (won ? '<div class="ending-art">' + G.keeperArt() + '</div>'
         : '<div class="ending-art dim">' + G.enemyArt('leviathan', 255, true) + '</div>') +
    '<h2 class="panel-title ' + (won ? 'win-title' : 'lose-title') + '">' +
      (won ? 'THE SKY RELIGHTS' : 'THE LANTERN GOES OUT') + '</h2>' +
    '<p class="panel-sub">' + (won
      ? 'The Mother of Gloom sinks, and ten thousand drowned stars rise past you, back to their places. The lighthouse burns on.'
      : 'The Gloom closes over the stair. But a Keeper\u2019s deck is never truly lost — shuffle, and descend again.') + '</p>' +
    '<div class="score-big">Score ' + G.runScore(run) + '</div>' +
    '<div class="stats-grid">' + stats + '</div>' +
    '<p class="ending-ledger">Keeper\u2019s Ledger: ' + led.runs + ' descents · ' + led.wins +
      ' wins · best score ' + led.bestScore + ' · ' +
      Object.keys(led.achievements).length + '/' + G.ACHIEVEMENTS.length + ' achievements · ' +
      Object.keys(led.seenCards).length + '/' + Object.keys(G.CARDS).length + ' cards seen</p>' +
    '<div class="title-actions">' +
      '<button type="button" class="big-btn" data-action="start-run">New Descent</button>' +
      '<button type="button" class="ghost-btn" data-action="retry-seed">Retry seed ' + G.esc(run.seed) + '</button>' +
    '</div></main>';
};
G.screens.victory = function () { return G.endingHtml(true); };
G.screens.defeat = function () { return G.endingHtml(false); };

/* ---------- overlays: help, deck view, card pickers ---------- */
G.overlayHtml = function () {
  const kind = G.state.overlay;
  const run = G.state.run;
  let inner = '';
  if (kind === 'help') {
    inner = '<h2>How to play</h2>' +
      '<p><strong>Descend.</strong> Pick a glowing room on the map. Battles, elites, shops, rests, ' +
      'mysteries and treasure branch downward; the Mother of Gloom waits below floor 12.</p>' +
      '<p><strong>Fight.</strong> Each turn you draw 5 cards and gain 3 Energy. Cards cost Energy (top-left orb). ' +
      'The badge over a creature is its <em>intent</em> — exactly what it will do after you end your turn. ' +
      'Block absorbs damage; Burn ticks each enemy turn; Vulnerable takes +50% damage; Weak deals -25%.</p>' +
      '<p><strong>Build.</strong> After each victory, draft 1 of 3 cards (or skip). Forge a plan: stack ' +
      '<em>Burn</em> and fan it, hide behind a <em>Barricade</em> of Block, ride the <em>Current</em> of card draw, ' +
      'gain <em>Strength</em> for multi-hit volleys, or go <em>Tidebound</em> and time your biggest cards ' +
      'to the Flood. Elites and treasure grant relics; shops sell cards and burn your mistakes away; ' +
      'rests heal or upgrade.</p>' +
      '<p><strong>The Tide.</strong> The gauge at the top of the fight runs 0–5, rises by 1 at the start of ' +
      'your turn, and crashes from 5 back to 0. At <em>Flood</em> (4–5) your Attacks deal +2 per hit; at ' +
      '<em>Ebb</em> (0–1) Block from cards is +3. Tidebound cards scale with the gauge, Ebb cards spend it — ' +
      'and the Drowned Admiral will try to drain it before your Flood arrives.</p>' +
      '<p><strong>Kindled.</strong> Every 3rd card you play in a turn kindles the lantern: +1 Energy on the ' +
      'spot. Cheap cards and draw effects turn one good turn into a chain.</p>' +
      '<p><strong>Between descents.</strong> Your run autosaves on the map — close the tab and Continue later. ' +
      'The Keeper\u2019s Ledger keeps lifetime stats, achievements and your card collection; the Daily Descent ' +
      'deals one shared seed per day; Ascension tiers make the sea meaner for a bigger score.</p>' +
      '<p><strong>Keys.</strong> 1–9 play a card, Tab cycles your target, E / Space ends the turn, ' +
      'click a creature to target it, H help, M mute, Esc closes panels.</p>';
  } else if (kind === 'ledger') {
    const led = G.ledger;
    const cardIds = Object.keys(G.CARDS);
    const relicIds = Object.keys(G.RELICS);
    const achHtml = G.ACHIEVEMENTS.map((a) => {
      const got = !!led.achievements[a.id];
      return '<div class="ach' + (got ? ' got' : '') + '">' +
        '<span class="ach-icon">' + G.icon(a.icon, 22) + '</span>' +
        '<div><strong>' + G.esc(got ? a.name : '???') + '</strong>' +
        '<p>' + G.esc(a.text) + '</p></div></div>';
    }).join('');
    const collection = cardIds.map((id) => led.seenCards[id]
      ? G.cardHtml({ id, up: false }, { small: true })
      : '<div class="card-unknown">?<span>unseen</span></div>').join('');
    const relicRow = relicIds.map((id) => {
      const r = G.RELICS[id];
      const got = !!led.seenRelics[id];
      return '<span class="relic ledger-relic' + (got ? '' : ' unseen') + '" style="--hue:' + r.hue +
        '" data-tip="' + G.esc(got ? r.name + ' — ' + r.text : 'An undiscovered relic.') + '">' +
        G.icon(r.icon, 19) + '</span>';
    }).join('');
    inner = '<h2>The Keeper\u2019s Ledger</h2>' +
      '<div class="ledger-stats">' +
        '<div><strong>' + led.runs + '</strong><span>descents</span></div>' +
        '<div><strong>' + led.wins + '</strong><span>skies relit</span></div>' +
        '<div><strong>' + led.bestFloor + '</strong><span>best floor</span></div>' +
        '<div><strong>' + led.bestScore + '</strong><span>best score</span></div>' +
        '<div><strong>' + led.elites + '</strong><span>elites dissolved</span></div>' +
        '<div><strong>' + led.kindled + '</strong><span>times kindled</span></div>' +
        '<div><strong>' + (led.ascCleared >= 0 ? 'A' + led.ascCleared : '—') + '</strong><span>ascension cleared</span></div>' +
      '</div>' +
      '<h3 class="ledger-h">Achievements (' + Object.keys(led.achievements).length + '/' +
        G.ACHIEVEMENTS.length + ')</h3><div class="ach-grid">' + achHtml + '</div>' +
      '<h3 class="ledger-h">Relics discovered (' + Object.keys(led.seenRelics).length + '/' +
        relicIds.length + ')</h3><div class="ledger-relics">' + relicRow + '</div>' +
      '<h3 class="ledger-h">Card collection (' + Object.keys(led.seenCards).length + '/' +
        cardIds.length + ')</h3><div class="deck-grid">' + collection + '</div>';
  } else if (kind === 'deck') {
    const sorted = run.deck.slice().sort((a, b) =>
      G.cardDef(a).type.localeCompare(G.cardDef(b).type) || a.id.localeCompare(b.id));
    inner = '<h2>Your deck (' + run.deck.length + ' cards)</h2><div class="deck-grid">' +
      sorted.map((inst) => G.cardHtml(inst, { small: true })).join('') + '</div>';
  } else if (kind === 'upgrade' || kind === 'remove') {
    const pool = run.deck.map((inst, i) => ({ inst, i }))
      .filter((x) => kind === 'remove' || !x.inst.up);
    inner = '<h2>' + (kind === 'upgrade' ? 'Upgrade which card?' : 'Burn which card away?') + '</h2>' +
      (pool.length
        ? '<div class="deck-grid">' + pool.map((x) =>
            G.cardHtml(x.inst, { small: true, action: 'pick-card', index: x.i })).join('') + '</div>'
        : '<p>Nothing here can change.</p>');
  }
  return '<div class="overlay" data-action="close-overlay"><div class="overlay-panel" role="dialog">' +
    '<button type="button" class="overlay-close" data-action="close-overlay" aria-label="Close">×</button>' +
    inner + '</div></div>';
};
