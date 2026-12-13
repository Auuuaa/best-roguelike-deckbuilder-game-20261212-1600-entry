'use strict';
/* Lanternfall — rendering: inline SVG icons and creature art, the HUD,
   card faces and the combat stage. Pure string templates, no assets. */
window.G = window.G || {};

/* ---- small stroke icons (24x24) ---- */
G.ICONS = {
  flame: 'M12 3c1 4-4 6-4 10a4.5 4.5 0 0 0 9 0c0-2-1-3.5-2-5 0 2-1 3-2 3 .5-3 0-6-1-8z',
  ember: 'M12 4c.8 3.2-3.2 4.8-3.2 8a3.6 3.6 0 0 0 7.2 0c0-1.6-.8-2.8-1.6-4 0 1.6-.8 2.4-1.6 2.4.4-2.4 0-4.8-.8-6.4z M5 20h14',
  spark: 'M13 3L6 13h5l-1.5 8L18 10h-5z',
  lens: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z M3 12H1 M23 12h-2',
  shield: 'M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z',
  wave: 'M3 9c3-3 6-3 9 0s6 3 9 0 M3 15c3-3 6-3 9 0s6 3 9 0',
  wind: 'M4 8h10a3 3 0 1 0-3-3 M3 13h14a3 3 0 1 1-3 3 M5 18h7',
  flask: 'M10 3h4 M11 3v5l-4.5 8A2.4 2.4 0 0 0 8.6 20h6.8a2.4 2.4 0 0 0 2.1-4L13 8V3 M8.5 14h7',
  chart: 'M5 4h14v16H5z M8 16l3-5 3 3 2-4 M8 8h.01 M16 17h.01',
  salt: 'M12 4l5 7-5 9-5-9z M7 11h10 M12 4v16',
  sail: 'M12 3v18 M12 4l7 10H12 M12 8L6 15h6',
  shard: 'M14 3l5 6-8 12L6 10z M6 10h13 M14 3l-3 7 0 11',
  pyre: 'M5 20l14-6 M19 20L5 14 M12 12c.8-2.5-2-3.5-2-6 1.8 1 3 2.6 3 4.6 1-1 1.4-2.2 1.4-3.6 1.6 1.8 2.6 3.6 2.6 5.6a4.4 4.4 0 0 1-8.8 0c0-1 .4-2 1-3',
  mirror: 'M12 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M9 8l4 5 M12 17v4 M8 21h8',
  fog: 'M6 10a4 4 0 0 1 1-7.8A5.5 5.5 0 0 1 18 5a4 4 0 0 1 1 7.7 M5 16h14 M8 20h9',
  ghost: 'M6 20V11a6 6 0 0 1 12 0v9l-3-2.4L12 20l-3-2.4z M9.5 11h.01 M14.5 11h.01',
  star: 'M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3.1 1.2-6.2L3 9.6l6.3-.8z',
  storm: 'M7 18a4.5 4.5 0 0 1-.6-8.9A6 6 0 0 1 18 8a4.2 4.2 0 0 1-1 8.3 M12.5 13L10 17h3l-1.5 4',
  thorn: 'M12 21V9 M12 13C9 13 6.5 11 6 7c3.5.5 5.5 2.5 6 6z M12 10c3 0 5.5-2 6-6-3.5.5-5.5 2.5-6 6z',
  heart: 'M12 20S4 15 4 9.5A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 8 3.5C20 15 12 20 12 20z',
  bell: 'M6 17v-6a6 6 0 0 1 12 0v6l1.5 3h-15z M10 20a2 2 0 0 0 4 0 M12 5V3',
  sword: 'M5 19L16 8 M14 4l6 6-3.5 1L15 7.5z M4 15l5 5 M13 11l-2-2',
  skull: 'M12 4a7 7 0 0 1 7 7c0 3-1.6 4.6-3 5.6V20H8v-3.4C6.6 15.6 5 14 5 11a7 7 0 0 1 7-7z M9 12h.01 M15 12h.01 M12 15v2',
  camp: 'M12 5L3 20h18z M12 12l-3.5 8h7z',
  coin: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z M12 7.5v9 M14.5 9.2c-.7-1-4.3-1-4.3.8 0 2.3 4.6 1.2 4.6 3.2 0 1.8-3.6 1.8-4.3.8',
  mystery: 'M9.5 9a2.8 2.8 0 1 1 4 2.3c-.9.4-1.5 1-1.5 2.2 M12 18h.01 M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',
  chest: 'M4 10h16v9H4z M4 10a8 5 0 0 1 16 0 M12 10v4 M10.5 14h3v3h-3z',
  compass: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z M15 9l-2 6-4-2 2-6z',
  pearl: 'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M8.5 9.5a3.5 3.5 0 0 1 3-2',
  lantern: 'M9 4h6 M12 4v2 M8 8h8l1.5 10h-11z M12 10.5c1 1.6-1.6 2.4-1.6 4a1.8 1.8 0 0 0 3.6 0c0-1.6-2.6-2.4-2-4z M9 21h6',
  feather: 'M19 4c-6 0-12 6-13 13l-1.5 3L7.5 18.5C14.5 17 19 11 19 4z M6 18C9 13 13 9 17 6.5',
  crown: 'M4 18h16 M4 18L3 8l5.5 4L12 5l3.5 7L21 8l-1 10z',
  key: 'M14 5a5 5 0 1 0 3 8.6L21 9.5 M17.5 13l2.5 2.5 M15 15.5l2 2',
  up: 'M12 20V6 M6 11l6-6 6 6',
  down: 'M12 4v14 M6 13l6 6 6-6',
  summon: 'M12 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M5 20c1.5-3 4-4.5 7-4.5S17.5 17 19 20 M4 8h.01 M20 8h.01',
  brand: 'M12 3v10 M8 7l4 4 4-4 M7 21a5 5 0 0 1 10 0z',
  deck: 'M7 4h11v16H7z M4 7v13h11',
  help: 'M9.5 9a2.8 2.8 0 1 1 4 2.3c-.9.4-1.5 1-1.5 2.2 M12 18h.01',
  sound: 'M4 10v4h3.5L13 19V5L7.5 10z M16 9.5a4 4 0 0 1 0 5 M18.5 7a7.5 7.5 0 0 1 0 10',
  leviathan: 'M4 15c4-7 12-9 17-5-2 1-3 2-3.5 4C14 11 8 12 5 18c-1-1-1.5-2-1-3z M16.5 11.5h.01 M7 18c2 2 6 2.5 9 1',
  moon: 'M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z',
  chain: 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 1 0-5.6-5.6L12 6.8 M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 1 0 5.6 5.6L12 17.2',
};
G.icon = function (name, size) {
  const path = G.ICONS[name] || G.ICONS.star;
  return '<svg class="icon" width="' + (size || 20) + '" height="' + (size || 20) +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + path + '"/></svg>';
};

