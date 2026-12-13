'use strict';
/* Lanternfall — the Gloom: creatures that climb the Sunken Stair
   to snuff the last lantern. Every creature telegraphs its next move
   (its intent) so the player plans around it, never guesses. */
window.G = window.G || {};

/* move kinds: attack / attackWeak / attackVuln / defend / buff / debuff / summon */
G.ENEMIES = {
  gloomJelly: { name: 'Gloom Jelly', hp: [24, 30], art: 'jelly', hue: 265, scale: 1,
    moves: [
      { kind: 'attack', dmg: 7, label: 'Sting' },
      { kind: 'attackWeak', dmg: 5, weak: 1, label: 'Numbling Sting' },
      { kind: 'defend', block: 8, label: 'Thicken' },
    ] },
  barnacleBrute: { name: 'Barnacle Brute', hp: [40, 48], art: 'crab', hue: 18, scale: 1.08,
    moves: [
      { kind: 'attack', dmg: 10, label: 'Claw Slam' },
      { kind: 'defend', block: 12, label: 'Shell Up' },
      { kind: 'attack', dmg: 7, hits: 2, label: 'Twin Pincers' },
    ] },
  mothEater: { name: 'Moth-Eater', hp: [28, 34], art: 'moth', hue: 300, scale: 1,
    moves: [
      { kind: 'attack', dmg: 5, hits: 2, label: 'Wing Buffet' },
      { kind: 'buff', str: 2, label: 'Feast on Light' },
      { kind: 'attackVuln', dmg: 8, vuln: 1, label: 'Powder Bite' },
    ] },
  tideWraith: { name: 'Tide Wraith', hp: [32, 38], art: 'wraith', hue: 190, scale: 1.02,
    moves: [
      { kind: 'attackWeak', dmg: 8, weak: 1, label: 'Cold Grasp' },
      { kind: 'attack', dmg: 11, label: 'Drowning Wave' },
      { kind: 'debuff', vuln: 2, label: 'Mark of the Deep' },
    ] },
  kelpStalker: { name: 'Kelp Stalker', hp: [36, 44], art: 'kelp', hue: 130, scale: 1.05,
    moves: [
      { kind: 'attack', dmg: 9, label: 'Lash' },
      { kind: 'buff', str: 2, label: 'Root Deep' },
      { kind: 'attack', dmg: 7, hits: 2, label: 'Double Lash' },
    ] },
  lanternThief: { name: 'Lantern Thief', hp: [30, 36], art: 'thief', hue: 45, scale: 0.98,
    moves: [
      { kind: 'attack', dmg: 7, label: 'Snatch' },
      { kind: 'defend', block: 10, label: 'Hide in Smoke' },
      { kind: 'attackVuln', dmg: 9, vuln: 1, label: 'Hook and Run' },
    ] },
  choirDrowned: { name: 'Drowned Chorister', hp: [34, 42], art: 'choir', hue: 230, scale: 1.04,
    moves: [
      { kind: 'debuff', weak: 2, label: 'Funeral Hymn' },
      { kind: 'attack', dmg: 11, label: 'Toll of Sorrow' },
      { kind: 'buff', str: 3, label: 'Rising Verse' },
    ] },
  /* elites */
  captainRust: { name: 'Captain Rust', hp: [78, 86], art: 'captain', hue: 24, scale: 1.22, elite: true,
    moves: [
      { kind: 'attack', dmg: 13, label: 'Cutlass Arc' },
      { kind: 'attack', dmg: 6, hits: 3, label: 'Flurry of Rust' },
      { kind: 'buff', str: 2, label: 'Rally the Drowned' },
      { kind: 'defend', block: 16, label: 'Iron Stance' },
    ] },
  mirrorWidow: { name: 'The Mirror Widow', hp: [70, 78], art: 'widow', hue: 320, scale: 1.18, elite: true,
    moves: [
      { kind: 'attackVuln', dmg: 11, vuln: 2, label: 'Shatter' },
      { kind: 'attack', dmg: 8, hits: 2, label: 'Glass Fangs' },
      { kind: 'debuff', weak: 2, label: 'Veil of Grief' },
    ] },
  /* the Admiral fights the Tide itself: he drains your gauge before
     the Flood, so Tidebound decks must strike early or rebuild */
  drownedAdmiral: { name: 'The Drowned Admiral', hp: [82, 90], art: 'captain', hue: 205, scale: 1.24, elite: true,
    moves: [
      { kind: 'attack', dmg: 14, label: 'Broadside' },
      { kind: 'tideDrain', dmg: 8, tide: 2, label: 'Command the Ebb' },
      { kind: 'buff', str: 2, label: 'Full Sail' },
      { kind: 'attack', dmg: 6, hits: 3, label: 'Boarding Party' },
    ] },
  /* boss — two phases; below half health she calls her brood and enrages */
  motherGloom: { name: 'Mother of Gloom', hp: [148, 148], art: 'leviathan', hue: 255, scale: 1.55, boss: true,
    moves: [
      { kind: 'attack', dmg: 14, label: 'Abyssal Bite' },
      { kind: 'summon', label: 'Call the Brood' },
      { kind: 'attack', dmg: 8, hits: 2, label: 'Twin Tides' },
      { kind: 'debuff', vuln: 2, label: 'Eclipse Stare' },
      { kind: 'attack', dmg: 22, label: 'Snuff the Light', charge: true },
    ] },
};

