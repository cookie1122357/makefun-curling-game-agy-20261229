import { RINK, drawRink, drawAimGuide, drawStone } from './rink.js';
import { STONES_PER_TEAM, TOTAL_ENDS, createStone, anyStoneMoving } from './stones.js';
import { stepPhysics } from './physics.js';
import { createSweeper, updateSweeper, drawSweeper } from './sweeping.js';
import { createInput, stepInputCharge } from './input.js';
import { chooseAiShot } from './ai.js';
import { computeEndScore, updateScoreboardDOM } from './score.js';
import { playStoneClick, playSlideWhoosh, playSweepSound } from './audio.js';

const canvas = document.getElementById('rink-canvas');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status-text');
const powerFillEl = document.getElementById('power-fill');
const curlLabelEl = document.getElementById('curl-label');
const overlayEl = document.getElementById('overlay');
const overlayTitleEl = document.getElementById('overlay-title');
const overlayBodyEl = document.getElementById('overlay-body');
const overlayBtnEl = document.getElementById('overlay-btn');

const MIN_THROW_SPEED = 180;
const MAX_THROW_SPEED = 470;

const match = {
  end: 1,
  scores: { red: 0, yellow: 0 },
  hammer: 'yellow',
  currentTurn: 'red',
  stonesLeft: { red: STONES_PER_TEAM, yellow: STONES_PER_TEAM },
  phase: 'aiming', // 'aiming' | 'sliding' | 'ai_thinking' | 'end_over' | 'match_over'
  stones: [],
  activeStone: null,
  aiTimer: 0,
  sweepSoundTimer: 0,
};

const sweeper = createSweeper();

const input = createInput(canvas, {
  canAim: () => match.phase === 'aiming' && match.currentTurn === 'red',
  canSweep: () => match.phase === 'sliding' && match.activeStone?.team === 'red',
  onThrow: (angle, power) => {
    const speed = MIN_THROW_SPEED + power * (MAX_THROW_SPEED - MIN_THROW_SPEED);
    launchStone('red', angle, speed, 0);
  },
});

function launchStone(team, angle, speed, curl) {
  const vx = Math.cos(angle) * speed;
  const vy = Math.sin(angle) * speed;
  const stone = createStone(team, RINK.centerX, RINK.hackY, vx, vy, curl);
  match.stones.push(stone);
  match.activeStone = stone;
  match.stonesLeft[team] -= 1;
  match.phase = 'sliding';
  if (team === 'red') {
    statusEl.textContent = 'Sliding! Use A/D or Arrows to curl, Space or Mouse to sweep.';
  }
  playSlideWhoosh();
  updateScoreboardDOM(match);
}

function advanceTurn() {
  if (match.stonesLeft.red === 0 && match.stonesLeft.yellow === 0) {
    finishEnd();
    return;
  }

  const next = match.currentTurn === 'red' ? 'yellow' : 'red';
  if (match.stonesLeft[next] > 0) {
    match.currentTurn = next;
  }

  if (match.currentTurn === 'red') {
    match.phase = 'aiming';
    statusEl.textContent = 'Move mouse to aim. Hold click to charge, release to throw.';
  } else {
    match.phase = 'ai_thinking';
    match.aiTimer = 0.7;
    statusEl.textContent = 'CPU is lining up its shot...';
  }
  updateScoreboardDOM(match);
}

function finishEnd() {
  const result = computeEndScore(match.stones);
  if (result.winner) {
    match.scores[result.winner] += result.points;
    // Team that did not score throws first; scoring team loses hammer
    match.hammer = result.winner === 'red' ? 'yellow' : 'red';
  }

  updateScoreboardDOM(match);

  if (match.end >= TOTAL_ENDS) {
    match.phase = 'match_over';
    const r = match.scores.red;
    const y = match.scores.yellow;
    overlayTitleEl.textContent = r > y ? 'You Win!' : y > r ? 'CPU Wins!' : 'Draw Match!';
    overlayBodyEl.textContent = `Final Score — You: ${r}, CPU: ${y}`;
    overlayBtnEl.textContent = 'Play Again';
  } else {
    match.phase = 'end_over';
    overlayTitleEl.textContent = `End ${match.end} Complete`;
    overlayBodyEl.textContent = result.winner
      ? `${result.winner === 'red' ? 'You' : 'CPU'} scored ${result.points} point${result.points > 1 ? 's' : ''}!`
      : 'Blank end — no points scored.';
    overlayBtnEl.textContent = 'Next End';
  }
  overlayEl.classList.remove('hidden');
}

overlayBtnEl.addEventListener('click', () => {
  overlayEl.classList.add('hidden');
  if (match.phase === 'match_over') {
    match.end = 1;
    match.scores = { red: 0, yellow: 0 };
    match.hammer = 'yellow';
  } else {
    match.end += 1;
  }
  startNewEnd();
});

function startNewEnd() {
  match.stones = [];
  match.activeStone = null;
  match.stonesLeft = { red: STONES_PER_TEAM, yellow: STONES_PER_TEAM };
  sweeper.trails = [];
  // Team without hammer throws first
  match.currentTurn = match.hammer === 'red' ? 'yellow' : 'red';
  if (match.currentTurn === 'red') {
    match.phase = 'aiming';
    statusEl.textContent = 'Move mouse to aim. Hold click to charge, release to throw.';
  } else {
    match.phase = 'ai_thinking';
    match.aiTimer = 0.7;
    statusEl.textContent = 'CPU throws first this end...';
  }
  updateScoreboardDOM(match);
}

let lastTime = performance.now();

function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  stepInputCharge(input, dt);
  powerFillEl.style.width = `${Math.round((input.charging ? input.power : 0) * 100)}%`;

  if (match.phase === 'ai_thinking') {
    match.aiTimer -= dt;
    if (match.aiTimer <= 0) {
      const shot = chooseAiShot(match.stones);
      launchStone('yellow', shot.angle, shot.speed, shot.curl);
    }
  }

  const canPlayerControl = match.phase === 'sliding' && match.activeStone?.team === 'red';
  if (canPlayerControl && input.curlDir !== 0) {
    match.activeStone.curl = Math.max(-1, Math.min(1, match.activeStone.curl + input.curlDir * dt * 1.8));
  }
  curlLabelEl.textContent = match.activeStone ? match.activeStone.curl.toFixed(1) : '0.0';

  const isSweeping = canPlayerControl && input.sweepHeld;
  if (isSweeping) {
    match.sweepSoundTimer -= dt;
    if (match.sweepSoundTimer <= 0) {
      playSweepSound();
      match.sweepSoundTimer = 0.14;
    }
  }

  if (match.phase === 'sliding') {
    stepPhysics(match.stones, dt, match.activeStone, isSweeping, (vel) => playStoneClick(vel));
    updateSweeper(sweeper, dt, match.activeStone, isSweeping);
    if (!anyStoneMoving(match.stones)) {
      match.activeStone = null;
      advanceTurn();
    }
  } else {
    updateSweeper(sweeper, dt, null, false);
  }

  // Render
  drawRink(ctx);
  drawSweeper(ctx, sweeper, match.activeStone, isSweeping);
  if (match.phase === 'aiming' && match.currentTurn === 'red') {
    drawAimGuide(ctx, input.aimAngle, input.charging ? input.power : 0.2);
  }
  for (const stone of match.stones) {
    drawStone(ctx, stone);
  }

  requestAnimationFrame(loop);
}

updateScoreboardDOM(match);
requestAnimationFrame(loop);
