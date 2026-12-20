import { C } from '../data/palette.js';
import { RUNS } from '../data/campaign.js';
import { WING_RIGS } from '../data/wingRigs.js';
import { SCALE_LINE } from '../data/constants.js';
import { panel, text, rect } from '../visuals/drawing.js';
import { drawAircraft } from '../visuals/aircraft.js';
import { drawMesa, drawGate } from '../visuals/canyon.js';
import { gauge, artificialHorizon } from '../visuals/instruments.js';
import { wingParams } from '../physics/spanPhysics.js';

export function titleScreen(context, career) {
  panel(context, 42, 34, 1196, 650, '#10252ce8', '#d7ad74');
  text(context, 'FOLDWING', 84, 160, 102, C.cream);
  text(context, 'FOLD HER WINGS TO DIVE THE CANYON, SPREAD THEM TO CLIMB', 90, 207, 23, C.mint);
  text(context, SCALE_LINE, 90, 259, 25, C.gold);
  text(context, 'A courier plane built around a moving wing.', 90, 355, 27, C.white);
  drawAircraft(context, 887, 387, 1, 0, 2.3);
  text(context, 'Shift / Space / hold mouse · fold to thread stone gates', 90, 415, 21, C.cream);
  text(context, 'Release to spread and climb. W/S throttle · arrows/A D steer · Q/E rudder', 90, 452, 18, C.muted);
  text(context, 'G gear · C cockpit · P pause · M mute · Enter fly', 90, 485, 18, C.muted);
  text(context, `RUN ${String(career.run + 1).padStart(2, '0')} / 20 · ${RUNS[career.run].name}`, 90, 566, 24, C.gold);
  text(context, '[ ENTER ] START SORTIE', 90, 635, 26, C.white);
}

export function coverScreen(context, world) {
  const sky = context.createLinearGradient(0, 0, 0, 720);
  sky.addColorStop(0, '#4b9eaa');
  sky.addColorStop(0.55, '#e4bd82');
  sky.addColorStop(1, '#94503b');
  rect(context, 0, 0, 1280, 720, sky);
  // Far mesa line and canyon walls converge at the gate's vanishing point.
  rect(context, 0, 330, 1280, 46, '#7b493b');
  rect(context, 0, 344, 1280, 13, '#d8a66c');
  context.fillStyle = '#824636';
  context.beginPath();
  context.moveTo(0, 210);
  context.lineTo(390, 316);
  context.lineTo(480, 512);
  context.lineTo(0, 720);
  context.closePath();
  context.fill();
  context.fillStyle = '#713b32';
  context.beginPath();
  context.moveTo(1280, 180);
  context.lineTo(890, 316);
  context.lineTo(800, 512);
  context.lineTo(1280, 720);
  context.closePath();
  context.fill();
  // River/runway pulls the eye through the narrow stone ring.
  context.fillStyle = '#c99160';
  context.beginPath();
  context.moveTo(370, 720);
  context.lineTo(540, 408);
  context.lineTo(740, 408);
  context.lineTo(920, 720);
  context.closePath();
  context.fill();
  context.fillStyle = '#6ab5b6';
  context.beginPath();
  context.moveTo(525, 720);
  context.lineTo(603, 405);
  context.lineTo(671, 405);
  context.lineTo(755, 720);
  context.closePath();
  context.fill();
  drawGate(context, 640, 300, 236, 0, world.gates()[world.p.gateIndex]);
  // Large folded aircraft in a shallow dive, with a strong red wing cue.
  drawAircraft(context, 640, 480, 0.38, -0.12, 4.65);
  panel(context, 25, 20, 1230, 104, '#10252cf2', '#d7ad74');
  text(context, 'FOLDWING', 54, 62, 34, C.cream);
  text(context, 'SCORE 1,488', 1224, 67, 40, C.gold, 'right');
  text(context, 'RUN 19 / 20', 54, 101, 22, C.white);
  text(context, 'GATE 3 / 3', 268, 101, 22, C.white);
  text(context, `ALT ${Math.round(world.p.altitude).toLocaleString()} FT`, 456, 101, 20, C.mint);
  text(context, `SPD ${Math.round(world.p.speed)} KT`, 690, 101, 20, C.mint);
  text(context, `HDG ${Math.round(world.p.heading)}°`, 880, 101, 20, C.mint);
  panel(context, 32, 608, 1216, 84, '#10252cf2', '#d7ad74');
  text(context, 'SPAN 38%', 58, 640, 24, C.cream);
  rect(context, 205, 620, 715, 25, '#263d3d');
  rect(context, 205, 620, 272, 25, C.mint);
  text(context, 'FOLDED · DIVE THE STONE RING', 205, 675, 16, C.gold);
  text(context, 'DAMAGE', 956, 640, 13, C.muted);
  const damage = ['L', 'R', 'T', 'E', 'G', 'B'];
  damage.forEach((part, index) => {
    const x = 956 + index * 39;
    rect(context, x, 651, 30, 22, index === 0 ? C.gold : '#82bca4');
    text(context, part, x + 15, 667, 13, C.ink, 'center');
  });
  text(context, 'Mara: red flags ahead. Fold now; spread past the ring.', 640, 592, 17, C.white, 'center');
  text(context, '1 EARLY  −2 FUEL   ·   2 LATE  +180 PTS', 640, 675, 13, C.gold, 'center');
  text(context, '✓ THREAD THE GATE     ✓ KEEP THE AIRFRAME     □ LAND FULL SPAN', 640, 704, 13, C.white, 'center');
}