/* Encounter tables by depth band. Each entry is a list of enemy ids. */
G.ENCOUNTERS = {
  early: [['gloomJelly'], ['mothEater'], ['gloomJelly', 'gloomJelly'], ['lanternThief']],
  mid: [['barnacleBrute'], ['tideWraith', 'gloomJelly'], ['kelpStalker', 'mothEater'],
        ['choirDrowned'], ['lanternThief', 'gloomJelly'], ['tideWraith']],
  late: [['barnacleBrute', 'mothEater'], ['choirDrowned', 'kelpStalker'],
         ['tideWraith', 'tideWraith'], ['kelpStalker', 'lanternThief', 'gloomJelly']],
  elite: [['captainRust'], ['mirrorWidow'], ['drownedAdmiral']],
  boss: [['motherGloom']],
};

G.spawnEnemy = function (rng, id, depth, ascension) {
  const def = G.ENEMIES[id];
  const ascMult = 1 + 0.15 * (ascension || 0);
  const hp = Math.round((rng.int(def.hp[0], def.hp[1]) + Math.floor(depth * 0.7)) * ascMult);
  return {
    uid: Math.random().toString(36).slice(2, 9),
    id, name: def.name, art: def.art, hue: def.hue, scale: def.scale,
    elite: !!def.elite, boss: !!def.boss,
    hp, maxHp: hp, block: 0,
    burn: 0, vuln: 0, weak: 0, str: 0,
    intent: null, lastMove: -1, phase: 1, flash: 0,
  };
};

/* Choose the telegraphed next move. Boss follows a readable pattern:
   bite, brood, tides, stare, then the charged Snuff — repeat, faster
   and angrier in phase two. Others pick at random, never thrice alike. */
G.chooseIntent = function (rng, enemy, turn) {
  const def = G.ENEMIES[enemy.id];
  let idx;
  if (enemy.boss) {
    const pattern = enemy.phase === 1 ? [0, 2, 3, 1, 4] : [0, 4, 2, 1, 3, 4];
    idx = pattern[(turn - 1) % pattern.length];
    if (idx === 1 && enemy.broodCalled >= 2) idx = 2;
  } else {
    idx = rng.int(0, def.moves.length - 1);
    /* never the same move twice running — in particular, creatures
       cannot chain Strength buffs turn after turn */
    if (idx === enemy.lastMove) idx = (idx + 1 + rng.int(0, def.moves.length - 2)) % def.moves.length;
  }
  enemy.lastMove = idx;
  const move = def.moves[idx];
  enemy.intent = Object.assign({}, move);
  return enemy.intent;
};

/* Short readable intent summary: icon key + big number for the badge. */
G.intentBadge = function (enemy) {
  const m = enemy.intent;
  if (!m) return { icon: '?', text: '', title: '' };
  const strBonus = enemy.str || 0;
  const weakMult = enemy.weak > 0 ? 0.75 : 1;
  const hit = Math.max(0, Math.floor(((m.dmg || 0) + strBonus) * weakMult));
  switch (m.kind) {
    case 'attack': return { icon: 'sword', text: m.hits > 1 ? hit + '×' + m.hits : String(hit),
      title: m.label + ': attacks for ' + hit + (m.hits > 1 ? ', ' + m.hits + ' times' : '') };
    case 'attackWeak': return { icon: 'sword', text: String(hit),
      title: m.label + ': attacks for ' + hit + ' and applies ' + m.weak + ' Weak' };
    case 'attackVuln': return { icon: 'sword', text: String(hit),
      title: m.label + ': attacks for ' + hit + ' and applies ' + m.vuln + ' Vulnerable' };
    case 'defend': return { icon: 'shield', text: String(m.block), title: m.label + ': gains ' + m.block + ' Block' };
    case 'buff': return { icon: 'up', text: '+' + m.str, title: m.label + ': gains ' + m.str + ' Strength' };
    case 'debuff': return { icon: 'down', text: m.vuln ? 'Vuln ' + m.vuln : 'Weak ' + m.weak,
      title: m.label + ': applies a debuff to you' };
    case 'summon': return { icon: 'summon', text: 'Brood', title: m.label + ': summons Gloom Jellies' };
    case 'tideDrain': return { icon: 'wave', text: hit + ' · Tide-' + m.tide,
      title: m.label + ': attacks for ' + hit + ' and drains ' + m.tide + ' Tide from your gauge' };
    default: return { icon: '?', text: '', title: m.label || '' };
  }
};
