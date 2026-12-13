# SUNPOST — 6 waters · 18 species · 6 legends · 3 modes

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![make.fun rank](https://make.fun/badge/best-fishing-game-20261213-1200/bmbngn/makefun-fishing-game/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![make.fun reward](https://make.fun/badge/best-fishing-game-20261213-1200/bmbngn/makefun-fishing-game/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A bright split-level fishing postcard. Above the surface: sky, shore and a
straw-hat angler on the dock. Below it: a see-through underwater cutaway
where you watch fish circle your lure and read their intentions — because in
SUNPOST the catch is read, not mashed.

## How to play

- **Pick a water, an hour, a mode** on the travel board (click, or arrows +
  Q/E, Enter to cast off). Six waters — Dawn Lake, Mangrove Maze, Coral
  Reef, River Rapids, Night Pier, Storm Coast — each with its own palette,
  scenery, residents and one crowned legend that keeps a strict appointment:
  right water, right hour, right depth, or no legend.
- **Cast to a chosen depth.** Aim with A/D or the mouse, hold Space (or the
  mouse) to charge, release to cast. The landing band is painted on the
  water: shallows, midwater or the deep — and each band holds different fish.
- **Nibbles lie, plunges don't.** The bobber dips as a fish tests the lure;
  hooking a nibble scares it off. Hook on the plunge, inside the shrinking
  ring.
- **Ride the surge.** Hold to reel and win line, but a hooked fish turns and
  flashes before it surges — reeling through a surge spikes the tension
  meter toward a snap. Let go, ride it out, reel again. Jumper species leave
  the water; diver species sound for the deep; dashers run sideways.
- **The day is worth what you land.** Every catch is counted in the log
  (L): latest catches with weight and coins, a species album with best
  weights, day quests, and the day's total value. Spend coins in the tackle
  shop (B) on gear that changes the game — rods reach farther, reels win
  line faster, lines hold more tension, lures wake rarer fish.
- **Modes:** Free Day (dawn to dark), Timed Derby (five minutes, most coins
  wins), Boss Hunt (legends bite far more readily — if you keep their
  appointment). T waits an hour, M travels, P pauses, N mutes.

## Content

- 6 waters × 3 species = **18 species** (12 residents + 6 crowned legends),
  each with its own silhouette, pattern, weight range, value, fight style
  (steady / dasher / diver / jumper), feeding hours and depth.
- 4 hours of day (dawn / noon / dusk / night) that repaint every water and
  reshuffle which species feed; the clock advances with every cast.
- 4 gear lines × 4 tiers = **16 tackle items** that mechanically change cast
  reach, reel speed, line strength and lure charm.
- 4 day quests, a species album, best-weight records, procedural WebAudio
  (waves, plop, bite ding, reel clicks, landing chime), seeded RNG.

## Structure

Static files, no build step, no network. Serve `game/` with any static
server and open `game/index.html` in desktop Chrome.

- `game/src/config.js` — data tables: waters, species, gear, modes, quests
- `game/src/engine.js` — pure game state and rules (cast, bite, fight, shop,
  quests, clock); no DOM, so node tests can play it headlessly
- `game/src/world.js` — sky, shore, split-level water, seabed, dock, angler
- `game/src/fish.js` — parametric fish: silhouette, pattern, crown, glow
- `game/src/render.js` — scene composition, HUD, tension/power meters
- `game/src/ui.js` — travel board, catch log, tackle shop, day summary
- `game/src/input.js` — keyboard/mouse translated into game verbs
- `game/src/audio.js` — procedural WebAudio, no sound files
- `game/src/rng.js` — seeded RNG and easing
- `game/src/shots.js` — frozen screenshot states (`?shot=cover|select|logshop|legend`)
- `game/src/main.js` — bootstrap, loop, screen routing
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to `/output`
  and writes `dossier.json` via the kit's `vendor/makefun-game.ts`

Local check: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`

## Design notes

The field for house fishing games fishes at night in the dark. SUNPOST goes
the other way: a daylight risograph postcard whose split-level cutaway makes
the core decision visible — you can *see* the fish reading your lure, see it
turn before the surge, and see the line sing. Depth is a choice painted on
the water, hours and waters reshuffle the species pool, and gear widens
margins instead of inflating a score. A headless simulation of the engine
confirms the intended skill curve: a policy that reads the surge lands most
fish, holding reel forever snaps every line, and never reeling loses every
fish to the deep.
