'use strict';
/* Lanternfall — the Keeper's Ledger and the saved descent.
   Meta-progression that survives between runs (localStorage, with an
   in-memory fallback when storage is unavailable): lifetime stats,
   achievements, the card/relic collection, the highest Ascension
   cleared — plus a resumable save of the current run, written every
   time the player stands on the map choosing a room. */
window.G = window.G || {};

const LEDGER_KEY = 'lanternfall-ledger-v2';
const SAVE_KEY = 'lanternfall-save-v2';
const memoryStore = {};

function storeGet(key) {
  try {
    const v = window.localStorage.getItem(key);
    if (v !== null && v !== undefined) return v;
  } catch (err) { /* storage blocked: fall through to memory */ }
  return Object.prototype.hasOwnProperty.call(memoryStore, key) ? memoryStore[key] : null;
}
function storeSet(key, value) {
  memoryStore[key] = value;
  try { window.localStorage.setItem(key, value); } catch (err) { /* memory copy stands */ }
}
function storeRemove(key) {
  delete memoryStore[key];
  try { window.localStorage.removeItem(key); } catch (err) { /* already gone */ }
}

G.ACHIEVEMENTS = [
  { id: 'firstDescent', name: 'First Descent', icon: 'lantern', text: 'Begin a run down the Sunken Stair.' },
  { id: 'floodRider', name: 'Flood Rider', icon: 'wave', text: 'Reach the Flood (Tide 4) in combat.' },
  { id: 'kindled', name: 'Kindled', icon: 'flame', text: 'Play 3 cards in one turn and kindle the lantern.' },
  { id: 'eliteSlayer', name: 'Elite Slayer', icon: 'skull', text: 'Dissolve an elite of the Gloom.' },
  { id: 'deepDiver', name: 'Deep Diver', icon: 'camp', text: 'Reach floor 10 of the Sunken Stair.' },
  { id: 'skyRelit', name: 'The Sky Relit', icon: 'star', text: 'Defeat the Mother of Gloom.' },
  { id: 'ascendant', name: 'Ascendant', icon: 'up', text: 'Win a run on Ascension 1 or higher.' },
  { id: 'collector', name: 'Collector', icon: 'deck', text: 'See 25 different cards across your runs.' },
];

function blankLedger() {
  return {
    runs: 0, wins: 0, bestFloor: 0, bestScore: 0,
    kindled: 0, elites: 0, ascCleared: -1,
    seenCards: {}, seenRelics: {}, achievements: {},
  };
}

G.ledger = blankLedger();
(function loadLedger() {
  try {
    const raw = storeGet(LEDGER_KEY);
    if (raw) G.ledger = Object.assign(blankLedger(), JSON.parse(raw));
  } catch (err) { G.ledger = blankLedger(); }
})();

G.ledgerSave = function () {
  try { storeSet(LEDGER_KEY, JSON.stringify(G.ledger)); } catch (err) { /* non-fatal */ }
};

/* Unlock an achievement once; returns true when it is newly earned so
   callers can announce it in the combat log / ending screen. */
G.unlockAchievement = function (id) {
  if (G.ledger.achievements[id]) return false;
  G.ledger.achievements[id] = Date.now();
  G.ledgerSave();
  const def = G.ACHIEVEMENTS.find((a) => a.id === id);
  if (def && G.state && G.state.combat && !G.state.combat.over) {
    G.combatLog(G.state.combat, 'Ledger: achievement unlocked — ' + def.name + '.');
  }
  return true;
};

G.ledgerNoteCard = function (id) {
  if (!G.CARDS[id] || G.ledger.seenCards[id]) return;
  G.ledger.seenCards[id] = 1;
  G.ledgerSave();
  if (Object.keys(G.ledger.seenCards).length >= 25) G.unlockAchievement('collector');
};
G.ledgerNoteRelic = function (id) {
  if (!G.RELICS[id] || G.ledger.seenRelics[id]) return;
  G.ledger.seenRelics[id] = 1;
  G.ledgerSave();
};

/* Note everything the current run is carrying (deck + relics). */
G.ledgerSyncRun = function (run) {
  if (!run) return;
  for (const inst of run.deck) G.ledgerNoteCard(inst.id);
  for (const id of run.relics) G.ledgerNoteRelic(id);
  if (run.floor >= 10) G.unlockAchievement('deepDiver');
  if (run.floor > G.ledger.bestFloor) { G.ledger.bestFloor = run.floor; G.ledgerSave(); }
};

G.ledgerRunStarted = function (run) {
  G.ledger.runs += 1;
  G.ledgerSave();
  G.unlockAchievement('firstDescent');
  G.ledgerSyncRun(run);
};

G.ledgerRunEnded = function (run, won) {
  const score = G.runScore(run);
  if (won) {
    G.ledger.wins += 1;
    G.unlockAchievement('skyRelit');
    if ((run.ascension || 0) >= 1) G.unlockAchievement('ascendant');
    if ((run.ascension || 0) > G.ledger.ascCleared) G.ledger.ascCleared = run.ascension || 0;
  }
  if (score > G.ledger.bestScore) G.ledger.bestScore = score;
  if (run.floor > G.ledger.bestFloor) G.ledger.bestFloor = run.floor;
  G.ledgerSave();
  G.clearSave();
};

/* ---- saved descent (resume) ---- */
/* Only plain data crosses the save boundary; the RNG stream is its
   single state word, the map is already plain nodes. */
G.saveRun = function (run) {
  if (!run || run.over) return;
  const data = {
    v: 2, seed: run.seed, ascension: run.ascension || 0,
    hp: run.hp, maxHp: run.maxHp, gold: run.gold,
    deck: run.deck, relics: run.relics, potions: run.potions,
    map: run.map, currentNode: run.currentNode, visited: run.visited,
    floor: run.floor, kills: run.kills, cardsPlayed: run.cardsPlayed,
    goldEarned: run.goldEarned, removeCost: run.removeCost,
    featherUsed: !!run.featherUsed, rngState: run.rng.getState(),
    savedAt: Date.now(),
  };
  try { storeSet(SAVE_KEY, JSON.stringify(data)); } catch (err) { /* non-fatal */ }
};

G.peekSave = function () {
  try {
    const raw = storeGet(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || data.v !== 2 || !data.map || !data.deck) return null;
    return data;
  } catch (err) { return null; }
};

G.loadSave = function () {
  const data = G.peekSave();
  if (!data) return null;
  const run = {
    seed: data.seed, ascension: data.ascension || 0,
    rng: G.makeRng(data.seed),
    hp: data.hp, maxHp: data.maxHp, gold: data.gold,
    deck: data.deck, relics: data.relics, potions: data.potions,
    map: data.map, currentNode: data.currentNode, visited: data.visited,
    floor: data.floor, kills: data.kills, cardsPlayed: data.cardsPlayed,
    goldEarned: data.goldEarned, startedAt: Date.now(),
    removeCost: data.removeCost, featherUsed: data.featherUsed,
    over: false, won: false,
  };
  run.rng.setState(data.rngState);
  return run;
};

G.clearSave = function () { storeRemove(SAVE_KEY); };

/* The Daily Descent: one shared seed per calendar day. */
G.dailySeed = function () {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return 'daily-' + now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
};
