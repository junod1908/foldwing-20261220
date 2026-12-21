import { line, poly } from './drawing.js';

// Top of the drawing is the distant nose; the tail is closest to the viewer.
// That puts the wings across the silhouette and keeps the diving direction clear.
export function drawAircraft(context, x, y, span = 1, roll = 0, scale = 1, gear = false, damage = {}) {
  context.save();
  context.translate(x, y);
  const leftDamage = Math.max(0, Math.min(100, damage['left wing'] || 0));
  context.rotate(roll * 0.24 - leftDamage / 100 * 0.18);
  context.scale(scale, scale);

  const leftSpan = typeof span === 'number' ? span : span.left;
  const rightSpan = typeof span === 'number' ? span : span.right;
  const outlined = (points, fill, width = 3) => {
    poly(context, points, fill);
    context.strokeStyle = '#20383d';
    context.lineWidth = width;
    context.lineJoin = 'round';
    context.stroke();
  };

  // Tailplane and raised fin sit at the near end of the fuselage.
  outlined([[-12, 55], [-48, 65], [-57, 78], [-50, 84], [-12, 75], [0, 80], [12, 75], [50, 84], [57, 78], [48, 65], [12, 55]], '#899b92');
  poly(context, [[-49, 77], [-12, 68], [0, 73], [12, 68], [49, 77], [50, 82], [12, 73], [0, 78], [-12, 73], [-50, 82]], '#c8cbb8');

  // Broad inner wings sweep aft from the fuselage. The outer panels turn down
  // and back at a chunky, colored hinge so the fold is readable at small size.
  const wing = (side, amount) => {
    const s = side;
    const spread = Math.max(0, Math.min(1, amount));
    const tip = 176 + spread * 30;
    const aft = 37 + (1 - spread) * 18;
    outlined([[s * 10, -13], [s * 47, -21], [s * 108, -13], [s * 113, 3], [s * 105, 25], [s * 48, 31], [s * 12, 24]], '#d8d1bd');
    poly(context, [[s * 13, 17], [s * 49, 22], [s * 105, 16], [s * 113, 3], [s * 105, 25], [s * 48, 31]], '#687e79');
    line(context, s * 16, -9, s * 100, -11, '#fff0cf', 3);
    line(context, s * 24, 15, s * 96, 16, '#a5b2a5', 2);

    // A dark hinge gap, red knuckle and bright pin make the fold joint explicit.
    line(context, s * 105, -8, s * 105, 27, '#172f35', 8);
    line(context, s * 108, -5, s * 108, 23, '#e1a04f', 4);
    context.fillStyle = '#f3d28e';
    context.beginPath(); context.arc(s * 108, 9, 3, 0, Math.PI * 2); context.fill();

    context.save();
    if (s < 0 && leftDamage >= 40) {
      context.translate(s * 108, 9);
      context.rotate(-0.46);
      context.translate(-s * 108, -9);
    }
    const tipY = aft + 12;
    outlined([[s * 108, -8], [s * tip, tipY - 19], [s * (tip - 12), tipY + 1], [s * 108, 27]], '#b9c5b7');
    poly(context, [[s * 108, 12], [s * (tip - 12), tipY + 1], [s * tip, tipY - 19], [s * 108, 27]], '#617873');
    line(context, s * 114, -1, s * (tip - 8), tipY - 13, '#fff0cf', 3);
    outlined([[s * (tip - 21), tipY - 13], [s * tip, tipY - 19], [s * (tip - 12), tipY + 1], [s * (tip - 31), tipY + 5]], '#ad5141', 2);
    line(context, s * 119, 8, s * (tip - 18), tipY - 2, '#e7a557', 4);
    if (s < 0 && leftDamage >= 40) {
      poly(context, [[s * (tip - 8), tipY - 18], [s * (tip + 3), tipY - 10], [s * (tip - 8), tipY - 4], [s * (tip + 2), tipY + 3], [s * (tip - 18), tipY + 2]], '#4c3835');
      line(context, s * (tip - 20), tipY - 10, s * (tip - 4), tipY - 2, '#f0bb73', 3);
    }
    context.restore();
  };
  wing(-1, leftSpan);
  wing(1, rightSpan);

  // Long top surface, tapered to the far nose with a shaded starboard side.
  context.beginPath();
  context.moveTo(0, -99);
  context.bezierCurveTo(13, -84, 17, -48, 18, -16);
  context.lineTo(15, 42);
  context.lineTo(9, 68);
  context.lineTo(0, 82);
  context.lineTo(-9, 68);
  context.lineTo(-15, 42);
  context.lineTo(-18, -16);
  context.bezierCurveTo(-17, -48, -13, -84, 0, -99);
  context.closePath();
  const body = context.createLinearGradient(-18, 0, 18, 0);
  body.addColorStop(0, '#617a76');
  body.addColorStop(0.24, '#aab5a8');
  body.addColorStop(0.49, '#f0e3c5');
  body.addColorStop(0.72, '#c6c7b7');
  body.addColorStop(1, '#405b5c');
  context.fillStyle = body;
  context.strokeStyle = '#20383d';
  context.lineWidth = 4;
  context.fill();
  context.stroke();
  line(context, -4, -79, -5, 61, '#fff5dc', 2);
  line(context, 11, -45, 11, 60, '#40595a', 3);

  // Teardrop canopy with a visible frame, placed forward on the top surface.
  context.beginPath();
  context.moveTo(0, -80);
  context.bezierCurveTo(11, -72, 12, -53, 10, -39);
  context.bezierCurveTo(8, -28, 4, -23, 0, -20);
  context.bezierCurveTo(-4, -23, -8, -28, -10, -39);
  context.bezierCurveTo(-12, -53, -11, -72, 0, -80);
  context.closePath();
  context.fillStyle = '#287084';
  context.fill();
  context.strokeStyle = '#20383d';
  context.lineWidth = 4;
  context.stroke();
  line(context, 0, -74, 0, -25, '#e5dcc2', 3);
  line(context, -7, -43, 7, -43, '#8dd0d0', 2);
  line(context, -8, -65, -3, -72, '#c6eff0', 3);

  // Small far nose spinner gives the front end a clear aircraft cue.
  context.beginPath(); context.ellipse(0, -96, 5, 8, 0, 0, Math.PI * 2);
  context.fillStyle = '#a54c3c'; context.fill();
  context.strokeStyle = '#20383d'; context.lineWidth = 2; context.stroke();

  context.fillStyle = '#e9a755';
  context.beginPath(); context.arc(-5, 72, 2.5, 0, Math.PI * 2); context.arc(5, 72, 2.5, 0, Math.PI * 2); context.fill();
  if (gear) {
    line(context, -12, 54, -28, 79, '#263b3b', 4);
    line(context, 12, 54, 28, 79, '#263b3b', 4);
  }
  context.restore();
}