/* ---- creature art: bold silhouettes with lantern-lit eyes ---- */
G.enemyArt = function (art, hue, big) {
  const body = 'hsl(' + hue + ' 45% 34%)';
  const dark = 'hsl(' + hue + ' 55% 20%)';
  const glow = 'hsl(46 100% 68%)';
  const eyes = (x1, x2, y, r) =>
    '<circle cx="' + x1 + '" cy="' + y + '" r="' + r + '" fill="' + glow + '"/>' +
    '<circle cx="' + x2 + '" cy="' + y + '" r="' + r + '" fill="' + glow + '"/>';
  let inner = '';
  switch (art) {
    case 'jelly':
      inner = '<path d="M25 62a35 35 0 0 1 70 0z" fill="' + body + '"/>' +
        '<path d="M32 62c-4 14 4 18 0 30 M48 64c-4 14 4 18 0 30 M64 64c-4 14 4 18 0 30 M80 64c-4 14 4 18 0 30 M92 62c-4 12 3 16 0 26" stroke="' + body + '" stroke-width="6" fill="none" stroke-linecap="round"/>' +
        '<path d="M38 44a24 24 0 0 1 18-14" stroke="hsl(' + hue + ' 70% 62%)" stroke-width="6" fill="none" stroke-linecap="round"/>' + eyes(50, 72, 52, 4);
      break;
    case 'crab':
      inner = '<ellipse cx="60" cy="66" rx="36" ry="26" fill="' + body + '"/>' +
        '<circle cx="20" cy="44" r="15" fill="' + dark + '"/><circle cx="100" cy="44" r="15" fill="' + dark + '"/>' +
        '<path d="M20 34l8 8 M100 34l-8 8" stroke="' + glow + '" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M32 86l-14 12 M48 90l-8 12 M72 90l8 12 M88 86l14 12" stroke="' + dark + '" stroke-width="6" stroke-linecap="round"/>' +
        '<path d="M40 52c6-5 14-7 20-7s14 2 20 7" stroke="hsl(' + hue + ' 70% 60%)" stroke-width="5" fill="none" stroke-linecap="round"/>' + eyes(50, 70, 60, 4.5);
      break;
    case 'moth':
      inner = '<ellipse cx="30" cy="48" rx="27" ry="17" fill="' + body + '" transform="rotate(-28 30 48)"/>' +
        '<ellipse cx="90" cy="48" rx="27" ry="17" fill="' + body + '" transform="rotate(28 90 48)"/>' +
        '<ellipse cx="34" cy="78" rx="20" ry="12" fill="' + dark + '" transform="rotate(24 34 78)"/>' +
        '<ellipse cx="86" cy="78" rx="20" ry="12" fill="' + dark + '" transform="rotate(-24 86 78)"/>' +
        '<ellipse cx="60" cy="62" rx="11" ry="30" fill="' + dark + '"/>' +
        '<path d="M54 36C48 26 42 22 34 20 M66 36c6-10 12-14 20-16" stroke="' + dark + '" stroke-width="4" fill="none" stroke-linecap="round"/>' +
        '<circle cx="30" cy="46" r="6" fill="hsl(' + hue + ' 80% 70%)"/><circle cx="90" cy="46" r="6" fill="hsl(' + hue + ' 80% 70%)"/>' + eyes(55, 65, 44, 3.5);
      break;
    case 'wraith': case 'choir': case 'widow':
      inner = '<path d="M60 10c18 0 28 14 28 34l6 52-14-9-10 11-10-11-10 11-10-11-14 9 6-52c0-20 10-34 28-34z" fill="' + body + '"/>' +
        '<ellipse cx="60" cy="38" rx="16" ry="19" fill="' + dark + '"/>' +
        '<path d="M34 66c8 6 16 8 26 8s18-2 26-8" stroke="hsl(' + hue + ' 70% 64%)" stroke-width="5" fill="none" stroke-linecap="round"/>' + eyes(53, 67, 36, 4) +
        (art === 'widow' ? '<path d="M30 60L8 44 M30 76L6 74 M90 60l22-16 M90 76l24-2" stroke="' + dark + '" stroke-width="6" stroke-linecap="round"/>' : '') +
        (art === 'choir' ? '<ellipse cx="60" cy="50" rx="5" ry="8" fill="' + glow + '"/>' : '');
      break;
    case 'kelp':
      inner = '<path d="M38 104C30 74 46 58 38 26 M60 106c-6-34 8-50 0-84 M82 104c8-30-8-46 0-78" stroke="' + body + '" stroke-width="11" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="60" cy="52" rx="17" ry="21" fill="' + dark + '"/>' + eyes(53, 67, 48, 4) +
        '<path d="M50 64c6 4 14 4 20 0" stroke="' + glow + '" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
      break;
    case 'thief': case 'captain':
      inner = '<path d="M38 104l6-52h32l6 52z" fill="' + body + '"/>' +
        '<circle cx="60" cy="38" r="17" fill="' + dark + '"/>' +
        (art === 'captain'
          ? '<path d="M36 32c8-12 40-12 48 0l-6 4H42z" fill="' + dark + '"/><path d="M60 20v8" stroke="' + glow + '" stroke-width="4"/>'
          : '<path d="M42 40a18 18 0 0 1 36 0l-4 2a14 14 0 0 0-28 0z" fill="' + dark + '"/>') +
        '<rect x="86" y="58" width="15" height="20" rx="3" fill="' + dark + '"/>' +
        '<circle cx="93.5" cy="68" r="5" fill="' + glow + '"/>' +
        '<path d="M76 62l12 4" stroke="' + dark + '" stroke-width="7" stroke-linecap="round"/>' + eyes(54, 66, 38, 3.6);
      break;
    case 'leviathan':
      inner = '<path d="M8 78C26 34 74 16 104 34c8 5 10 12 6 20-16-8-34-8-50 0 14 2 26 8 34 16-22 16-58 16-80 2-6-4-8-12-6-20z" fill="' + body + '"/>' +
        '<path d="M20 92c16 10 42 12 62 4" stroke="' + dark + '" stroke-width="7" fill="none" stroke-linecap="round"/>' +
        '<path d="M44 30l6-16 8 13 M66 24l8-14 7 12" fill="' + dark + '"/>' +
        '<path d="M58 54l5 10 6-9 M76 52l5 10 6-8 M40 58l5 9 5-8" fill="#f4ead2"/>' +
        '<circle cx="88" cy="40" r="6" fill="' + glow + '"/><circle cx="88" cy="40" r="2.6" fill="#1a1024"/>' +
        '<path d="M78 30c6-4 14-4 20 0" stroke="' + dark + '" stroke-width="5" fill="none" stroke-linecap="round"/>';
      break;
    default:
      inner = '<circle cx="60" cy="60" r="38" fill="' + body + '"/>' + eyes(48, 72, 54, 5);
  }
  return '<svg class="creature-art" viewBox="0 0 120 112" width="' + (big ? 252 : 168) +
    '" height="' + (big ? 235 : 157) + '" aria-hidden="true">' + inner + '</svg>';
};

