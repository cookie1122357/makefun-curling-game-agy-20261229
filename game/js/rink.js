import { STONE_RADIUS } from './stones.js';

export const RINK = {
  width: 460,
  height: 820,
  iceLeft: 40,
  iceRight: 420,
  iceTop: 20,
  iceBottom: 800,
  centerX: 230,
  backLineY: 65,
  teeLineY: 145,
  buttonX: 230,
  buttonY: 145,
  farHogY: 265,
  centreLineY: 435,
  nearHogY: 605,
  hackY: 745,
  rings: [
    { radius: 80, color: '#2563eb' }, // 12-foot blue
    { radius: 54, color: '#f8fafc' }, // 8-foot white
    { radius: 28, color: '#dc2626' }, // 4-foot red
    { radius: 9, color: '#f8fafc' },  // button
  ],
};

export function drawRink(ctx) {
  // Boards / surround
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, RINK.width, RINK.height);

  // Ice sheet base
  const iceGrad = ctx.createLinearGradient(RINK.iceLeft, 0, RINK.iceRight, 0);
  iceGrad.addColorStop(0, '#dbeafe');
  iceGrad.addColorStop(0.5, '#eff6ff');
  iceGrad.addColorStop(1, '#dbeafe');
  ctx.fillStyle = iceGrad;
  ctx.fillRect(
    RINK.iceLeft,
    RINK.iceTop,
    RINK.iceRight - RINK.iceLeft,
    RINK.iceBottom - RINK.iceTop
  );

  // House rings
  for (const ring of RINK.rings) {
    ctx.beginPath();
    ctx.arc(RINK.buttonX, RINK.buttonY, ring.radius, 0, Math.PI * 2);
    ctx.fillStyle = ring.color;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.2)';
    ctx.stroke();
  }

  // Sheet lines
  drawHLine(ctx, RINK.backLineY, '#64748b', 1.5);
  drawHLine(ctx, RINK.teeLineY, '#64748b', 1.5);
  drawHLine(ctx, RINK.farHogY, '#dc2626', 3);
  drawHLine(ctx, RINK.centreLineY, '#94a3b8', 1.5);
  drawHLine(ctx, RINK.nearHogY, '#dc2626', 3);

  // Vertical centre line
  ctx.beginPath();
  ctx.moveTo(RINK.centerX, RINK.iceTop);
  ctx.lineTo(RINK.centerX, RINK.iceBottom);
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.45)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Hack marker at near end
  ctx.fillStyle = '#334155';
  ctx.fillRect(RINK.centerX - 18, RINK.hackY + 14, 12, 6);
  ctx.fillRect(RINK.centerX + 6, RINK.hackY + 14, 12, 6);

  // Ice border
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 2;
  ctx.strokeRect(
    RINK.iceLeft,
    RINK.iceTop,
    RINK.iceRight - RINK.iceLeft,
    RINK.iceBottom - RINK.iceTop
  );

  // Subtle line labels
  ctx.fillStyle = 'rgba(71, 85, 105, 0.7)';
  ctx.font = '600 10px system-ui, sans-serif';
  ctx.fillText('BACK', RINK.iceLeft + 6, RINK.backLineY - 4);
  ctx.fillText('TEE', RINK.iceLeft + 6, RINK.teeLineY - 4);
  ctx.fillText('HOG', RINK.iceLeft + 6, RINK.farHogY - 5);
  ctx.fillText('HOG', RINK.iceLeft + 6, RINK.nearHogY - 5);
}

function drawHLine(ctx, y, color, width) {
  ctx.beginPath();
  ctx.moveTo(RINK.iceLeft, y);
  ctx.lineTo(RINK.iceRight, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

export function drawAimGuide(ctx, aimAngle, power) {
  const startX = RINK.centerX;
  const startY = RINK.hackY;
  const len = 90 + power * 180;
  const endX = startX + Math.cos(aimAngle) * len;
  const endY = startY + Math.sin(aimAngle) * len;

  ctx.save();
  ctx.beginPath();
  ctx.setLineDash([6, 6]);
  ctx.moveTo(startX, startY);
  ctx.lineTo(endX, endY);
  ctx.strokeStyle = 'rgba(239, 68, 68, 0.75)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();
}

export function drawStone(ctx, stone) {
  if (!stone.active) return;
  ctx.save();
  ctx.translate(stone.x, stone.y);

  // Drop shadow
  ctx.beginPath();
  ctx.arc(2, 3, STONE_RADIUS, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
  ctx.fill();

  // Granite body
  ctx.beginPath();
  ctx.arc(0, 0, STONE_RADIUS, 0, Math.PI * 2);
  ctx.fillStyle = '#64748b';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#334155';
  ctx.stroke();

  // Coloured cap
  ctx.beginPath();
  ctx.arc(0, 0, STONE_RADIUS * 0.65, 0, Math.PI * 2);
  ctx.fillStyle = stone.team === 'red' ? '#ef4444' : '#eab308';
  ctx.fill();

  // Handle
  ctx.rotate(stone.angle);
  ctx.fillStyle = stone.team === 'red' ? '#991b1b' : '#854d0e';
  ctx.fillRect(-3, -6, 6, 12);

  ctx.restore();
}
