import assert from 'node:assert/strict';

const listeners = new Map();
const noop = () => {};
const gradient = { addColorStop: noop };
const context = new Proxy({}, {
  get(target, name) {
    if (name === 'createLinearGradient') return () => gradient;
    if (!(name in target)) target[name] = noop;
    return target[name];
  }, set(target, name, value) { target[name] = value;
      return true;
      },
});
const canvasListeners = new Map();
const canvas = {
  width: 1280, height: 720, getContext: () => context, addEventListener: (name, fn) => canvasListeners.set(name, fn), setPointerCapture: noop,
};
let nextFrame = null;
let audioTime = 0;
class AudioNode {
  constructor() {
    this.frequency = { setTargetAtTime: noop };
    this.gain = { value: 0, setTargetAtTime: noop, setValueAtTime: noop, exponentialRampToValueAtTime: noop };
  }
  connect() { return this;
    }
  start() {}
  stop() {}
}
class AudioContextMock {
  constructor() { this.currentTime = audioTime;
    this.destination = {};
    }
  createOscillator() { return new AudioNode();
    }
  createGain() { return new AudioNode();
    }
}

globalThis.window = globalThis;
globalThis.innerWidth = 1280;
globalThis.innerHeight = 720;
globalThis.devicePixelRatio = 1;
globalThis.matchMedia = () => ({ matches: false });
globalThis.addEventListener = (name, fn) => listeners.set(name, fn);
globalThis.AudioContext = AudioContextMock;
globalThis.document = { querySelector: () => canvas, hidden: false };
globalThis.location = { search: process.argv[2] || '' };
globalThis.requestAnimationFrame = (fn) => { nextFrame = fn;
  return 1;
  };

await import('./src/main.js');
const game = globalThis.__game;
assert(game, 'main entry should publish checker hooks');
if (location.search.includes('shot=')) {
  assert.equal(globalThis.__shotReady, true, 'shot renderer should finish');
  console.log(`PASS: ${location.search} staged and rendered.`);
  process.exit(0);
}
assert.equal(game.state().mode, 'title');

function key(code, type = 'keydown') {
  const handler = listeners.get(type);
  handler?.({ code, repeat: false, preventDefault() {} });
}
function tick(time) {
  const frame = nextFrame;
  assert(frame, 'animation frame should be queued');
  nextFrame = null;
  frame(time);
}

key('Enter');
tick(performance.now() + 17);
assert.equal(game.state().mode, 'flight', 'Enter should start a sortie');
key('Enter', 'keyup');
key('KeyC');
tick(performance.now() + 34);
assert.equal(game.state().cockpit, true, 'C should toggle the cockpit');
key('KeyC', 'keyup');
key('KeyW');
tick(performance.now() + 51);
assert(game.state().plane.throttle > 0.47, 'W should raise throttle');
game.debug.setSpan(0.35);
assert.equal(game.state().plane.span, 0.35);
game.debug.forceWin();
assert.equal(game.state().mode, 'debrief-win');
game.debug.forceLose('ENGINE FAILURE');
assert.equal(game.state().mode, 'debrief-lose');
tick(performance.now() + 68);
key('Enter');
tick(performance.now() + 85);
assert.equal(game.state().mode, 'hangar', 'debrief should return to hangar');
console.log('PASS: browser shell starts from title, toggles cockpit, accepts throttle and debug endings without runtime errors.');