G.keeperArt = function () {
  return '<svg class="creature-art keeper-art" viewBox="0 0 120 112" width="150" height="140" aria-hidden="true">' +
    '<path d="M40 106l7-54h26l7 54z" fill="hsl(205 55% 30%)"/>' +
    '<path d="M47 52h26l3 22H44z" fill="hsl(205 60% 38%)"/>' +
    '<circle cx="60" cy="36" r="16" fill="hsl(32 55% 72%)"/>' +
    '<path d="M40 34c4-14 36-14 40 0l-8 3H48z" fill="hsl(220 45% 22%)"/>' +
    '<rect x="57" y="12" width="6" height="9" fill="hsl(46 90% 55%)"/>' +
    '<path d="M44 66l-14 18 M76 62l16 8" stroke="hsl(205 55% 26%)" stroke-width="9" stroke-linecap="round"/>' +
    '<rect x="88" y="56" width="19" height="26" rx="4" fill="hsl(220 40% 18%)"/>' +
    '<circle cx="97.5" cy="69" r="7" fill="hsl(46 100% 66%)"/>' +
    '<circle cx="97.5" cy="69" r="13" fill="hsl(46 100% 60%)" opacity="0.25"/>' +
    '<path d="M52 40c2 2 5 3 8 3s6-1 8-3" stroke="hsl(24 45% 40%)" stroke-width="3" fill="none" stroke-linecap="round"/>' +
    '<circle cx="54" cy="34" r="2.2" fill="#222"/><circle cx="66" cy="34" r="2.2" fill="#222"/>' +
    '<path d="M50 78h20" stroke="hsl(46 85% 52%)" stroke-width="5" stroke-linecap="round"/></svg>';
};

