import { RINK } from './rink.js';
import { STONE_RADIUS, isMoving } from './stones.js';

const BASE_FRICTION = 78; // px/s^2 deceleration
const SWEEP_FRICTION_FACTOR = 0.52;
const CURL_ACCEL = 32; // lateral acceleration per unit curl

export function stepPhysics(stones, dt, activeStone, isSweeping, onCollide) {
  for (const s of stones) {
    if (!s.active) continue;

    const speed = Math.hypot(s.vx, s.vy);
    if (speed <= 2.5) {
      s.vx = 0;
      s.vy = 0;
      continue;
    }

    const sweepingThis = isSweeping && s === activeStone;
    const friction = BASE_FRICTION * (sweepingThis ? SWEEP_FRICTION_FACTOR : 1);

    // Deceleration opposite to velocity
    const decel = Math.min(speed, friction * dt);
    const nx = s.vx / speed;
    const ny = s.vy / speed;
    s.vx -= nx * decel;
    s.vy -= ny * decel;

    // Curl bends path laterally; sweeping makes it straighter
    const curlScale = sweepingThis ? 0.45 : 1.0;
    const perpX = -ny;
    const perpY = nx;
    const curlForce = s.curl * CURL_ACCEL * curlScale * dt;
    s.vx += perpX * curlForce;
    s.vy += perpY * curlForce;

    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.angle += s.curl * 2.5 * dt;

    if (s.y <= RINK.centreLineY) {
      s.crossedCentre = true;
    }

    // Side out-of-bounds
    if (s.x - STONE_RADIUS < RINK.iceLeft || s.x + STONE_RADIUS > RINK.iceRight) {
      s.active = false;
      s.vx = 0;
      s.vy = 0;
    }

    // Far back line out-of-bounds
    if (s.y + STONE_RADIUS < RINK.backLineY) {
      s.active = false;
      s.vx = 0;
      s.vy = 0;
    }
  }

  // Elastic stone-on-stone collisions
  for (let i = 0; i < stones.length; i++) {
    const a = stones[i];
    if (!a.active) continue;
    for (let j = i + 1; j < stones.length; j++) {
      const b = stones[j];
      if (!b.active) continue;

      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      const minDist = STONE_RADIUS * 2;

      if (dist > 0 && dist < minDist) {
        const nx = dx / dist;
        const ny = dy / dist;
        const overlap = (minDist - dist) * 0.5;
        a.x -= nx * overlap;
        a.y -= ny * overlap;
        b.x += nx * overlap;
        b.y += ny * overlap;

        const dvx = a.vx - b.vx;
        const dvy = a.vy - b.vy;
        const relVel = dvx * nx + dvy * ny;
        if (relVel > 0) {
          const impulse = relVel * 0.96;
          a.vx -= impulse * nx;
          a.vy -= impulse * ny;
          b.vx += impulse * nx;
          b.vy += impulse * ny;
          if (onCollide) onCollide(relVel);
        }
      }
    }
  }

  // Remove stones that stopped short of the far hog line after crossing centre
  for (const s of stones) {
    if (s.active && !isMoving(s)) {
      s.vx = 0;
      s.vy = 0;
      if (s.crossedCentre && s.y > RINK.farHogY) {
        s.active = false;
      }
    }
  }
}