function rigCard(context, career, rig, index) {
  const x = 52 + (index % 4) * 296;
  const y = 346 + Math.floor(index / 4) * 82;
  const owned = career.rigs.includes(index);
  const selected = career.selectedRig === index;

  panel(context, x, y, 278, 70, selected ? '#27534c' : '#18353a', selected ? C.gold : '#547d70');
  text(context, `${index + 1}  ${rig.name}`, x + 12, y + 25, 17, C.white);
  text(context, `LIFT ${rig.lift.toFixed(2)}  DRAG ${rig.drag.toFixed(2)}  STALL ${rig.stall}`, x + 12, y + 47, 12, C.mint);
  text(context, owned ? 'OWNED' : `${rig.price} CR`, x + 262, y + 25, 13, owned ? C.gold : C.cream, 'right');
}

function campaignMap(context, career) {
  text(context, 'CAMPAIGN MAP', 55, 539, 14, C.muted);
  for (let index = 0; index < 20; index += 1) {
    const x = 58 + (index % 10) * 51;
    const y = 556 + Math.floor(index / 10) * 27;
    const color = index < career.completed ? '#82bca4' : index === career.run ? C.gold : '#28464a';
    rect(context, x, y, 38, 19, color);
    text(context, String(index + 1).padStart(2, '0'), x + 19, y + 14, 10, C.ink, 'center');
  }
}

