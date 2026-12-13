'use strict';
/* Lanternfall — run state and the Sunken Stair map.
   A run is one descent: 12 branching floors of rooms, then the boss.
   The whole map is generated from the run seed up front. */
window.G = window.G || {};

G.MAP_ROWS = 12; /* floors before the boss floor */

G.NODE_TYPES = {
  battle:   { label: 'Battle',   icon: 'sword',   hue: 8 },
  elite:    { label: 'Elite',    icon: 'skull',   hue: 330 },
  rest:     { label: 'Rest',     icon: 'camp',    hue: 130 },
  shop:     { label: 'Shop',     icon: 'coin',    hue: 46 },
  event:    { label: 'Mystery',  icon: 'mystery', hue: 270 },
  treasure: { label: 'Treasure', icon: 'chest',   hue: 52 },
  boss:     { label: 'THE BOSS', icon: 'leviathan', hue: 255 },
};

/* Ascension: opt-in difficulty tiers for Keepers who want a harder sea.
   Higher tiers fatten every creature and pay out in score. */
G.ASCENSIONS = [
  { name: 'Calm Seas', text: 'The descent as the First Keeper charted it.', scoreMult: 1 },
  { name: 'Rising Water', text: 'Creatures have +15% HP. Score ×1.25.', scoreMult: 1.25 },
  { name: 'Cold Lantern', text: 'Creatures have +30% HP and you start at 74 max HP. Score ×1.5.', scoreMult: 1.5 },
  { name: 'The Deep Itself', text: 'Creatures have +45% HP; elites and the Mother start with +1 Strength. Score ×2.', scoreMult: 2 },
];

G.newRun = function (seedText, ascension) {
  const asc = G.clamp(ascension || 0, 0, G.ASCENSIONS.length - 1);
  const maxHp = asc >= 2 ? 74 : 84;
  const run = {
    seed: seedText,
    ascension: asc,
    rng: G.makeRng(seedText),
    hp: maxHp, maxHp, gold: 99,
    deck: G.STARTER_DECK.map((id) => ({ id, up: false })),
    relics: [], potions: ['emberFlask', null, null],
    map: null, currentNode: null, visited: [],
    floor: 0, kills: 0, cardsPlayed: 0, goldEarned: 0, startedAt: Date.now(),
    removeCost: 75, over: false, won: false,
  };
  run.map = G.generateMap(run.rng);
  return run;
};

/* Branching map: each floor holds 2-4 rooms; every room links down to
   1-2 rooms on the next floor, and every room is reachable. Room kinds
   are dealt with pacing rules (no elite before floor 5, a rest before
   the boss, treasure mid-descent, shops spaced out). */
G.generateMap = function (rng) {
  const rows = [];
  for (let r = 0; r < G.MAP_ROWS; r++) {
    const count = r === 0 ? 3 : rng.int(2, 4);
    const row = [];
    for (let i = 0; i < count; i++) {
      row.push({
        id: 'n' + r + '_' + i, row: r, col: i,
        x: (i + 0.5) / count + (rng.next() - 0.5) * 0.06,
        type: 'battle', next: [],
      });
    }
    rows.push(row);
  }
  const boss = { id: 'boss', row: G.MAP_ROWS, col: 0, x: 0.5, type: 'boss', next: [] };
  rows.push([boss]);

  for (let r = 0; r < rows.length - 1; r++) {
    const here = rows[r], below = rows[r + 1];
    for (const node of here) {
      const sorted = below.slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    for (const target of below) {
      const linked = here.some((n) => n.next.indexOf(target.id) >= 0);
      if (!linked) {
        const nearest = here.slice().sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.next.push(target.id);
      }
    }
  }

  const kindFor = (r) => {
    if (r === 0) return 'battle';
    if (r === G.MAP_ROWS - 1) return 'rest';
    if (r === 6) return rng.weighted([['treasure', 3], ['battle', 2], ['event', 1]]);
    return rng.weighted([
      ['battle', 46], ['event', 14], ['rest', 12], ['shop', 10],
      ['elite', r >= 4 ? 13 : 0], ['treasure', 5],
    ]);
  };
  for (let r = 0; r < G.MAP_ROWS; r++) {
    for (const node of rows[r]) node.type = kindFor(r);
    /* keep at least one plain battle per floor so the descent breathes */
    if (!rows[r].some((n) => n.type === 'battle')) rows[r][0].type = 'battle';
  }
  return rows;
};

G.nodeById = function (run, id) {
  for (const row of run.map) for (const n of row) if (n.id === id) return n;
  return null;
};

/* Rooms the player may enter next: floor 0 at the start, afterwards
   only rooms linked from the current room. */
G.reachableNodes = function (run) {
  if (!run.currentNode) return run.map[0].map((n) => n.id);
  const cur = G.nodeById(run, run.currentNode);
  return cur ? cur.next.slice() : [];
};

G.encounterFor = function (run, node) {
  const rng = run.rng;
  if (node.type === 'boss') return G.ENCOUNTERS.boss[0];
  if (node.type === 'elite') return rng.pick(G.ENCOUNTERS.elite);
  const band = node.row < 4 ? 'early' : node.row < 8 ? 'mid' : 'late';
  return rng.pick(G.ENCOUNTERS[band]);
};

/* Gold for winning a fight, before the Gilded Wick bonus. */
G.battleGold = function (run, node) {
  const base = node.type === 'elite' ? run.rng.int(55, 75)
    : node.type === 'boss' ? 200
    : run.rng.int(18, 34) + node.row * 2;
  return G.hasRelic(run, 'gildedWick') ? Math.round(base * 1.25) : base;
};

G.runScore = function (run) {
  const base = run.floor * 120 + run.kills * 45 + run.deck.length * 12 +
    run.relics.length * 90 + run.gold + (run.won ? 1500 : 0) + Math.max(0, run.hp) * 4;
  const mult = G.ASCENSIONS[run.ascension || 0].scoreMult;
  return Math.round(base * mult);
};

G.gainGold = function (run, amount) {
  run.gold += amount;
  if (amount > 0) run.goldEarned += amount;
};
G.healRun = function (run, amount) {
  run.hp = G.clamp(run.hp + amount, 0, run.maxHp);
};
