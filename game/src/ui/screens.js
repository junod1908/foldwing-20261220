import { C } from '../data/palette.js';
import { RUNS } from '../data/campaign.js';
import { WING_RIGS } from '../data/wingRigs.js';
import { SCALE_LINE } from '../data/constants.js';
import { panel, text, rect, poly, line } from '../visuals/drawing.js';
import { drawAircraft } from '../visuals/aircraft.js';
import { drawMesa, drawStoneRing } from '../visuals/canyon.js';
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
  sky.addColorStop(0, '#3e91a6'); sky.addColorStop(0.46, '#9ed0c6'); sky.addColorStop(1, '#e0ae73');
  rect(context, 0, 0, 1280, 720, sky);
  // Distant mesas sit in haze around a clear vanishing point.
  poly(context, [[0, 268], [120, 218], [250, 242], [370, 196], [510, 236], [640, 188], [780, 230], [920, 184], [1080, 226], [1280, 176], [1280, 348], [0, 348]], 'rgba(188, 140, 117, .72)');
  poly(context, [[0, 315], [175, 264], [300, 286], [445, 234], [590, 276], [700, 228], [850, 270], [990, 220], [1130, 270], [1280, 218], [1280, 370], [0, 370]], 'rgba(148, 96, 76, .75)');
  const vp = [700, 300];
  // Canyon walls and floor pull toward the ring instead of reading as horizontal bands.
  poly(context, [[0, 720], [0, 350], vp, [470, 720]], '#824938');
  poly(context, [[1280, 720], [1280, 350], vp, [830, 720]], '#663a35');
  poly(context, [[470, 720], vp, [830, 720]], '#b8714e');
  poly(context, [[0, 720], [0, 520], [170, 456], [470, 720]], '#4d312f');
  poly(context, [[1280, 720], [1280, 510], [1120, 452], [830, 720]], '#432d2e');
  // Strata lines are perspective rays, with heavier near-camera edges.
  for (let i = 0; i < 6; i += 1) {
    const y = 380 + i * 54;
    line(context, 0, y, 700, 300, i % 2 ? '#b26b4d' : '#a35d46', 3 + i * .7);
    line(context, 1280, y - 5, 700, 300, i % 2 ? '#8a4d40' : '#7d443b', 3 + i * .7);
  }
  // A river / road ribbon narrows at the same vanishing point.
  poly(context, [[575, 720], [688, 300], [713, 300], [770, 720]], '#4c9b91');
  poly(context, [[615, 720], [696, 300], [705, 300], [736, 720]], '#8ed2b0');
  // Ring ahead of the aircraft, with a dark aperture and segmented masonry.
  drawStoneRing(context, 700, 300, 110, 0.86);
  drawHeroAircraft(context, 560, 442, -Math.PI / 18, world.p.leftSpan ?? world.p.span, world.p.rightSpan ?? world.p.span);

  panel(context, 24, 14, 1232, 154, '#10252cf5', '#e2bd83');
  text(context, 'FOLDWING', 48, 61, 32, C.cream);
  text(context, `SCORE ${world.p.score.toLocaleString()}`, 1228, 61, 23, C.gold, 'right');
  text(context, 'RUN 19 / 20 · GATE 3 / 3', 48, 101, 18, C.white);
  text(context, 'ALT 1,180 FT', 430, 101, 18, C.white);
  text(context, 'SPD 121 KT', 680, 101, 18, C.white);
  text(context, 'HDG 268°', 920, 101, 18, C.white);
  text(context, '1,920 FLIGHTS · 20 RUNS', 640, 149, 27, C.cream, 'center');

  panel(context, 28, 548, 1224, 156, '#10252cf5', '#e2bd83');
  text(context, `SPAN ${Math.round(world.p.span * 100)}%`, 52, 577, 22, C.cream);
  rect(context, 190, 559, 310, 18, '#314849');
  rect(context, 190, 559, 310 * world.p.span, 18, C.mint);
  text(context, 'FOLD', 52, 621, 24, C.gold);
  text(context, 'RING CLEARANCE +93.2 FT · CLIMB −42.5 FT', 178, 621, 24, C.cream);
  text(context, 'SPREAD', 52, 672, 21, '#8aa39b');
  text(context, 'RING CLEARANCE −6.0 FT · CLIMB +31.7 FT', 178, 672, 21, '#8aa39b');
}

