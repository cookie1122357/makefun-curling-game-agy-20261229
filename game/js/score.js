import { RINK } from './rink.js';
import { STONE_RADIUS } from './stones.js';

export function computeEndScore(stones) {
  const houseRadius = RINK.rings[0].radius + STONE_RADIUS;
  const redDists = [];
  const yellowDists = [];

  for (const s of stones) {
    if (!s.active) continue;
    const d = Math.hypot(s.x - RINK.buttonX, s.y - RINK.buttonY);
    if (d <= houseRadius) {
      if (s.team === 'red') redDists.push(d);
      else yellowDists.push(d);
    }
  }

  redDists.sort((a, b) => a - b);
  yellowDists.sort((a, b) => a - b);

  const bestRed = redDists[0] ?? Infinity;
  const bestYellow = yellowDists[0] ?? Infinity;

  if (bestRed === Infinity && bestYellow === Infinity) {
    return { winner: null, points: 0 };
  }
  if (bestRed < bestYellow) {
    const points = redDists.filter((d) => d < bestYellow).length;
    return { winner: 'red', points };
  }
  const points = yellowDists.filter((d) => d < bestRed).length;
  return { winner: 'yellow', points };
}

export function updateScoreboardDOM(match) {
  document.getElementById('sb-end').textContent = String(match.end);
  document.getElementById('score-red').textContent = String(match.scores.red);
  document.getElementById('score-yellow').textContent = String(match.scores.yellow);
  document.getElementById('stones-red').textContent = String(match.stonesLeft.red);
  document.getElementById('stones-yellow').textContent = String(match.stonesLeft.yellow);

  const turnEl = document.getElementById('sb-turn');
  if (match.currentTurn === 'red') {
    turnEl.textContent = 'Your Turn';
    turnEl.className = 'turn-badge red';
  } else {
    turnEl.textContent = 'CPU Turn';
    turnEl.className = 'turn-badge yellow';
  }

  document.getElementById('hammer-red').classList.toggle('hidden', match.hammer !== 'red');
  document.getElementById('hammer-yellow').classList.toggle('hidden', match.hammer !== 'yellow');
}