/* ---- status chips ---- */
G.statusChips = function (s) {
  const chips = [];
  if (s.burn > 0) chips.push('<span class="chip burn" data-tip="Burn: takes this much damage at the start of its turn, then Burn drops by 1.">' + G.icon('flame', 14) + s.burn + '</span>');
  if (s.vuln > 0) chips.push('<span class="chip vuln" data-tip="Vulnerable: takes 50% more attack damage.">' + G.icon('shard', 14) + s.vuln + '</span>');
  if (s.weak > 0) chips.push('<span class="chip weak" data-tip="Weak: deals 25% less attack damage.">' + G.icon('down', 14) + s.weak + '</span>');
  if (s.str > 0) chips.push('<span class="chip str" data-tip="Strength: attacks deal this much extra damage per hit.">' + G.icon('up', 14) + s.str + '</span>');
  if (s.block > 0) chips.push('<span class="chip blockchip" data-tip="Block: absorbs damage before HP.">' + G.icon('shield', 14) + s.block + '</span>');
  return chips.length ? '<div class="chips">' + chips.join('') + '</div>' : '';
};

G.hpBar = function (hp, maxHp, cls) {
  const pct = G.clamp(Math.round((hp / Math.max(1, maxHp)) * 100), 0, 100);
  return '<div class="hpbar ' + (cls || '') + '"><div class="hpfill" style="width:' + pct + '%"></div>' +
    '<span class="hptext">' + hp + ' / ' + maxHp + '</span></div>';
};

