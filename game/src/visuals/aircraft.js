import { C } from '../data/palette.js';
import { line, poly } from './drawing.js';

export function drawAircraft(context, x, y, span = 1, roll = 0, scale = 1, gear = false) {
  context.save();
  context.translate(x, y);
  context.rotate(roll * 0.24);
  context.scale(scale, scale);

  const leftSpan = typeof span === 'number' ? span : span.left;
  const rightSpan = typeof span === 'number' ? span : span.right;
  const leftWing = 28 + leftSpan * 92;
  const rightWing = 28 + rightSpan * 92;

  poly(context, [
    [-102, 3], [-leftWing, -8], [-leftWing, 7], [-28, 14], [0, 18],
    [28, 14], [rightWing, 7], [rightWing, -8], [102, 3], [28, 24], [-28, 24],
  ], C.cream);
  poly(context, [[-leftWing, -8], [-leftWing + 14, -7], [-leftWing + 20, 7], [-leftWing, 7]], C.red);
  poly(context, [[rightWing, -8], [rightWing - 14, -7], [rightWing - 20, 7], [rightWing, 7]], C.red);
  poly(context, [[-88, -5], [-98, -31], [-72, -25], [-40, -5]], C.cream);
  poly(context, [[88, -5], [98, -31], [72, -25], [40, -5]], C.cream);
  poly(context, [[-32, 17], [-22, 5], [-12, -21], [0, -34], [12, -21], [22, 5], [32, 17], [16, 26], [-16, 26]], '#f5eddb');
  poly(context, [[-10, -20], [0, -36], [10, -20], [8, 1], [-8, 1]], '#527f7b');

  context.fillStyle = '#344949';
  context.beginPath();
  context.arc(0, 11, 5, 0, Math.PI * 2);
  context.fill();
  line(context, -14, 22, -25, 37, '#16272b', 3);
  line(context, 14, 22, 25, 37, '#16272b', 3);
  if (gear) {
    line(context, -22, 34, -30, 40, '#263b3b', 4);
    line(context, 22, 34, 30, 40, '#263b3b', 4);
  }
  context.restore();
}
