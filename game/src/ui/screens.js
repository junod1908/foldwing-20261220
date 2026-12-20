import { C } from '../data/palette.js';
import { RUNS } from '../data/campaign.js';
import { WING_RIGS } from '../data/wingRigs.js';
import { SCALE_LINE } from '../data/constants.js';
import { panel, text, rect, poly, line } from '../visuals/drawing.js';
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
  sky.addColorStop(0, '#43899d'); sky.addColorStop(0.46, '#efc78d'); sky.addColorStop(1, '#d18a57');
  rect(context, 0, 0, 1280, 720, sky);
  for (let i = 9; i > 0; i -= 1) {
    context.fillStyle = `rgba(255, 233, 184, ${0.014 + (10 - i) * 0.003})`;
    context.beginPath(); context.arc(884, 244, i * 31, 0, Math.PI * 2); context.fill();
  }

  // Hazy mesas, then stratified middle walls, then dark foreground rock frame.
  poly(context, [[0,250],[115,212],[220,234],[330,188],[442,228],[560,194],[692,233],[820,185],[955,220],[1080,190],[1280,230],[1280,460],[0,460]], '#bd8b70');
  poly(context, [[0,300],[130,244],[260,275],[385,222],[495,270],[0,376]], '#9d644e');
  poly(context, [[1280,287],[1130,244],[1012,270],[895,220],[790,280],[1280,382]], '#89523f');
  // canyon floor converges toward the ring
  poly(context, [[0,720],[0,390],[458,344],[822,344],[1280,390],[1280,720]], '#c48759');
  poly(context, [[0,365],[240,327],[448,354],[458,720],[0,720]], '#874936');
  poly(context, [[1280,365],[1040,327],[832,354],[822,720],[1280,720]], '#713d34');
  for (let i = 0; i < 5; i += 1) {
    const yy = 398 + i * 55;
    line(context, 0, yy, 444 - i * 13, yy - 34, i % 2 ? '#b87550' : '#a26348', 5);
    line(context, 1280, yy, 836 + i * 12, yy - 34, i % 2 ? '#a6654a' : '#90543f', 5);
  }
  poly(context, [[0,565],[188,498],[292,515],[354,720],[0,720]], '#59352e');
  poly(context, [[1280,548],[1106,484],[1005,510],[930,720],[1280,720]], '#4b302c');
  // Stone ring: broad segmented arch with a recessed, lit inner edge.
  context.save();
  context.translate(640, 292);
  context.scale(1, 0.78);
  const ringPath = (rx, ry) => {
    context.beginPath();
    context.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  };
  ringPath(236, 190);
  context.strokeStyle = '#4a302b'; context.lineWidth = 45; context.stroke();
  ringPath(236, 190);
  const stone = context.createLinearGradient(-245, -150, 250, 145);
  stone.addColorStop(0, '#f0ce98'); stone.addColorStop(.42, '#bd8963'); stone.addColorStop(1, '#765044');
  context.strokeStyle = stone; context.lineWidth = 36; context.stroke();
  ringPath(215, 169);
  context.strokeStyle = 'rgba(255, 218, 158, 0.88)'; context.lineWidth = 5;
  context.shadowColor = '#ffd38b'; context.shadowBlur = 12; context.stroke();
  context.shadowBlur = 0;
  // Deep radial joints divide the thick stone into readable masonry blocks.
  for (let a = -Math.PI; a < Math.PI; a += Math.PI / 8) {
    const x = Math.cos(a) * 236, y = Math.sin(a) * 190;
    line(context, x * .91, y * .91, x * 1.09, y * 1.09, '#51382f', 5);
    line(context, x * .94 - 1, y * .94 - 1, x * 1.02 - 1, y * 1.02 - 1, 'rgba(248, 206, 147, 0.78)', 2);
  }
  context.restore();
  // One large, unmistakably folded courier plane, seen from behind and diving at the ring.
  drawAircraft(context, 640, 350, 0.38, -0.06, 1.9);

  panel(context, 24, 18, 1232, 94, '#10252cf5', '#e2bd83');
  text(context, 'FOLDWING', 48, 58, 35, C.cream);
  text(context, 'RUN 19 / 20', 51, 91, 20, C.white);
  text(context, 'GATE 3 / 3', 235, 91, 20, C.white);
  text(context, 'SCORE', 1002, 48, 14, C.mint);
  text(context, `${world.p.score.toLocaleString()}`, 1228, 83, 38, C.gold, 'right');
  text(context, 'A FOLDED WING DIVES THROUGH THE STONE RING', 640, 83, 20, C.white, 'center');

  panel(context, 28, 548, 1224, 158, '#10252cf5', '#e2bd83');
  text(context, `SPAN ${Math.round(world.p.span * 100)}%`, 52, 583, 24, C.cream);
  rect(context, 192, 562, 275, 22, '#314849');
  rect(context, 192, 562, 275 * world.p.span, 22, C.mint);
  text(context, 'FOLD · THREAD THE RING', 52, 620, 18, C.gold);
  text(context, 'SPREAD · CLIMB', 52, 663, 18, '#b8c9c2');
  // Two compact wing silhouettes make the choice visual as well as verbal.
  drawAircraft(context, 445, 613, 0.32, 0, .48);
  drawAircraft(context, 445, 656, 1, 0, .38);
  text(context, 'DAMAGE', 560, 581, 14, C.mint);
  drawDamageDiagram(context, world.p.damage, 590, 600);
  text(context, '✓ THREAD THE GATE', 930, 590, 16, C.white);
  text(context, '✓ SAVE THE AIRFRAME', 930, 621, 16, C.white);
  text(context, '□ LAND AT FULL SPAN', 930, 652, 16, C.white);
  text(context, '1 EARLY  −2 FUEL   ·   2 LATE  +180 PTS', 640, 686, 13, C.gold, 'center');
}