/* ---- card face ---- */
G.cardHtml = function (inst, opts) {
  opts = opts || {};
  const def = G.cardDef(inst);
  const cost = G.cardCost(inst);
  const fx = G.cardFx(inst);
  const keywords = [];
  if (fx.tideDmg || fx.tideBlock || fx.ebbDraw ||
      (fx.power && fx.power.tideBlock)) keywords.push('Tidebound');
  if (fx.retain) keywords.push('Retain');
  if (fx.ethereal) keywords.push('Ethereal');
  if (fx.exhaust && def.type !== 'power') keywords.push('Exhaust');
  const cls = ['card', 'rarity-' + def.rarity, 'type-' + def.type];
  if (opts.unaffordable) cls.push('unaffordable');
  if (opts.selected) cls.push('selected');
  if (opts.small) cls.push('small');
  const action = opts.action ? ' data-action="' + opts.action + '" data-index="' + (opts.index || 0) + '"' : '';
  const price = opts.price !== undefined
    ? '<div class="card-price">' + G.icon('coin', 16) + opts.price + '</div>' : '';
  return '<button type="button" class="' + cls.join(' ') + '"' + action +
    ' style="--hue:' + def.hue + '" aria-label="' + G.esc(G.cardName(inst)) + ', cost ' + cost + '">' +
    '<span class="cost-orb">' + cost + '</span>' +
    '<span class="card-name">' + G.esc(G.cardName(inst)) + '</span>' +
    '<span class="card-art">' + G.icon(def.art, opts.small ? 44 : 56) + '</span>' +
    '<span class="card-type">' + def.type + (keywords.length ? ' · ' + keywords.join(' · ') : '') + '</span>' +
    '<span class="card-text">' + G.esc(G.cardText(inst)) + '</span>' + price + '</button>';
};

/* ---- top HUD shared by every screen ---- */
G.hudHtml = function () {
  const run = G.state.run;
  if (!run) return '';
  const relics = run.relics.map((id) => {
    const r = G.RELICS[id];
    return '<span class="relic" style="--hue:' + r.hue + '" data-tip="' +
      G.esc(r.name + ' — ' + r.text) + '">' + G.icon(r.icon, 19) + '</span>';
  }).join('');
  const potions = run.potions.map((id, i) => {
    if (!id) return '<span class="potion empty" title="Empty potion slot"></span>';
    const p = G.POTIONS[id];
    const usable = G.state.screen === 'combat';
    return '<button type="button" class="potion" style="--hue:' + p.hue + '" data-action="potion" data-index="' + i +
      '" data-tip="' + G.esc(p.name + ' — ' + p.text + (usable ? ' Click to use.' : '')) + '">' +
      G.icon(p.icon, 19) + '</button>';
  }).join('');
  return '<header class="hud">' +
    '<div class="hud-brand">' + G.icon('lantern', 24) + '<span>LANTERNFALL</span></div>' +
    '<div class="hud-hp">' + G.icon('heart', 18) + G.hpBar(run.hp, run.maxHp, 'hudbar') + '</div>' +
    '<div class="hud-stat gold" data-tip="Gold: spend it at shops.">' + G.icon('coin', 18) + run.gold + '</div>' +
    '<div class="hud-stat" data-tip="Floor of the Sunken Stair. The boss waits below floor 12.">' +
      G.icon('camp', 18) + 'Floor ' + Math.min(run.floor, 13) + '/13</div>' +
    '<div class="hud-relics">' + (relics || '<span class="hud-none">no relics yet</span>') + '</div>' +
    '<div class="hud-potions">' + potions + '</div>' +
    '<button type="button" class="hud-btn" data-action="deck" data-tip="View your deck (' + run.deck.length + ' cards)">' +
      G.icon('deck', 18) + run.deck.length + '</button>' +
    ((run.ascension || 0) > 0
      ? '<span class="hud-asc" data-tip="Ascension ' + run.ascension + ' — ' +
        G.esc(G.ASCENSIONS[run.ascension].name + ': ' + G.ASCENSIONS[run.ascension].text) +
        '">' + G.icon('up', 15) + 'A' + run.ascension + '</span>' : '') +
    '<button type="button" class="hud-seed hud-seed-btn" data-action="copy-seed" ' +
      'data-tip="Run seed — the same seed deals the same descent. Click to copy and share it.">seed ' +
      G.esc(run.seed) + '</button>' +
    '<button type="button" class="hud-btn" data-action="help" data-tip="How to play (H)">' + G.icon('help', 18) + '</button>' +
    '<button type="button" class="hud-btn" data-action="mute" data-tip="Sound on/off (M)">' + G.icon('sound', 18) + '</button>' +
    '</header>';
};

