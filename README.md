# Cinder Ledger

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/sidodadi-dev/roguelike-deckbuilder-01/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/sidodadi-dev/roguelike-deckbuilder-01/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

Bounty: https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600

**Cinder Ledger** is an original roguelike deckbuilder set in a burning
archive-city where every debt, spell and memory is written in a ledger that
refuses to burn. Pick one of two ledger-keepers, draft a deck card by card,
and climb three acts of branching rooms to settle the final account.

## Depth, in real numbers

- **2 heroes** with different starter decks and starting relics: the
  Cinder Warden (strength, burn, heavy hits) and the Tide Oracle
  (poison, card draw, retained hands).
- **78 unique cards** — attacks, skills and powers in common, uncommon and
  rare rarities, costing 0–3 energy: multi-hit strikes, block, draw,
  energy gain, poison and burn, weak and vulnerable, strength and
  dexterity, exhaust, retain, area damage, healing and gold. Every card
  can be upgraded (+) at rest sites and events.
- **27 enemy types plus 3 act bosses**, each with its own procedural
  portrait and intent pattern: attacks, multi-hits, defending, buffing,
  debuffing, charging a huge blow, and summoning help. Elite encounters
  guard relics.
- **3 acts**, each a branching node map of combat, elite, event, shop,
  rest, treasure and boss rooms. A run ends in victory or death, with an
  end screen scoring floors climbed, elites and bosses felled, gold and
  cards drafted.
- **20 relics**, **14 choice events**, **8 potion types** in limited
  slots, a shop (buy cards, relics and potions, pay to remove a card),
  rest sites (heal or upgrade), and post-combat rewards: pick 1 of 3
  cards or skip, plus gold.
- **Full combat**: 3 energy a turn, a 5-card hand, draw / discard /
  exhaust piles you can peek into, block, status effects with icons and
  counters, telegraphed enemy intents, floating damage numbers, screen
  shake and hit flashes, procedural WebAudio sound effects with a mute
  toggle, and keyboard play (number keys pick a card, E or Space ends
  the turn) alongside mouse click-card-then-target.
- Seeded runs (the seed is shown and can be re-entered), best score kept
  in local storage, layered per-act scenery and original procedural
  SVG art for every hero, enemy and boss. No network requests, no
  external assets: open `game/index.html` and play.

## Layout

- `main.ts` — hands the game in: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` via `buildDossier`.
- `game/index.html` — the page shell.
- `game/data.js` — every card, enemy, boss, relic, event and potion.
- `game/art.js` — procedural SVG portraits and scenery.
- `game/audio.js` — procedural WebAudio sound effects.
- `game/engine.js` — run state, map generation, combat rules, rewards.
- `game/ui.js` — screens, rendering, input, keyboard shortcuts.
- `game/style.css` — the whole visual identity.
- `screenshots/` — four real renders: hero select, combat, map, rewards.
