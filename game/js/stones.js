export const STONE_RADIUS = 13;
export const STONES_PER_TEAM = 6;
export const TOTAL_ENDS = 4;

export function createStone(team, x, y, vx, vy, curl = 0) {
  return {
    id: `${team}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    team, // 'red' | 'yellow'
    x,
    y,
    vx,
    vy,
    curl, // angular spin / curl factor (-1 to 1)
    angle: 0,
    active: true,
    crossedCentre: false,
  };
}

export function isMoving(stone) {
  return Math.hypot(stone.vx, stone.vy) > 2.5;
}

export function anyStoneMoving(stones) {
  return stones.some((s) => s.active && isMoving(s));
}
