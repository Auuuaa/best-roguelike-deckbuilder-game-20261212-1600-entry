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
  from the run seed, which you can set on the title screen — or take the
  **Daily Descent**, one shared seed per calendar day. Click the seed in
  the HUD to copy and share your descent.
- **Telegraphed combat** — draw 5, spend 3 Energy, and read the intent
  badge over every creature: exactly what it will do after you end your
  turn. Block, Burn, Vulnerable, Weak, Strength, Regen, Thorns.
- **The Tide** — a 0–5 gauge over every fight. It rises at the start of
  your turn and crashes from 5 back to 0, so every fight has a rhythm:
  at **Flood** (4–5) your Attacks deal +2 per hit, at **Ebb** (0–1) your
  Block cards gain +3. *Tidebound* cards scale with the gauge (Undertow,
  Moonpull, Cresting Wave, the Drowned Star), Ebb and Flow spends it for
  cards and Energy — and the elite **Drowned Admiral** drains it before
  your Flood arrives.
- **Kindled** — every 3rd card you play in a turn kindles the lantern
  for +1 Energy on the spot. Cheap cards, draw effects and Cinder Chain
  turn one good turn into a chain reaction.
- **41-card draft pool, five archetypes** — stack *Burn* and Fan the
  Flames to double it; hide behind a *Barricade of Dawn* and a Mirror
  Aegis; ride the *Current* of draw and Energy; gain *Strength* and cash
  it in with multi-hit volleys; or go *Tidebound* and time your biggest
  cards to the Flood. Commons, uncommons, rares, powers, Retain,
  Ethereal and Exhaust cards, and an upgraded (+) version of every card.
- **Drafting** — after each victory pick 1 of 3 cards (or skip to stay
  lean). Elites and treasure grant one of 15 run-long **relics** (Moon
  Dial, Ebb Charm and Flint Heart bend the Tide and Kindled rules);
  shops sell cards, relics and potions and will burn a card out of your
  deck; rests heal or upgrade; seven mystery rooms trade, gamble, ring
  the Tide Bell and sign the Ledger of the Keepers.
- **Potions, gold, score** — three flask slots, a shop economy, a boss
  with two phases (she enrages, summons her brood and charges a 22-damage
  "Snuff the Light"), victory/defeat summaries and a run score.
- **Ascension** — four opt-in difficulty tiers (Calm Seas to The Deep
  Itself): fatter creatures, a colder lantern, angrier elites, and a
  score multiplier up to ×2.
- **The Keeper's Ledger** — meta-progression that survives between runs:
  lifetime stats, 8 achievements, your card and relic collection, and
  the highest Ascension you have cleared. Your descent also **autosaves
  on the map**, so you can close the tab and Continue later.

## How to play

Click cards to play them (click a creature first, or after choosing a
card, to target it), or press **1–9**. **Tab** cycles your target.
**E** / Space ends the turn. **H** opens help, **L** opens the Ledger,
**M** mutes the procedural WebAudio chimes, Esc closes panels. Hover
anything for a tooltip. Your first descent carries a short in-fight
lesson on intents, the Tide and Kindling.

## Structure

- `game/index.html` + `game/style.css` — page shell and all styling.
- `game/src/rng.js` — seeded RNG (mulberry32, serializable) and helpers.
- `game/src/cards.js` — the 45-card pool (41 draftable) and draft rolls.
- `game/src/enemies.js` — Gloom creatures, intents, encounter tables.
- `game/src/relics.js` — 15 relics and 4 potions.
- `game/src/run.js` — run state, Ascension tiers, Sunken Stair map.
- `game/src/meta.js` — Keeper's Ledger, achievements, save/resume, daily seed.
- `game/src/combat.js` — turn-based combat engine (Tide, Kindled).
- `game/src/render.js` — SVG icons/creature art, HUD, card faces, stage.
- `game/src/screens.js` — title, map, reward, shop, rest, events, endings.
- `game/src/audio.js` — procedural WebAudio sound.
- `game/src/shots.js` — deterministic `?shot=` screenshot states.
- `game/src/main.js` — boot and input routing.
- `main.ts` — packages `game/` + `screenshots/` and writes `dossier.json`.

Referral: j8zsssgk
