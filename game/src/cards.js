'use strict';
/* Lanternfall — the card pool.
   Four archetypes braid through the pool:
     EMBER   stack Burn, then Fan the Flames to double it.
     BULWARK pile up Block behind a Barricade and Mirror Aegis.
     CURRENT draw and discard your way to the perfect hand.
     FLARE   gain Strength, then cash it in with multi-hit volleys.
   fx is a flat effect bag interpreted by combat.js; up overrides fx
   (and sometimes cost) for the upgraded (+) version of the card. */
window.G = window.G || {};

G.CARDS = {
  /* ---- starter deck ---- */
  strike: { name: 'Lantern Strike', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', art: 'flame', hue: 28,
    fx: { dmg: 6 }, up: { dmg: 9 }, text: 'Deal {dmg} damage.' },
  brace: { name: 'Brace the Light', cost: 1, type: 'skill', rarity: 'starter', target: 'self', art: 'shield', hue: 205,
    fx: { block: 6 }, up: { block: 9 }, text: 'Gain {block} Block.' },
  kindling: { name: 'Kindling', cost: 1, type: 'skill', rarity: 'starter', target: 'enemy', art: 'ember', hue: 14,
    fx: { burn: 3 }, up: { burn: 5 }, text: 'Apply {burn} Burn.' },
  focus: { name: 'Focus Beam', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', art: 'lens', hue: 46,
    fx: { dmg: 9 }, up: { dmg: 12 }, text: 'Deal {dmg} damage.' },

  /* ---- common ---- */
  emberJab: { name: 'Ember Jab', cost: 0, type: 'attack', rarity: 'common', target: 'enemy', art: 'ember', hue: 18,
    fx: { dmg: 4 }, up: { dmg: 6 }, text: 'Deal {dmg} damage.' },
  twinSparks: { name: 'Twin Sparks', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', art: 'spark', hue: 38,
    fx: { dmg: 4, hits: 2 }, up: { dmg: 5 }, text: 'Deal {dmg} damage {hits} times.' },
  searingBrand: { name: 'Searing Brand', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', art: 'brand', hue: 8,
    fx: { dmg: 6, burn: 2 }, up: { dmg: 8, burn: 3 }, text: 'Deal {dmg} damage. Apply {burn} Burn.' },
  sweepingBeam: { name: 'Sweeping Beam', cost: 1, type: 'attack', rarity: 'common', target: 'all', art: 'lens', hue: 52,
    fx: { dmg: 5, aoe: 1 }, up: { dmg: 7 }, text: 'Deal {dmg} damage to ALL enemies.' },
  riptideCut: { name: 'Riptide Cut', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', art: 'wave', hue: 190,
    fx: { dmg: 7, draw: 1 }, up: { dmg: 9 }, text: 'Deal {dmg} damage. Draw {draw} card.' },
  tidalGuard: { name: 'Tidal Guard', cost: 1, type: 'skill', rarity: 'common', target: 'self', art: 'wave', hue: 198,
    fx: { block: 8 }, up: { block: 11 }, text: 'Gain {block} Block.' },
  secondWind: { name: 'Second Wind', cost: 1, type: 'skill', rarity: 'common', target: 'self', art: 'wind', hue: 160,
    fx: { block: 5, draw: 1 }, up: { block: 7 }, text: 'Gain {block} Block. Draw {draw} card.' },
  oilWick: { name: 'Oil the Wick', cost: 0, type: 'skill', rarity: 'common', target: 'self', art: 'flask', hue: 34,
    fx: { energy: 1, exhaust: 1 }, up: { energy: 2 }, text: 'Gain {energy} Energy. Exhaust.' },
  chartShoals: { name: 'Chart the Shoals', cost: 1, type: 'skill', rarity: 'common', target: 'self', art: 'chart', hue: 174,
    fx: { draw: 2 }, up: { draw: 3 }, text: 'Draw {draw} cards.' },
  saltWard: { name: 'Salt Ward', cost: 1, type: 'skill', rarity: 'common', target: 'enemy', art: 'salt', hue: 220,
    fx: { block: 6, weak: 1 }, up: { block: 8, weak: 2 }, text: 'Gain {block} Block. Apply {weak} Weak.' },
  patchSails: { name: 'Patch the Sails', cost: 1, type: 'skill', rarity: 'common', target: 'self', art: 'sail', hue: 140,
    fx: { heal: 4, exhaust: 1 }, up: { heal: 7 }, text: 'Heal {heal} HP. Exhaust.' },
  glassShard: { name: 'Glass Shard', cost: 0, type: 'attack', rarity: 'common', target: 'enemy', art: 'shard', hue: 265,
    fx: { dmg: 3, vuln: 1 }, up: { dmg: 5 }, text: 'Deal {dmg} damage. Apply {vuln} Vulnerable.' },

  /* ---- uncommon ---- */
  slowPyre: { name: 'Slow Pyre', cost: 1, type: 'skill', rarity: 'uncommon', target: 'enemy', art: 'pyre', hue: 4,
    fx: { burn: 5 }, up: { burn: 7 }, text: 'Apply {burn} Burn.' },
  fanFlames: { name: 'Fan the Flames', cost: 1, type: 'skill', rarity: 'uncommon', target: 'enemy', art: 'wind', hue: 22,
    fx: { doubleBurn: 1, exhaust: 1 }, up: { cost: 0 }, text: 'Double the target\u2019s Burn. Exhaust.' },
  mirrorAegis: { name: 'Mirror Aegis', cost: 2, type: 'skill', rarity: 'uncommon', target: 'self', art: 'mirror', hue: 210,
    fx: { block: 14 }, up: { block: 18 }, text: 'Gain {block} Block.' },
  crackHull: { name: 'Crack the Hull', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', art: 'shard', hue: 250,
    fx: { dmg: 5, vuln: 2 }, up: { dmg: 7, vuln: 3 }, text: 'Deal {dmg} damage. Apply {vuln} Vulnerable.' },
  fogbank: { name: 'Fogbank', cost: 1, type: 'skill', rarity: 'uncommon', target: 'all', art: 'fog', hue: 215,
    fx: { weak: 2, aoe: 1 }, up: { weak: 3 }, text: 'Apply {weak} Weak to ALL enemies.' },
  deepCurrent: { name: 'Deep Current', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', art: 'wave', hue: 186,
    fx: { draw: 3, exhaust: 1 }, up: { exhaust: 0 }, text: 'Draw {draw} cards. Exhaust.' },
  stoke: { name: 'Stoke the Furnace', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', art: 'pyre', hue: 30,
    fx: { str: 2, exhaust: 1 }, up: { str: 3 }, text: 'Gain {str} Strength. Exhaust.' },
  keptEmber: { name: 'Kept Ember', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', art: 'ember', hue: 16,
    fx: { dmg: 9, retain: 1 }, up: { dmg: 12 }, text: 'Retain. Deal {dmg} damage.' },
  ghostLight: { name: 'Ghost Light', cost: 0, type: 'skill', rarity: 'uncommon', target: 'self', art: 'ghost', hue: 150,
    fx: { block: 9, draw: 1, ethereal: 1 }, up: { block: 12 }, text: 'Ethereal. Gain {block} Block. Draw {draw}.' },
  starfallVolley: { name: 'Starfall Volley', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy', art: 'star', hue: 48,
    fx: { dmg: 3, hits: 4 }, up: { dmg: 4 }, text: 'Deal {dmg} damage {hits} times.' },
  emberstorm: { name: 'Emberstorm', cost: 2, type: 'attack', rarity: 'uncommon', target: 'all', art: 'storm', hue: 12,
    fx: { dmg: 8, burn: 2, aoe: 1 }, up: { dmg: 10, burn: 3 }, text: 'Deal {dmg} damage and apply {burn} Burn to ALL enemies.' },
  thornLantern: { name: 'Thorn Lantern', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', art: 'thorn', hue: 110,
    fx: { power: { thorns: 3 } }, up: { power: { thorns: 5 } }, text: 'Whenever you are attacked, deal {thorns} damage back.' },
  furnaceHeart: { name: 'Furnace Heart', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', art: 'heart', hue: 0,
    fx: { power: { str: 2 } }, up: { power: { str: 3 } }, text: 'Gain {str} Strength.' },

  /* ---- rare ---- */
  barricadeDawn: { name: 'Barricade of Dawn', cost: 2, type: 'power', rarity: 'rare', target: 'self', art: 'shield', hue: 44,
    fx: { power: { retainBlock: 1 } }, up: { cost: 1 }, text: 'Your Block no longer expires at end of turn.' },
  eternalFlame: { name: 'Eternal Flame', cost: 2, type: 'power', rarity: 'rare', target: 'self', art: 'flame', hue: 36,
    fx: { power: { energyTurn: 1 } }, up: { cost: 1 }, text: 'Gain {energyTurn} extra Energy each turn.' },
  leviathanHeart: { name: 'Leviathan\u2019s Heart', cost: 2, type: 'power', rarity: 'rare', target: 'self', art: 'heart', hue: 330,
    fx: { power: { regen: 3 } }, up: { power: { regen: 4 } }, text: 'Heal {regen} HP at the start of each turn.' },
  supernovaLens: { name: 'Supernova Lens', cost: 3, type: 'attack', rarity: 'rare', target: 'all', art: 'lens', hue: 280,
    fx: { dmg: 22, aoe: 1 }, up: { dmg: 28 }, text: 'Deal {dmg} damage to ALL enemies.' },
  doomBell: { name: 'Doom Bell', cost: 2, type: 'attack', rarity: 'rare', target: 'enemy', art: 'bell', hue: 270,
    fx: { dmg: 18, vuln: 2 }, up: { dmg: 24 }, text: 'Deal {dmg} damage. Apply {vuln} Vulnerable.' },
  phoenixDraft: { name: 'Phoenix Draft', cost: 1, type: 'skill', rarity: 'rare', target: 'self', art: 'ghost', hue: 24,
    fx: { draw: 4, energy: 1, exhaust: 1 }, up: { draw: 5 }, text: 'Draw {draw} cards. Gain {energy} Energy. Exhaust.' },
  perfectMirror: { name: 'Perfect Mirror', cost: 2, type: 'skill', rarity: 'rare', target: 'self', art: 'mirror', hue: 195,
    fx: { block: 20, retain: 1 }, up: { block: 26 }, text: 'Retain. Gain {block} Block.' },
  choirOfEmbers: { name: 'Choir of Embers', cost: 2, type: 'power', rarity: 'rare', target: 'self', art: 'pyre', hue: 6,
    fx: { power: { burnAllTurn: 2 } }, up: { power: { burnAllTurn: 3 } }, text: 'At the start of your turn, apply {burnAllTurn} Burn to ALL enemies.' },
};

