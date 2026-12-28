import { STONE_RADIUS } from './stones.js';

export function createSweeper() {
  return {
    trails: [],
    phase: 0,
  };
}

export function updateSweeper(sweeper, dt, activeStone, isSweeping) {
  if (isSweeping && activeStone && activeStone.active) {
    sweeper.phase += dt * 18;
    const offset = Math.sin(sweeper.phase) * 10;
    const bx = activeStone.x + offset;
    const by = activeStone.y - STONE_RADIUS - 10;
    sweeper.trails.push({ x: bx, y: by, alpha: 0.55 });
  }

  for (let i = sweeper.trails.length - 1; i >= 0; i--) {
    sweeper.trails[i].alpha -= dt * 0.45;
    if (sweeper.trails[i].alpha <= 0) {
      sweeper.trails.splice(i, 1);
    }
  }
}

export function drawSweeper(ctx, sweeper, activeStone, isSweeping) {
  // Fading brush trail on the ice
  for (const t of sweeper.trails) {
    ctx.beginPath();
    ctx.arc(t.x, t.y, 7, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(148, 163, 184, ${t.alpha * 0.5})`;
    ctx.fill();
  }

  // Broom head in front of the active stone
  if (isSweeping && activeStone && activeStone.active) {
    const offset = Math.sin(sweeper.phase) * 10;
    const bx = activeStone.x + offset;
    const by = activeStone.y - STONE_RADIUS - 10;

    ctx.save();
    ctx.translate(bx, by);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-12, -3, 24, 6);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -3);
    ctx.lineTo(14, -22);
    ctx.stroke();
    ctx.restore();
  }
}
