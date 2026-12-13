'use strict';
/* Lanternfall — seeded random number generation.
   One mulberry32 stream per run, so a seed fully determines the map,
   the drafts, the shop stock and every enemy intent. */
window.G = window.G || {};

G.hashSeed = function (text) {
  let h = 2166136261 >>> 0;
  const s = String(text);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

G.makeRng = function (seedText) {
  let a = G.hashSeed(seedText) || 2654435769;
  const rng = {
    next() {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    int(lo, hi) { return lo + Math.floor(rng.next() * (hi - lo + 1)); },
    pick(list) { return list[Math.floor(rng.next() * list.length)]; },
    chance(p) { return rng.next() < p; },
    shuffle(list) {
      const out = list.slice();
      for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(rng.next() * (i + 1));
        const tmp = out[i]; out[i] = out[j]; out[j] = tmp;
      }
      return out;
    },
    weighted(pairs) {
      let total = 0;
      for (const p of pairs) total += p[1];
      let roll = rng.next() * total;
      for (const p of pairs) { roll -= p[1]; if (roll <= 0) return p[0]; }
      return pairs[pairs.length - 1][0];
    },
    /* Save/resume: the whole stream is one 32-bit state word. */
    getState() { return a >>> 0; },
    setState(state) { a = (Number(state) >>> 0) || 2654435769; },
  };
  return rng;
};

G.clamp = function (v, lo, hi) { return Math.max(lo, Math.min(hi, v)); };
G.esc = function (s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
};
