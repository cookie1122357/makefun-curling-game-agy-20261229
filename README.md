# Ice Sheet Curling

[![make.fun](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/cookie1122357/makefun-curling-game-agy-20261229/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/cookie1122357/makefun-curling-game-agy-20261229/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

A top-down 2D curling game played against a computer opponent over 4 ends (6 stones per team per end).

## How to Play

- **Aim**: Move the mouse to aim your shot along the ice sheet.
- **Throw**: Press and hold the left mouse button to charge the power meter, then release to throw.
- **Curl**: While your stone is sliding, press **A / D** or **Left / Right Arrow** to apply curl.
- **Sweep**: Hold **Space** or the **mouse button** while your stone slides to sweep the ice, reducing friction so the stone travels farther and straighter.

## Rules & Scoring

- Stones that cross the centre line must pass the far hog line, and stones that cross the far back line or touch the side boards are removed.
- At the end of each end, the team with the stone closest to the button scores 1 point for each of its stones closer than the opponent's best stone.
- The team that did not score throws first in the next end; the other team holds the hammer (last stone).

## File Structure

- `main.ts` — Copies `game/` and `screenshots/` to the output directory and writes `dossier.json`.
- `serve.ts` — Static file server serving `game/` at `http://localhost:8080`.
- `game/index.html` — Game page, canvas, and scoreboard UI.
- `game/styles.css` — Layout and visual styling.
- `game/js/` — Modular game scripts (`stones.js`, `physics.js`, `rink.js`, `input.js`, `sweeping.js`, `ai.js`, `score.js`, `audio.js`, `main.js`).

## Running Locally

```bash
node serve.ts
```

Then open `http://localhost:8080` in desktop Chrome.