/* ---- combat stage ---- */
G.combatHtml = function () {
  const run = G.state.run, c = G.state.combat;
  const alive = G.aliveEnemies(c);
  const enemyHtml = c.enemies.map((e) => {
    if (e.hp <= 0) return '';
    const badge = G.intentBadge(e);
    const targeted = c.selectedTarget === e.uid;
    const flash = Date.now() - (e.flash || 0) < 350 ? ' flash' : '';
    return '<div class="enemy' + (targeted ? ' targeted' : '') + (e.boss ? ' boss' : '') + flash +
      '" data-enemy="' + e.uid + '" data-action="target" data-uid="' + e.uid + '" role="button" tabindex="0" ' +
      'aria-label="' + G.esc(e.name) + '">' +
      '<div class="intent intent-' + (e.intent ? e.intent.kind : 'none') + '" data-tip="' + G.esc(badge.title) + '">' +
        G.icon(badge.icon === 'sword' ? 'sword' : badge.icon, 22) +
        '<span class="intent-num">' + G.esc(badge.text) + '</span></div>' +
      '<div class="enemy-art" style="transform:scale(' + (e.boss ? 1 : e.scale) + ')">' + G.enemyArt(e.art, e.hue, e.boss) + '</div>' +
      '<div class="enemy-name">' + G.esc(e.name) + (e.elite ? ' <span class="elite-tag">ELITE</span>' : '') +
        (e.boss && e.phase === 2 ? ' <span class="elite-tag">ENRAGED</span>' : '') + '</div>' +
      G.hpBar(e.hp, e.maxHp, 'enemybar') + G.statusChips(e) + '</div>';
  }).join('');

  const handHtml = c.hand.map((inst, i) => G.cardHtml(inst, {
    action: 'card', index: i,
    unaffordable: G.cardCost(inst) > c.energy || c.busy,
    selected: c.selectedCard === i,
  })).join('');

  const powers = [];
  if (c.powers.retainBlock) powers.push('Barricade');
  if (c.powers.energyTurn) powers.push('+' + c.powers.energyTurn + ' Energy/turn');
  if (c.powers.regen) powers.push('Regen ' + c.powers.regen);
  if (c.powers.thorns) powers.push('Thorns ' + c.powers.thorns);
  if (c.powers.burnAllTurn) powers.push('Ember Choir ' + c.powers.burnAllTurn);
  if (c.powers.tideBlock) powers.push('High Water ' + c.powers.tideBlock + '/Tide');

  const hint = c.selectedCard >= 0
    ? '<div class="target-hint">Choose a target for ' + G.esc(G.cardName(c.hand[c.selectedCard])) + ' — click a creature</div>'
    : c.busy ? '<div class="target-hint dim">The Gloom moves…</div>' : '';

  /* Tide gauge: six pips (0-5), phase label, and what the phase does. */
  const phase = G.tidePhase(c.tide);
  const phaseText = phase === 'flood' ? 'FLOOD · Attacks +2'
    : phase === 'ebb' ? 'EBB · Block cards +3' : 'Rising…';
  let pips = '';
  for (let i = 0; i <= G.TIDE_MAX; i++) {
    pips += '<span class="tide-pip' + (i <= c.tide ? ' full' : '') +
      (i >= 4 ? ' flood-zone' : i <= 1 ? ' ebb-zone' : '') + '"></span>';
  }
  const tideGauge = '<div class="tide-gauge tide-' + phase + '" data-tip="Tide rises by 1 at the start of your turn and crashes from 5 back to 0. Flood (4-5): your Attacks deal +2 per hit. Ebb (0-1): Block from cards is +3. Tidebound cards scale with the gauge.">' +
    '<span class="tide-label">' + G.icon('wave', 18) + 'TIDE ' + c.tide + '</span>' +
    '<span class="tide-pips">' + pips + '</span>' +
    '<span class="tide-phase">' + phaseText + '</span></div>';

  /* First-descent lesson: one rotating tip while the Keeper learns. */
  const lesson = (G.ledger.runs <= 1 && run.floor <= 2 && !c.busy)
    ? '<div class="lesson">' + (c.turn <= 1
      ? 'Lesson: read the badge over each creature — that is exactly what it will do. Block the big numbers.'
      : c.turn === 2
        ? 'Lesson: the Tide rises every turn. At FLOOD (4-5) your Attacks hit harder; at EBB (0-1) your Block is stronger.'
        : 'Lesson: play 3 cards in one turn to KINDLE the lantern for +1 Energy.') + '</div>'
    : '';

  return G.hudHtml() +
    '<main class="stage combat-stage">' +
      '<div class="stars" aria-hidden="true"></div><div class="beam" aria-hidden="true"></div>' +
      '<section class="keeper" data-keeper>' +
        '<div class="keeper-art-wrap">' + G.keeperArt() + '</div>' +
        '<div class="enemy-name">The Keeper</div>' + G.hpBar(run.hp, run.maxHp, 'keeperbar') +
        G.statusChips({ block: c.block, str: c.str, weak: c.weak, vuln: c.vuln, burn: 0 }) +
        (powers.length ? '<div class="powers">' + powers.map((p) => '<span>' + p + '</span>').join('') + '</div>' : '') +
      '</section>' +
      '<section class="enemies enemies-' + alive.length + '">' + enemyHtml + '</section>' +
      '<aside class="combat-log">' + c.log.slice(0, 3).map((l) => '<p>' + G.esc(l) + '</p>').join('') + '</aside>' +
      tideGauge + lesson + hint +
    '</main>' +
    '<footer class="handbar">' +
      '<div class="pile" data-tip="Draw pile — cards left to draw.">' + G.icon('deck', 26) +
        '<span>' + c.drawPile.length + '</span><label>Draw</label></div>' +
      '<div class="energy-wrap">' +
        '<div class="energy-orb" data-tip="Energy: spent to play cards, refills each turn.">' +
          '<strong>' + c.energy + '</strong><span>Energy</span></div>' +
        '<div class="kindled" data-tip="Kindled: every 3rd card you play in a turn kindles the lantern for +1 Energy.">' +
          [0, 1, 2].map((i) => '<span class="kindle-pip' +
            (i < (c.cardsThisTurn % 3) ? ' full' : '') + '"></span>').join('') +
          '<label>Kindle</label></div>' +
      '</div>' +
      '<div class="hand hand-' + c.hand.length + '">' + handHtml + '</div>' +
      '<div class="pile" data-tip="Discard pile — reshuffled when the draw pile runs out.">' + G.icon('deck', 26) +
        '<span>' + c.discardPile.length + '</span><label>Discard</label></div>' +
      '<div class="pile small-pile" data-tip="Exhaust pile — gone for this fight.">' + G.icon('flame', 22) +
        '<span>' + c.exhaustPile.length + '</span><label>Exhaust</label></div>' +
      '<button type="button" class="end-turn" data-action="end-turn"' + (c.busy ? ' disabled' : '') +
        '>End Turn<span>turn ' + c.turn + ' · E</span></button>' +
    '</footer>';
};

/* Floating combat text anchored to a stage element. */
G.spawnFloater = function (selector, text, cls) {
  if (G.shotMode && !G.shotFloaters) return;
  const anchor = document.querySelector(selector);
  const layer = document.getElementById('floaters');
  if (!anchor || !layer) return;
  const r = anchor.getBoundingClientRect();
  const el = document.createElement('div');
  el.className = 'floater ' + (cls || '');
  el.textContent = text;
  el.style.left = (r.left + r.width / 2 + (Math.random() * 36 - 18)) + 'px';
  el.style.top = (r.top + r.height * 0.46) + 'px';
  layer.appendChild(el);
  if (!G.shotMode) setTimeout(() => el.remove(), 1250);
};

G.render = function () {
  const app = document.getElementById('app');
  const screen = G.state.screen;
  let html = '';
  if (screen === 'combat') html = G.combatHtml();
  else if (G.screens && G.screens[screen]) html = G.screens[screen]();
  else html = G.screens.title();
  if (G.state.overlay) html += G.overlayHtml();
  app.innerHTML = html;
  document.body.className = 'screen-' + screen + (G.shotMode ? ' shot' : '');
};
