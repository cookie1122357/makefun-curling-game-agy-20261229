import { RINK } from './rink.js';

export function chooseAiShot(stones) {
  const redStones = stones.filter((s) => s.active && s.team === 'red');
  let bestRed = null;
  let bestRedDist = Infinity;

  for (const s of redStones) {
    const d = Math.hypot(s.x - RINK.buttonX, s.y - RINK.buttonY);
    if (d < bestRedDist) {
      bestRedDist = d;
      bestRed = s;
    }
  }

  // If red has a stone close to the button, attempt a take-out
  if (bestRed && bestRedDist < 55) {
    const dx = bestRed.x - RINK.centerX;
    const dy = bestRed.y - RINK.hackY;
    const angle = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.035;
    const speed = 415 + Math.random() * 40;
    const curl = (Math.random() - 0.5) * 0.3;
    return { angle, speed, curl };
  }

  // Otherwise draw toward the button with slight human-like error
  const targetX = RINK.buttonX + (Math.random() - 0.5) * 26;
  const targetY = RINK.buttonY + (Math.random() - 0.5) * 24;
  const dx = targetX - RINK.centerX;
  const dy = targetY - RINK.hackY;
  const angle = Math.atan2(dy, dx);
  const dist = Math.hypot(dx, dy);
  // v^2 = 2 * a * d with base friction ~78
  const speed = Math.sqrt(2 * 78 * dist) * (0.97 + Math.random() * 0.06);
  const curl = (Math.random() - 0.5) * 0.4;
  return { angle, speed, curl };
}