export function hangarScreen(context, career, world) {
  panel(context, 25, 22, 1230, 676, '#10252cef', '#d7ad74');
  text(context, 'THE MESA HANGAR', 54, 66, 35, C.cream);
  text(context, SCALE_LINE, 54, 96, 17, C.gold);
  text(context, `CREDITS ${career.credits}`, 1210, 63, 21, C.mint, 'right');
  text(context, `RUN ${String(career.run + 1).padStart(2, '0')} / 20`, 54, 140, 20, C.white);
  text(context, RUNS[career.run].name.toUpperCase(), 54, 174, 25, C.gold);
  text(context, RUNS[career.run].briefing, 54, 202, 17, C.muted);
  const lastRun = career.records[0];
  const seasonLine = lastRun
    ? `SEASON LOG · RUN ${String(lastRun.run).padStart(2, '0')} · ${lastRun.won ? 'MESA HOME' : 'LOST'} · ${lastRun.score} PTS`
    : 'SEASON LOG · FIRST SORTIE';
  text(context, seasonLine, 1210, 202, 13, C.mint, 'right');
  drawAircraft(context, 638, 255, 1, 0, 1.6, true);
  text(context, `SELECTED · ${WING_RIGS[career.selectedRig].name}`, 640, 310, 18, C.cream, 'center');

  WING_RIGS.forEach((rig, index) => rigCard(context, career, rig, index));
  campaignMap(context, career);
  text(context, damageLine(world.p.damage), 610, 558, 14, C.cream);
  text(context, `[ ENTER ] FLY  [1–8] SELECT / BUY RIG  [N] NEXT RUN  [T] TRIM: ${career.trim ? 'MAIL POUCH' : 'SURVEY LENS'}`, 610, 616, 14, C.gold);
  text(context, 'One wing. Two commands. Find the span that fits.', 610, 654, 18, C.white);
}

function damageLine(damage) {
  const parts = [
    ['L', damage['left wing']],
    ['R', damage['right wing']],
    ['T', damage.tail],
    ['E', damage.engine],
    ['G', damage.gear],
    ['B', damage.fuselage],
  ];
  return `DAMAGE ${parts.map(([label, amount]) => `${label} ${Math.round(amount)}`).join('  ')}%`;
}

function drawCockpitWindow(context, gate) {
  const sky = context.createLinearGradient(0, 0, 0, 430);
  sky.addColorStop(0, '#75d1d4');
  sky.addColorStop(1, '#e6d19b');
  rect(context, 0, 0, 1280, 452, sky);
  context.fillStyle = '#874a38';
  context.beginPath();
  context.moveTo(0, 390);
  for (let x = 0; x <= 1280; x += 90) {
    context.lineTo(x, 310 + Math.sin(x * 0.013) * 55);
  }
  context.lineTo(1280, 455);
  context.lineTo(0, 455);
  context.fill();
  context.fillStyle = '#98543b';
  context.beginPath();
  context.moveTo(0, 310);
  context.lineTo(510, 284);
  context.lineTo(535, 452);
  context.lineTo(0, 452);
  context.closePath();
  context.fill();
  context.fillStyle = '#864633';
  context.beginPath();
  context.moveTo(1280, 300);
  context.lineTo(770, 284);
  context.lineTo(745, 452);
  context.lineTo(1280, 452);
  context.closePath();
  context.fill();
  rect(context, 0, 423, 1280, 29, '#588b78');
  drawGate(context, gate?.center || 640, 206, gate?.width || 330, 0, gate);
}