G.STARTER_DECK = ['strike', 'strike', 'strike', 'strike', 'brace', 'brace', 'brace', 'brace', 'kindling', 'focus'];
G.DRAFT_POOL = Object.keys(G.CARDS).filter((id) => G.CARDS[id].rarity !== 'starter');

/* A card instance in a deck/hand: {id, up} — definition lives in G.CARDS. */
G.cardDef = function (inst) { return G.CARDS[inst.id]; };
G.cardCost = function (inst) {
  const d = G.CARDS[inst.id];
  if (inst.up && d.up && typeof d.up.cost === 'number') return d.up.cost;
  return d.cost;
};
G.cardFx = function (inst) {
  const d = G.CARDS[inst.id];
  if (!inst.up || !d.up) return d.fx;
  const merged = Object.assign({}, d.fx);
  for (const k of Object.keys(d.up)) if (k !== 'cost') merged[k] = d.up[k];
  return merged;
};
G.cardName = function (inst) { return G.CARDS[inst.id].name + (inst.up ? '+' : ''); };
G.cardText = function (inst) {
  const d = G.CARDS[inst.id];
  const fx = G.cardFx(inst);
  const flat = Object.assign({}, fx, fx.power || {});
  return d.text.replace(/\{(\w+)\}/g, (m, k) => (flat[k] !== undefined ? String(flat[k]) : m));
};

/* Roll one draft offer: rarity weights shift deeper into the descent. */
G.rollCardOffer = function (rng, depth) {
  const rareW = 4 + depth * 0.9;
  const rarity = rng.weighted([['common', 62], ['uncommon', 34], ['rare', rareW]]);
  const pool = G.DRAFT_POOL.filter((id) => G.CARDS[id].rarity === rarity);
  return rng.pick(pool.length ? pool : G.DRAFT_POOL);
};
G.rollDraft = function (rng, depth, count) {
  const seen = new Set();
  const out = [];
  let guard = 0;
  while (out.length < count && guard++ < 60) {
    const id = G.rollCardOffer(rng, depth);
    if (seen.has(id)) continue;
    seen.add(id);
    out.push({ id, up: false });
  }
  return out;
};