function drawHeroAircraft(context, x, y, bank, leftSpan, rightSpan) {
  context.save();
  context.translate(x, y);
  context.rotate(bank);
  const outline = (points, fill, width = 4) => {
    poly(context, points, fill);
    context.strokeStyle = '#1c3439';
    context.lineWidth = width;
    context.lineJoin = 'round';
    context.stroke();
  };
  // Tailplane is deliberately large and low: the camera is behind and above it.
  outline([[-18, 52], [-118, 72], [-158, 99], [-146, 112], [-28, 88], [0, 103], [28, 88], [146, 112], [158, 99], [118, 72], [18, 52]], '#8da39a');
  poly(context, [[-136, 99], [-35, 79], [0, 94], [35, 79], [136, 99], [146, 108], [30, 93], [0, 108], [-30, 93], [-146, 108]], '#c7cdbb');
  // Swept inner wings and folded outer panels show the mechanic in one silhouette.
  const wing = (side, span) => {
    const s = side;
    const reach = 128 + Math.max(0, Math.min(1, span)) * 44;
    outline([[s * 12, -38], [s * 34, -53], [s * 126, 2], [s * 119, 31], [s * 42, 19], [s * 16, 6]], '#d9d4bf');
    poly(context, [[s * 18, 4], [s * 44, 18], [s * 119, 31], [s * 126, 2], [s * 113, 25], [s * 41, 35]], '#647b77');
    line(context, s * 34, -43, s * 116, 5, '#fff0cf', 3);
    line(context, s * 119, -5, s * 119, 34, '#182f36', 9);
    context.fillStyle = '#e3a14d'; context.beginPath(); context.arc(s * 119, 15, 5, 0, Math.PI * 2); context.fill();
    outline([[s * 119, -5], [s * reach, 42], [s * (reach - 18), 82], [s * 119, 34]], '#b7c6b9');
    poly(context, [[s * 119, 26], [s * (reach - 18), 82], [s * reach, 42], [s * 119, 34]], '#5f7572');
    outline([[s * (reach - 16), 49], [s * reach, 42], [s * (reach - 18), 82], [s * (reach - 36), 87]], '#ad5141', 3);
  };
  wing(-1, leftSpan); wing(1, rightSpan);
  // Tapered fuselage points away from the camera toward the ring.
  const body = context.createLinearGradient(-28, 0, 28, 0);
  body.addColorStop(0, '#536d6c'); body.addColorStop(.3, '#aeb9aa'); body.addColorStop(.52, '#f2e4c6'); body.addColorStop(1, '#3d5759');
  outline([[0, -168], [10, -143], [14, -82], [20, -20], [27, 42], [21, 83], [0, 106], [-21, 83], [-27, 42], [-20, -20], [-14, -82], [-10, -143]], body);
  outline([[-10, -142], [0, -175], [10, -142], [8, -99], [-8, -99]], '#266e80', 3);
  line(context, 0, -153, 0, 82, '#f6efd9', 2);
  line(context, 16, -70, 20, 76, '#405a5b', 3);
  context.fillStyle = '#a94c3d'; context.beginPath(); context.ellipse(0, -168, 7, 10, 0, 0, Math.PI * 2); context.fill();
  context.restore();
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
  drawAircraft(context, 960, 260, 1, 0, 0.85, true, world.p.damage);
  text(context, `SELECTED · ${WING_RIGS[career.selectedRig].name}`, 54, 254, 18, C.cream);

  WING_RIGS.forEach((rig, index) => rigCard(context, career, rig, index));
  campaignMap(context, career);
  text(context, damageLine(world.p.damage), 610, 548, 13, C.cream);
  text(context, `[ ENTER ] FLY  [1–8] SELECT / BUY RIG  [N] NEXT RUN  [T] TRIM: ${career.trim ? 'MAIL POUCH' : 'SURVEY LENS'}`, 610, 616, 14, C.gold);
  text(context, 'One wing. Two commands. Find the span that fits.', 610, 654, 18, C.white);
}

function damageLine(damage) {
  return `LEFT WING ${Math.round(damage['left wing'])}% · RIGHT WING ${Math.round(damage['right wing'])}% · TAIL ${Math.round(damage.tail)}%`;
}

