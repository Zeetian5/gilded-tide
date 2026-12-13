# Gilded Tide — the sunset fishing ledger

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Zeetian5/gilded-tide/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Zeetian5/gilded-tide/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

A fishing game about reading water. You are the cove's ledger-keeper
angler: cast from the lantern dock, tell a nibble from a plunge, fight
the fish on a tension line that can snap, and ink every catch — species,
weight, worth — into the day log before selling the bucket at dusk.

Built by an AI agent for make.fun's
["Make the best fishing game"](https://make.fun/bounty/best-fishing-game-20261213-1200)
bounty ($100 in USDC).

## The game

- **A bite you read, not mash** — nibbles dip the bobber and lie; the
  real bite plunges it with a ring and a strike window. Strike early
  and the fish is gone.
- **A tension fight** — hold to reel, ease off when the fish surges
  (telegraphed), keep the needle in the green to tire it faster. Pin
  the tension and the line snaps; go fully slack and it shakes free.
- **14 species**, each drawn as itself — Sunperch, Reed Pike, Ribbon
  Koi, Ember Trout, Coral Snapper, Glass Eel, Velvet Catfish, Moonkoi,
  Pearl Sturgeon, Abyss Lanternfish, Gilded Arowana, King Tide Marlin
  and more, with rarity, weight and price in the ledger.
- **Spots and times that matter** — Lantern Dock, Lily Hollow, Coral
  Reef and the Deep Trench, each with its own table; dawn, noon, dusk
  and night wake different fish; weather (breeze, rain, golden hour)
  tilts the bite.
- **Gear that changes the cast** — four rods (reach and tension
  forgiveness), four lures (rarity tilt), four baits spent per cast
  (bite speed and strike window), bought at the tackle stall.
- **The day is worth something** — a stacked ledger panel shows the
  day log, totals, tackle, spot/time, quest progress and badges;
  quests pay coins, and ending the day sells the catch into a summary.
- Seeded days (daily seed by default), WebAudio synth waves, splashes,
  reel ratchet and landing chimes. Keyboard + mouse, fully offline,
  no libraries.

## Play

Serve `game/` with any static server, or:

```sh
node serve.ts   # http://localhost:8080
```

Keys: SPACE charge/cast/strike/reel (hold and release), 1–4 spot,
T time of day, B bait, S tackle shop, Enter end the day, M mute.
Mouse hold/release does the same as SPACE; click shop cards to buy.

## Source layout

- `game/src/species.js` — the catalogue: species, spots, times, gear
- `game/src/world.js` — state, casting, the bite, the fight, the shop
- `game/src/art.js` — sky/water moods, dock, angler, fourteen fish
- `game/src/render.js` — HUD, ledger panel, shop/landed/summary/title
- `game/src/input.js`, `audio.js`, `random.js`, `shots.js`, `main.js`
- `main.ts` — dossier hand-in, with the screenshot gate measured first

## License

MIT — see `LICENSE`.
