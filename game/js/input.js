import { RINK } from './rink.js';

export function createInput(canvas, callbacks) {
  const state = {
    aimAngle: -Math.PI / 2,
    charging: false,
    power: 0,
    chargeDir: 1,
    sweepHeld: false,
    curlDir: 0, // -1 left, 0 none, 1 right
  };

  function updateAim(e) {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const dx = mx - RINK.centerX;
    const dy = my - RINK.hackY;
    let angle = Math.atan2(dy, dx);
    // Clamp aim to forward cone
    const minAngle = -Math.PI * 0.82;
    const maxAngle = -Math.PI * 0.18;
    if (angle > 0) angle = dx < 0 ? minAngle : maxAngle;
    state.aimAngle = Math.max(minAngle, Math.min(maxAngle, angle));
  }

  canvas.addEventListener('mousemove', updateAim);

  canvas.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    if (callbacks.canAim()) {
      state.charging = true;
      state.power = 0.08;
      state.chargeDir = 1;
    } else if (callbacks.canSweep()) {
      state.sweepHeld = true;
    }
  });

  window.addEventListener('mouseup', (e) => {
    if (e.button !== 0) return;
    if (state.charging) {
      state.charging = false;
      callbacks.onThrow(state.aimAngle, state.power);
      state.power = 0;
    }
    state.sweepHeld = false;
  });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
      e.preventDefault();
      state.sweepHeld = true;
    } else if (e.code === 'KeyA' || e.code === 'ArrowLeft') {
      state.curlDir = -1;
    } else if (e.code === 'KeyD' || e.code === 'ArrowRight') {
      state.curlDir = 1;
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space') {
      state.sweepHeld = false;
    } else if (
      (e.code === 'KeyA' || e.code === 'ArrowLeft') && state.curlDir === -1
    ) {
      state.curlDir = 0;
    } else if (
      (e.code === 'KeyD' || e.code === 'ArrowRight') && state.curlDir === 1
    ) {
      state.curlDir = 0;
    }
  });

  return state;
}

export function stepInputCharge(input, dt) {
  if (!input.charging) return;
  input.power += input.chargeDir * dt * 0.95;
  if (input.power >= 1) {
    input.power = 1;
    input.chargeDir = -1;
  } else if (input.power <= 0.08) {
    input.power = 0.08;
    input.chargeDir = 1;
  }
}
