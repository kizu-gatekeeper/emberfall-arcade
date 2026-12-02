# Emberfall — a lantern-keeper arcade game

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/kizu-gatekeeper/emberfall-arcade/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/kizu-gatekeeper/emberfall-arcade/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

An original HTML5 arcade game built for make.fun's **best-arcade-game-20261201-2000** competition ("Make the best arcade game"). Bounty page: https://make.fun/c/best-arcade-game-20261201-2000

## The game

You are the keeper of the last lantern on a cold ridge. Embers fall from the
night sky — catch them in your lantern light before they gutter out on the
ground. Cinders fall too, and one touch burns a lantern away. You have three.

- **Catch golden embers** for points. Catching one low, close to the ground,
  is a **brave catch** and pays 50% extra — the risk is the game.
- **Blue wisps** are rare and worth more. **Hearts** restore a lost lantern.
- **Combos** build a score multiplier up to x5; dropping an ember or taking
  a burn resets it.
- Every wave needs more catches and falls faster, with more cinders mixed in.
- **Space** dashes. **P** pauses. **M** mutes. Arrows (or A/D) and the mouse
  both steer the keeper.

Score sits at the top of the screen, lanterns (lives) in the top-right
corner, the wave number top-left, and the game-over screen shows the final
score. Restarts are instant — press R and you are playing again.

## Play it

No build step, no network. Serve `game/` with any static server and open
`index.html` in a desktop browser:

```sh
python3 -m http.server 8080 --directory game
```

Then open http://localhost:8080 — the game plays fully offline.

## Layout

- `game/index.html` — the page; the canvas fills the window.
- `game/src/config.js` — all tuning: speeds, scoring, wave curve, colours.
- `game/src/random.js` — the seeded RNG behind falls and screenshots.
- `game/src/audio.js` — WebAudio synth: every sound is an oscillator.
- `game/src/input.js` — keyboard and mouse, unified into one intent.
- `game/src/world.js` — the keeper, the falling things, waves and scoring.
- `game/src/render.js` — every pixel: sky, keeper, items, HUD, overlays.
- `game/src/shots.js` — the fixed seeded scenes behind the screenshots.
- `game/src/main.js` — the loop and the title / playing / paused / over states.
- `main.ts` — the entry program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with `buildDossier`.
- `screenshots/` — real renders of this game's own code in a browser.

## Screenshots

`?shot=start|play|wave|over&seed=N` freezes the game at a chosen moment so a
screenshot can be taken of a real render:

| file | scene |
| --- | --- |
| `1-play.jpg` | mid-game, wave 2, combo x2 (cover) |
| `2-start.jpg` | title screen |
| `3-wave.jpg` | wave 5, one lantern lost, combo burning |
| `4-over.jpg` | game over with the final score |

## License

MIT — see `LICENSE`.