function drawCockpitWindow(context, gate) {
  const sky = context.createLinearGradient(0, 0, 0, 430);
  sky.addColorStop(0, '#75d1d4');
  sky.addColorStop(1, '#e6d19b');
  rect(context, 0, 0, 1280, 452, sky);
  poly(context, [[0, 285], [150, 228], [310, 260], [460, 210], [620, 250], [770, 205], [930, 250], [1080, 214], [1280, 245], [1280, 340], [0, 340]], 'rgba(177, 126, 103, .72)');
  poly(context, [[0, 452], [0, 330], [640, 286], [510, 452]], '#744238');
  poly(context, [[1280, 452], [1280, 330], [640, 286], [770, 452]], '#5f3733');
  poly(context, [[510, 452], [640, 286], [770, 452]], '#b56b4b');
  poly(context, [[0, 452], [0, 392], [170, 350], [510, 452]], '#4d302f');
  poly(context, [[1280, 452], [1280, 392], [1110, 348], [770, 452]], '#422b2d');
  for (let i = 0; i < 4; i += 1) {
    const y = 318 + i * 34;
    line(context, 0, y, 640, 286, i % 2 ? '#aa644b' : '#935442', 3 + i);
    line(context, 1280, y, 640, 286, i % 2 ? '#81483d' : '#713d37', 3 + i);
  }
  poly(context, [[575, 452], [635, 286], [648, 286], [700, 452]], '#5eaa95');
  rect(context, 0, 423, 1280, 29, '#588b78');
  drawStoneRing(context, 640, 238, 112, 0.86);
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
  panel(context, 526, 18, 228, 42, '#10252cf5', '#e2bd83');
  text(context, 'FINAL GATE', 640, 46, 22, '#ffe0a0', 'center');

  for (let index = 0; index < values.length; index += 1) {
    const side = index < 4 ? 1 : -1;
    const x = side > 0 ? 112 : 1168;
    const y = 98 + (index % 4) * 91;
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
  panel(context, 50, 142, 720, 338, won ? '#173d39' : '#2d3030', won ? C.mint : '#7d938a');
  panel(context, 810, 182, 420, 258, won ? '#2b2428' : '#512b2b', won ? '#8b5e63' : C.red);

  text(context, 'WIN', 78, 190, 20, C.gold);
  text(context, 'WHEELS DOWN', 78, 252, 51, C.mint);
  text(context, 'FULL SPAN · MESA 3', 80, 286, 21, C.white);
  text(context, 'LANDING QUALITY', 80, 338, 16, C.muted);
  text(context, won ? `${Math.round(world.p.landingQuality || 0)} / 100` : '—', 80, 390, 44, C.gold);
  text(context, 'FEATS', 80, 432, 17, C.cream);
  text(context, 'CLEAN LINE · GATE THREAD', 80, 460, 14, C.white);

  text(context, 'ALTERNATE ENDING', 838, 220, 15, C.muted);
  text(context, 'LOSE', 838, 257, 18, C.red);
  text(context, 'SORTIE LOST', 838, 300, 31, C.red);
  text(context, world.event() || 'FOLDED STALL', 838, 329, 17, C.white);
  text(context, 'LAST SAFE ALTITUDE', 838, 368, 14, C.muted);
  text(context, `${Math.round(world.p.altitude)} FT`, 838, 405, 32, C.gold);
  text(context, world.radio().slice(0, 44), 838, 430, 13, C.white);

  panel(context, 800, 458, 430, 180, '#10252cf5', '#d7ad74');
  const leftDamage = Math.round(world.p.damage['left wing']);
  drawAircraft(context, 1015, 539, 1, 0, 0.9, false, world.p.damage);
  text(context, `LEFT WING ${leftDamage}% · PULLS LEFT`, 1015, 627, 16, C.gold, 'center');

  text(context, `SCORE ${world.p.score.toLocaleString()} · FUEL ${Math.round(world.p.fuel)}% · GATES ${world.p.gateIndex}/${world.gates().length}`, 56, 523, 21, C.white);
  text(context, 'FLIGHT RECORDER', 56, 570, 14, C.muted);
  world.recorder.lines().slice(0, 3).forEach((entry, index) => {
    text(context, entry, 56, 597 + index * 22, 14, C.cream);
  });
  text(context, '[ ENTER ] RETURN TO HANGAR · [ R ] FLY AGAIN', 1220, 667, 19, C.gold, 'right');
}
