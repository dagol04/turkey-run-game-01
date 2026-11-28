# turkey-run-game-01

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/dagol04/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/dagol04/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Turkey Run — The Great Thanksgiving Escape.** You are a turkey on the morning of Thanksgiving, and the farmer is coming for you with a pitchfork and a carving knife. Run 1,400 metres from the farmyard, through the barn, across the kitchen, and out the forest gate — before he catches you.

- **Jump** fences, hay bales, crates, ovens and pots (↑ / W / Space)
- **Dash** in a burst to pull away — or smash straight through an obstacle in your way (→ / D / click), with a short cooldown
- **Hide** in a haystack when the farmer is close (hold ↓) — he stops, searches, and loses you
- **Grab corn** to score and gain ground; golden corn is worth more
- **Dodge falling carving knives** and the oven's flames in the kitchen
- Three stages that get faster and meaner: Farmyard → The Barn → The Kitchen
- Three lives, a farmer-gap meter that is the real health bar, synthesized WebAudio sound (gobbles included), and a best score that sticks around

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 and play with keyboard and mouse. No build step, no network — every file the game loads lives under `game/`.

## How it is built

- `game/src/main.js` — boot, the fixed-step loop, the five screens
- `game/src/world.js` — the scrolling farm: spawning, collisions, stages, score
- `game/src/turkey.js` — the turkey: run, jump, dash, hide
- `game/src/farmer.js` — the farmer: chase, lunge, search
- `game/src/render.js` — every pixel: the turkey, the farmer, the farm, the kitchen, the HUD
- `game/src/config.js` — all tuning in one place
- `game/src/random.js` — seeded RNG, so a fixed seed replays exactly
- `game/src/audio.js` — synthesized sound, no audio files
- `game/src/input.js` — keyboard and mouse, reduced to five actions
- `game/src/shots.js` — the `?shot=` scenes behind the screenshots

`main.ts` hands the entry in: it copies `game/` and `screenshots/` to the output and writes `dossier.json` with the kit's vendored library.

---

<sub>Entered on [make.fun](https://make.fun/?ref=wb8h7f8k&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
