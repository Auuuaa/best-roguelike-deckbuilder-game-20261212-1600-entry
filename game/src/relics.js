'use strict';
/* Lanternfall — relics (run-long passives) and potions (one-shot flasks). */
window.G = window.G || {};

G.RELICS = {
  brassCompass: { name: 'Brass Compass', icon: 'compass', hue: 42,
    text: 'Draw 1 extra card on the first turn of each combat.' },
  emberCharm: { name: 'Ember Charm', icon: 'ember', hue: 16,
    text: 'Start each combat with 1 Strength.' },
  tidePearl: { name: 'Tide Pearl', icon: 'pearl', hue: 190,
    text: 'Heal 3 HP after each combat.' },
  gildedWick: { name: 'Gilded Wick', icon: 'flame', hue: 48,
    text: 'Gain 25% more gold from battles.' },
  ironLantern: { name: 'Iron Lantern', icon: 'lantern', hue: 210,
    text: 'Start each combat with 7 Block.' },
  phoenixFeather: { name: 'Phoenix Feather', icon: 'feather', hue: 28,
    text: 'The first time you would die, revive at 30% HP instead.' },
  starChart: { name: 'Star Chart', icon: 'chart', hue: 260,
    text: 'Card rewards offer 4 choices instead of 3.' },
  saltCrown: { name: 'Salt Crown', icon: 'crown', hue: 200,
    text: 'Gain 1 extra Energy on the first turn of each combat.' },
  drownedBell: { name: 'Drowned Bell', icon: 'bell', hue: 240,
    text: 'All enemies start combat with 1 Weak.' },
  keepersKey: { name: 'Keeper\u2019s Key', icon: 'key', hue: 52,
    text: 'Treasure rooms also grant 60 gold.' },
  stormBottle: { name: 'Storm Bottle', icon: 'storm', hue: 220,
    text: 'At the start of each combat, apply 3 Burn to a random enemy.' },
  wovenSail: { name: 'Woven Sail', icon: 'sail', hue: 150,
    text: 'Resting heals 60% of max HP instead of 35%.' },
  moonDial: { name: 'Moon Dial', icon: 'moon', hue: 228,
    text: 'Combat starts at Tide 3, one step from the Flood.' },
  ebbCharm: { name: 'Ebb Charm', icon: 'wave', hue: 182,
    text: 'When the Tide crashes back to 0, gain 8 Block.' },
  flintHeart: { name: 'Flint Heart', icon: 'chain', hue: 24,
    text: 'Kindling your lantern (every 3rd card in a turn) also draws 1 card.' },
};

G.POTIONS = {
  emberFlask: { name: 'Ember Flask', icon: 'flask', hue: 14, target: 'enemy',
    text: 'Deal 14 damage to an enemy.' },
  tideTonic: { name: 'Tide Tonic', icon: 'pearl', hue: 185, target: 'self',
    text: 'Heal 16 HP.' },
  starDraught: { name: 'Star Draught', icon: 'star', hue: 48, target: 'self',
    text: 'Gain 2 Energy and draw 2 cards.' },
  ironSalve: { name: 'Iron Salve', icon: 'shield', hue: 210, target: 'self',
    text: 'Gain 14 Block.' },
};

G.hasRelic = function (run, id) { return run.relics.indexOf(id) >= 0; };

/* A relic the run does not own yet, or null when the shelf is empty. */
G.rollRelic = function (run) {
  const pool = Object.keys(G.RELICS).filter((id) => !G.hasRelic(run, id));
  if (!pool.length) return null;
  return run.rng.pick(pool);
};
G.rollPotion = function (run) { return run.rng.pick(Object.keys(G.POTIONS)); };
