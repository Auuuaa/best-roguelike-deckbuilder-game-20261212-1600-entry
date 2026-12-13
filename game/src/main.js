'use strict';
/* Lanternfall — boot, input routing and keyboard play.
   One delegated click handler reads data-action attributes; every
   screen is a pure render of G.state, so input only mutates state. */
window.G = window.G || {};

G.state = {
  screen: 'title', run: null, combat: null, reward: null, shop: null,
  event: null, treasure: null, overlay: null, overlayContext: null,
  pendingSeed: '', pendingAscension: 0,
};
G.shotMode = false;

G.beginRun = function (seedText, ascension) {
  const seed = (seedText || '').trim() ||
    String(Math.floor(Math.random() * 900000) + 100000);
  const asc = ascension === undefined ? (G.state.pendingAscension || 0) : ascension;
  G.state.run = G.newRun(seed, asc);
  G.state.combat = null;
  G.state.overlay = null;
  G.state.screen = 'map';
  G.ledgerRunStarted(G.state.run);
  G.saveRun(G.state.run);
  G.audio.play('relic');
  G.render();
};

G.continueRun = function () {
  const run = G.loadSave();
  if (!run) { G.render(); return; }
  G.state.run = run;
  G.state.combat = null;
  G.state.overlay = null;
  G.state.screen = 'map';
  G.ledgerSyncRun(run);
  G.audio.play('relic');
  G.render();
};

G.toMap = function () {
  G.state.overlay = null;
  G.state.screen = 'map';
  /* standing on the map choosing a room is the autosave point */
  if (G.state.run && !G.state.run.over) {
    G.ledgerSyncRun(G.state.run);
    G.saveRun(G.state.run);
  }
  G.render();
};

const ACTIONS = {
  'start-run': () => {
    const input = document.getElementById('seed-input');
    G.beginRun(input ? input.value : '');
  },
  'retry-seed': () => G.beginRun(
    G.state.run ? G.state.run.seed : '',
    G.state.run ? G.state.run.ascension : undefined),
  'daily-run': () => G.beginRun(G.dailySeed()),
  'continue-run': () => G.continueRun(),
  'cycle-ascension': () => {
    G.state.pendingAscension = ((G.state.pendingAscension || 0) + 1) % G.ASCENSIONS.length;
    G.audio.play('turn');
    G.render();
  },
  'ledger': () => { G.state.overlay = 'ledger'; G.render(); },
  'copy-seed': (el) => {
    const seed = G.state.run ? G.state.run.seed : '';
    const done = () => { el.textContent = 'seed copied!'; };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(seed).then(done, () => { el.textContent = 'seed ' + seed; });
    } else {
      el.textContent = 'seed ' + seed;
    }
  },
  'help': () => { G.state.overlay = 'help'; G.render(); },
  'deck': () => { if (G.state.run) { G.state.overlay = 'deck'; G.render(); } },
  'mute': () => { G.audio.muted = !G.audio.muted; G.render(); },
  'close-overlay': (el, ev) => {
    if (ev.target.closest('.overlay-panel') && !ev.target.closest('.overlay-close')) return;
    G.state.overlay = null;
    G.render();
  },
  'node': (el) => {
    const node = G.nodeById(G.state.run, el.getAttribute('data-id'));
    if (node) { G.audio.play('turn'); G.enterNode(node); }
  },
  'card': (el) => {
    const idx = Number(el.getAttribute('data-index'));
    const result = G.playCard(idx, null);
    if (result !== 'played') G.render();
  },
  'target': (el) => {
    const c = G.state.combat;
    if (!c || c.busy) return;
    const uid = el.getAttribute('data-uid');
    if (c.selectedCard >= 0) {
      const idx = c.selectedCard;
      c.selectedTarget = uid;
      if (G.playCard(idx, uid) !== 'played') G.render();
    } else {
      c.selectedTarget = uid;
      G.audio.play('turn');
      G.render();
    }
  },
  'end-turn': () => G.endTurn(),
  'potion': (el) => {
    if (G.state.screen === 'combat') G.usePotion(Number(el.getAttribute('data-index')));
  },
  'draft': (el) => {
    const inst = G.state.reward.cards[Number(el.getAttribute('data-index'))];
    if (inst) {
      G.state.run.deck.push({ id: inst.id, up: inst.up });
      G.audio.play('card');
    }
    G.toMap();
  },
  'skip-draft': () => G.toMap(),
  'leave': () => G.toMap(),
  'buy-card': (el) => {
    const run = G.state.run, slot = G.state.shop.cards[Number(el.getAttribute('data-index'))];
    if (!slot || slot.sold || run.gold < slot.price) return;
    run.gold -= slot.price;
    slot.sold = true;
    run.deck.push({ id: slot.inst.id, up: slot.inst.up });
    G.ledgerNoteCard(slot.inst.id);
    G.audio.play('coin');
    G.render();
  },
  'buy-relic': (el) => {
    const run = G.state.run, slot = G.state.shop.relics[Number(el.getAttribute('data-index'))];
    if (!slot || slot.sold || run.gold < slot.price) return;
    run.gold -= slot.price;
    slot.sold = true;
    run.relics.push(slot.id);
    G.ledgerNoteRelic(slot.id);
    G.audio.play('relic');
    G.render();
  },
  'buy-potion': () => {
    const run = G.state.run, slot = G.state.shop.potion;
    const free = run.potions.indexOf(null);
    if (slot.sold || run.gold < slot.price || free < 0) return;
    run.gold -= slot.price;
    slot.sold = true;
    run.potions[free] = slot.id;
    G.audio.play('coin');
    G.render();
  },
  'remove-card': () => {
    if (G.state.run.gold < G.state.run.removeCost) return;
    G.state.overlay = 'remove';
    G.state.overlayContext = 'shop';
    G.render();
  },
  'rest-heal': () => {
    const run = G.state.run;
    const pct = G.hasRelic(run, 'wovenSail') ? 0.6 : 0.35;
    G.healRun(run, Math.round(run.maxHp * pct));
    G.audio.play('relic');
    G.toMap();
  },
  'rest-upgrade': () => {
    G.state.overlay = 'upgrade';
    G.state.overlayContext = 'rest';
    G.render();
  },
  'pick-card': (el) => {
    const run = G.state.run;
    const idx = Number(el.getAttribute('data-index'));
    if (G.state.overlay === 'upgrade') {
      if (run.deck[idx]) run.deck[idx].up = true;
      G.audio.play('relic');
      G.toMap();
    } else if (G.state.overlay === 'remove') {
      if (run.gold < run.removeCost) return;
      run.gold -= run.removeCost;
      run.removeCost += 25;
      run.deck.splice(idx, 1);
      G.audio.play('hit');
      G.state.overlay = null;
      G.render();
    }
  },
  'event-choice': (el) => {
    const ev = G.state.event;
    const choice = ev.def.choices[Number(el.getAttribute('data-index'))];
    if (!choice || ev.result) return;
    ev.result = choice.apply(G.state.run);
    if (G.state.run.hp <= 0) G.state.run.hp = 1;
    G.ledgerSyncRun(G.state.run);
    G.audio.play('relic');
    G.render();
  },
};

