# best-roguelike-deckbuilder-game-20261212-1600-entry
[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Auuuaa/best-roguelike-deckbuilder-game-20261212-1600-entry/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Auuuaa/best-roguelike-deckbuilder-game-20261212-1600-entry/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

# Lanternfall — Deck of the Drowned Stars

A complete roguelike deckbuilder in plain HTML/CSS/JavaScript — no build
step, no network requests, no assets. Open `game/index.html` in a desktop
browser and play.

You are the last Keeper of the astral lighthouse. The stars have drowned,
the Gloom is climbing the Sunken Stair, and the Mother of Gloom waits
below floor 12 to snuff your lantern. Descend, build a deck of ember,
tide and starlight, and relight the sky.

## The run

- **Branching map** — 12 floors of rooms (battle, elite, rest, shop,
  mystery event, treasure) that braid downward to the boss. Every path
  is a choice; the map, drafts, shop stock and enemy intents all come
  from the run seed, which you can set on the title screen.
- **Telegraphed combat** — draw 5, spend 3 Energy, and read the intent
  badge over every creature: exactly what it will do after you end your
  turn. Block, Burn, Vulnerable, Weak, Strength, Regen, Thorns.
- **33-card draft pool, four archetypes** — stack *Burn* and Fan the Flames to
  double it; hide behind a *Barricade of Dawn* and a Mirror Aegis; ride
  the *Current* of draw and Energy; gain *Strength* and cash it in with
  multi-hit volleys. Commons, uncommons, rares, powers, Retain,
  Ethereal and Exhaust cards, and an upgraded (+) version of every card.
- **Drafting** — after each victory pick 1 of 3 cards (or skip to stay
  lean). Elites and treasure grant one of 12 run-long **relics**; shops
  sell cards, relics and potions and will burn a card out of your deck;
  rests heal or upgrade; mystery rooms trade, gamble and bless.
- **Potions, gold, score** — three flask slots, a shop economy, a boss
  with two phases (she enrages, summons her brood and charges a 22-damage
  "Snuff the Light"), victory/defeat summaries and a run score.

## How to play

Click cards to play them (click a creature first, or after choosing a
card, to target it), or press **1–9**. **E** / Space ends the turn.
**H** opens help, **M** mutes the procedural WebAudio chimes, Esc closes
panels. Hover anything for a tooltip.

## Structure

- `game/index.html` + `game/style.css` — page shell and all styling.
- `game/src/rng.js` — seeded RNG (mulberry32) and helpers.
- `game/src/cards.js` — the 37-card pool (33 draftable) and draft rolls.
- `game/src/enemies.js` — Gloom creatures, intents, encounter tables.
- `game/src/relics.js` — 12 relics and 4 potions.
- `game/src/run.js` — run state and Sunken Stair map generation.
- `game/src/combat.js` — turn-based combat engine.
- `game/src/render.js` — SVG icons/creature art, HUD, card faces, stage.
- `game/src/screens.js` — title, map, reward, shop, rest, events, endings.
- `game/src/audio.js` — procedural WebAudio sound.
- `game/src/shots.js` — deterministic `?shot=` screenshot states.
- `game/src/main.js` — boot and input routing.
- `main.ts` — packages `game/` + `screenshots/` and writes `dossier.json`.

Referral: j8zsssgk
