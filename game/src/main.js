import { createFlightWorld } from './systems/flightWorld.js';
import { createInput, flightInput } from './systems/input.js';
import { freshCareer, buyRig, selectRig, finishRun } from './systems/hangar.js';
import { createRecorder } from './systems/flightRecorder.js';
import { createAudio } from './systems/audio.js';
import { createRenderer } from './visuals/renderer.js';
import { validateFlight } from './systems/validator.js';
import { stageShot } from './shots.js';
import { DT } from './data/constants.js';
import { stallState } from './physics/stallModel.js';

const canvas = document.querySelector('#game');
const input = createInput(canvas);
const career = freshCareer();
const recorder = createRecorder();
const world = createFlightWorld(career, recorder);
const renderer = createRenderer(canvas);
const audio = createAudio();
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number.parseInt(params.get('seed') || '0', 10) || 0;

career.shearOffset = ((seed % 6) + 6) % 6;

let cockpit = false;
let mouseFold = false;
let paused = false;
let muted = false;
let last = performance.now();
let accumulator = 0;
let heardGate = 0;
let heardStall = false;
let heardMode = world.mode;

function startSortie() {
  world.start();
  heardGate = 0;
  heardStall = false;
  heardMode = 'flight';
  accumulator = 0;
  paused = false;
}

function setSpan(value) {
  world.p.span = Math.max(0.08, Math.min(1, value));
  world.p.leftSpan = world.p.span;
  world.p.rightSpan = world.p.span;
}

function teleportToGate(index = 0) {
  const gate = world.gates()[Math.max(0, Math.min(world.gates().length - 1, index))];
  if (!gate) return;
  world.p.gateIndex = gate.index - 1;
  world.p.z = gate.z - 40;
  world.p.x = gate.center;
  gate.z = 40;
}

function forceWin() {
  world.p.span = 1;
  world.p.speed = 58;
  world.p.gear = true;
  world.end(true, 'MESA LANDING');
}

function forceLose(reason = 'WINGTIP STRIKE') {
  world.end(false, reason);
}

window.__game = {
  validate: validateFlight,
  state: () => ({
    mode: world.mode,
    plane: { ...world.p, damage: { ...world.p.damage } },
    career: { ...career },
    cockpit,
    gate: world.gates()[world.p.gateIndex],
    goals: world.goals(),
  }),
  debug: {
    setSpan,
    teleportToGate,
    forceWin,
    forceLose,
    setCockpit: (value) => { cockpit = value; },
    buyRig: (index) => buyRig(career, index),
  },
  world,
  career,
};

if (shot) {
  const mode = stageShot(shot, world, career);
  renderer.draw(mode, world, career, mode === 'cockpit');
  window.__shotReady = true;
} else {
  world.setMode('title');

  function act(code) {
    if (code === 'KeyM') {
      muted = !muted;
      audio.setMuted(muted);
      return;
    }

    if (world.mode === 'title' && ['Enter', 'Space'].includes(code)) {
      audio.start();
      startSortie();
    } else if (world.mode === 'hangar') {
      if (code === 'Enter' || code === 'Space') startSortie();
      if (code === 'KeyN') career.run = (career.run + 1) % 20;
      if (code === 'KeyT') career.trim = 1 - career.trim;
      if (/^Digit[1-8]$/.test(code)) {
        const rigIndex = Number(code.slice(-1)) - 1;
        buyRig(career, rigIndex) || selectRig(career, rigIndex);
      }
    } else if (world.mode.startsWith('debrief')) {
      if (code === 'Enter' || code === 'Space') {
        finishRun(career, { score: world.p.score }, world.mode === 'debrief-win');
        world.setMode('hangar');
      }
      if (code === 'KeyR') startSortie();
    } else if (code === 'Digit1') {
      world.decide('early');
    } else if (code === 'Digit2') {
      world.decide('late');
    } else if (code === 'KeyP') {
      paused = !paused;
    } else if (code === 'KeyC') {
      cockpit = !cockpit;
    } else if (code === 'KeyG') {
      world.p.gear = !world.p.gear;
    } else if (code === 'KeyR' && world.mode === 'flight') {
      startSortie();
    }
  }

  function frame(now) {
    const elapsed = Math.min(0.05, (now - last) / 1000);
    last = now;
    for (const code of input.takePressed()) act(code);

    if (world.mode === 'flight' && !paused) {
      accumulator += elapsed;
      while (accumulator >= DT) {
        const controls = flightInput(input);
        controls.fold ||= mouseFold;
        world.step(controls, DT);

        if (world.p.gateIndex > heardGate) {
          heardGate = world.p.gateIndex;
          audio.tone(880, 0.14);
        }
        const stalled = stallState(world.p).active;
        if (stalled && !heardStall) audio.tone(260, 0.24);
        heardStall = stalled;
        if (world.mode !== heardMode) {
          heardMode = world.mode;
          audio.tone(world.mode === 'debrief-win' ? 1040 : 180, 0.28);
        }
        accumulator -= DT;
      }
      audio.engine(world.p.throttle, world.p.speed, world.p.span);
    } else {
      accumulator = 0;
    }

    renderer.draw(paused ? 'paused' : world.mode, world, career, cockpit);
    requestAnimationFrame(frame);
  }

  canvas.addEventListener('pointerdown', () => {
    mouseFold = true;
    if (world.mode === 'title') {
      audio.start();
      startSortie();
    }
  });
  canvas.addEventListener('pointerup', () => { mouseFold = false; });
  canvas.addEventListener('pointercancel', () => { mouseFold = false; });
  window.addEventListener('blur', () => { mouseFold = false; });
  requestAnimationFrame(frame);
}