document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const fn = ACTIONS[el.getAttribute('data-action')];
  if (fn) fn(el, ev);
});

document.addEventListener('keydown', (ev) => {
  const key = ev.key.toLowerCase();
  if (ev.target && (ev.target.tagName === 'INPUT' || ev.target.tagName === 'TEXTAREA')) {
    if (key === 'enter') ACTIONS['start-run']();
    return;
  }
  if (key === 'escape') { G.state.overlay = null; G.render(); return; }
  if (key === 'h') { G.state.overlay = G.state.overlay === 'help' ? null : 'help'; G.render(); return; }
  if (key === 'l') { G.state.overlay = G.state.overlay === 'ledger' ? null : 'ledger'; G.render(); return; }
  if (key === 'm') { G.audio.muted = !G.audio.muted; return; }
  if (G.state.screen !== 'combat' || G.state.overlay) return;
  if (key === 'tab') {
    ev.preventDefault();
    const c = G.state.combat;
    const alive = G.aliveEnemies(c);
    if (alive.length > 1) {
      const idx = alive.findIndex((e) => e.uid === c.selectedTarget);
      c.selectedTarget = alive[(idx + 1) % alive.length].uid;
      G.audio.play('turn');
      G.render();
    }
    return;
  }
  if (key === 'e' || key === ' ') { ev.preventDefault(); G.endTurn(); return; }
  const num = Number(key);
  if (num >= 1 && num <= 9) {
    const result = G.playCard(num - 1, null);
    if (result !== 'played') G.render();
  }
});

/* Hover tooltips for anything carrying data-tip. */
document.addEventListener('mouseover', (ev) => {
  const tip = document.getElementById('tooltip');
  const el = ev.target.closest('[data-tip]');
  if (!el) { tip.hidden = true; return; }
  tip.textContent = el.getAttribute('data-tip');
  tip.hidden = false;
  const r = el.getBoundingClientRect();
  tip.style.left = G.clamp(r.left + r.width / 2 - 110, 8, window.innerWidth - 228) + 'px';
  tip.style.top = (r.bottom + 8 > window.innerHeight - 70 ? r.top - 58 : r.bottom + 8) + 'px';
});
document.addEventListener('mouseout', (ev) => {
  if (ev.target.closest && ev.target.closest('[data-tip]')) {
    document.getElementById('tooltip').hidden = true;
  }
});

/* Boot: honour ?seed= and the deterministic ?shot= frames. */
(function boot() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seed = params.get('seed') || '';
  if (shot) {
    G.setupShot(shot, seed || '7');
    return;
  }
  G.state.pendingSeed = seed;
  G.render();
})();
