import { setup, text, panel } from './drawing.js';
import { drawCanyon, drawGate, drawRisingWall } from './canyon.js';
import { drawSky } from './sky.js';
import { drawAircraft } from './aircraft.js';
import { drawHud } from '../ui/hud.js';
import { titleScreen, hangarScreen, cockpitScreen, debriefScreen } from '../ui/screens.js';
import { chaseFrame } from '../systems/cameraRig.js';
import { C } from '../data/palette.js';
import { coverScreen } from '../ui/screens.js';

export function createRenderer(canvas) {
  const { ctx, begin } = setup(canvas);
  let trauma = 0;
  let time = 0;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function draw(mode, world, career, cockpit = false) {
    time += 1 / 60;
    begin();

    if (mode === 'title') {
      drawSky(ctx);
      drawCanyon(ctx, time);
      titleScreen(ctx, career);
      return;
    }
    if (mode === 'hangar') {
      drawSky(ctx);
      hangarScreen(ctx, career, world);
      return;
    }
    if (mode === 'cover') {
      coverScreen(ctx, world);
      return;
    }
    if (mode.startsWith('debrief')) {
      drawCanyon(ctx, time);
      debriefScreen(ctx, career, world, mode === 'debrief-win');
      return;
    }
    if (cockpit) {
      cockpitScreen(ctx, world);
      return;
    }

    const plane = world.p;
    trauma = reduceMotion ? 0 : Math.max(trauma, plane.shake);
    plane.shake = Math.max(0, plane.shake - 0.04);
    const force = trauma * trauma;
    trauma = Math.max(0, trauma - 0.035);
    ctx.save();
    ctx.translate(Math.sin(time * 31) * force * 12, Math.sin(time * 24) * force * 8);
    drawCanyon(ctx, time);
    const gate = world.gates()[plane.gateIndex];
    if (gate) drawGate(ctx, gate.center, 272, gate.width, 0, gate);
    if (world.wallDistance() !== null) drawRisingWall(ctx, world.wallDistance(), world.run().wall.height);
    const camera = chaseFrame(plane);
    drawAircraft(ctx, camera.x, camera.y, { left: plane.leftSpan ?? plane.span, right: plane.rightSpan ?? plane.span }, plane.roll, 1.65, plane.gear);
    ctx.restore();

    drawHud(ctx, world);
    if (mode === 'paused') {
      panel(ctx, 390, 260, 500, 175, '#10252cf2', C.gold);
      text(ctx, 'FLIGHT PAUSED', 640, 324, 33, C.white, 'center');
      text(ctx, 'P TO RESUME', 640, 374, 19, C.gold, 'center');
    }
  }

  return { draw };
}