export function cockpitScreen(context, world) {
  const plane = world.p;
  const stall = wingParams(plane.span, plane.rig, plane.trim, plane.damage).stall
    * (1 + (plane.run || 0) * 0.0025);
  const values = [
    Math.round(plane.altitude), Math.round(plane.speed), Math.round(plane.heading) % 360,
    Math.round(plane.span * 100), Math.round(plane.fuel), Math.round(plane.roll * 45),
    Math.round(plane.throttle * 100), Math.round(stall),
  ];
  const labels = ['ALT', 'SPD', 'HDG', 'SPAN', 'FUEL', 'ATTITUDE', 'THROTTLE', 'STALL'];
  const units = ['FT', 'KT', 'DEG', '%', '%', '', '%', 'KT'];
  const ratios = [plane.altitude / 6000, plane.speed / 180, plane.heading / 360, plane.span, plane.fuel / 100, 0, plane.throttle, stall / 100];

  panel(context, 0, 0, 1280, 720, '#162d31', '#6aa092');
  drawCockpitWindow(context, world.gates()[plane.gateIndex]);
  rect(context, 0, 425, 1280, 295, '#283b3b');
  context.strokeStyle = '#e7d4a4';
  context.lineWidth = 2;
  context.strokeRect(264, 52, 752, 375);
  text(context, 'FINAL GATE', 640, 92, 28, C.gold, 'center');

  for (let index = 0; index < values.length; index += 1) {
    const x = 337 + (index % 4) * 202;
    const y = 150 + Math.floor(index / 4) * 168;
    if (index === 5) {
      artificialHorizon(context, x, y, 61, plane.pitch, plane.roll);
    } else {
      gauge(context, x, y, 61, labels[index], values[index], units[index], Math.max(0, Math.min(1, ratios[index])));
    }
  }

  panel(context, 30, 450, 1220, 245, '#101e23', '#d1bb88');
  text(context, 'FOLDWING · FLIGHT INSTRUMENTS', 640, 487, 20, C.cream, 'center');
  text(context, `ALT ${Math.round(plane.altitude)} FT`, 80, 539, 29, C.white);
  text(context, `SPD ${Math.round(plane.speed)} KT`, 80, 580, 29, C.white);
  text(context, `HDG ${Math.round(plane.heading) % 360}°`, 80, 621, 29, C.white);
  text(context, `SPAN ${Math.round(plane.span * 100)}%`, 1090, 539, 29, C.mint, 'right');
  text(context, `STALL SPEED ${Math.round(stall)} KT`, 1090, 580, 22, C.gold, 'right');
  text(context, `GEAR ${plane.gear ? 'DOWN' : 'UP'}`, 1090, 621, 22, C.white, 'right');
}

export function debriefScreen(context, career, world, won = true) {
  panel(context, 24, 24, 1232, 672, '#10252cef', '#d7ad74');
  text(context, 'DEBRIEF', 56, 70, 34, C.cream);
  text(context, `RUN ${String(career.run + 1).padStart(2, '0')} · ${world.event() || 'SORTIE REPORT'}`, 1224, 67, 20, C.gold, 'right');
  drawMesa(context);
  panel(context, 50, 160, 555, 310, won ? '#173d39' : '#512b2b', won ? C.mint : C.red);
  panel(context, 675, 160, 555, 310, won ? '#512b2b' : '#173d39', won ? C.red : C.mint);

  text(context, 'WHEELS DOWN', 76, 206, 28, C.mint);
  text(context, 'FULL SPAN · MESA 3', 76, 246, 19, C.white);
  text(context, 'LANDING QUALITY', 76, 296, 16, C.muted);
  text(context, won ? `${Math.round(world.p.landingQuality || 0)} / 100` : '—', 76, 339, 38, C.gold);
  text(context, 'FEATS', 76, 391, 17, C.cream);
  text(context, 'CLEAN LINE · GATE THREAD', 76, 421, 14, C.white);

  text(context, 'SORTIE LOST', 700, 206, 28, C.red);
  text(context, world.event() || 'FOLDED STALL', 700, 246, 19, C.white);
  text(context, 'LAST SAFE ALTITUDE', 700, 296, 16, C.muted);
  text(context, `${Math.round(world.p.altitude)} FT`, 700, 339, 38, C.gold);
  text(context, 'RECORDER', 700, 391, 17, C.cream);
  text(context, world.radio().slice(0, 46), 700, 421, 14, C.white);

  text(context, `SCORE ${world.p.score.toLocaleString()} · FUEL ${Math.round(world.p.fuel)}% · GATES ${world.p.gateIndex}/${world.gates().length}`, 56, 523, 21, C.white);
  text(context, 'FLIGHT RECORDER', 56, 570, 14, C.muted);
  world.recorder.lines().slice(0, 3).forEach((entry, index) => {
    text(context, entry, 56, 597 + index * 22, 14, C.cream);
  });
  text(context, '[ ENTER ] RETURN TO HANGAR · [ R ] FLY AGAIN', 1220, 667, 19, C.gold, 'right');
}