function drawDamageDiagram(context, damage, x, y) {
  const parts = [['WING', 'left wing'], ['WING', 'right wing'], ['TAIL', 'tail'], ['ENGINE', 'engine'], ['GEAR', 'gear'], ['BODY', 'fuselage']];
  parts.forEach(([label, key], i) => {
    const col = i % 3, row = Math.floor(i / 3), px = x + col * 106, py = y + row * 31;
    const value = Math.round(damage[key] || 0);
    const color = value > 40 ? '#e56d54' : value > 0 ? '#e7b75e' : '#8fc2a7';
    text(context, label, px, py, 11, '#d7e2dc');
    rect(context, px + 48, py - 11, 36, 8, '#33484a');
    rect(context, px + 48, py - 11, 36 * Math.min(1, value / 100), 8, color);
    text(context, `${value}%`, px + 90, py, 11, C.white, 'right');
  });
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
  panel(context, 526, 61, 228, 46, '#10252cf5', '#e2bd83');
  text(context, 'FINAL GATE', 640, 92, 25, '#ffe0a0', 'center');

  for (let index = 0; index < values.length; index += 1) {
    const side = index < 4 ? 1 : -1;
    const x = side > 0 ? 112 : 1168;
    const y = 108 + (index % 4) * 91;
    if (index === 5) {
      artificialHorizon(context, x, y, 34, plane.pitch, plane.roll);
    } else {
      gauge(context, x, y, 34, labels[index], values[index], units[index], Math.max(0, Math.min(1, ratios[index])));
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
  text(context, 'GATE APPROACH', 640, 533, 15, C.mint, 'center');
  text(context, `FOLD TO ${Math.round((world.gates()[plane.gateIndex]?.foldTarget || .34) * 100)}% · HOLD LINE · SPREAD TO CLIMB`, 640, 565, 18, C.white, 'center');
  rect(context, 430, 584, 420, 16, '#334a49');
  rect(context, 430, 584, 420 * Math.max(0, Math.min(1, plane.span)), 16, C.gold);
  text(context, `FUEL ${Math.round(plane.fuel)}%`, 640, 630, 18, C.cream, 'center');
  text(context, 'SHIFT / SPACE FOLD · RELEASE TO SPREAD · C EXIT COCKPIT', 640, 669, 14, '#d5e0d9', 'center');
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
