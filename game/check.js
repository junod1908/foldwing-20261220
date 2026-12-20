import assert from 'node:assert/strict';
import { validateFlight } from './src/systems/validator.js';
import { createFlightWorld } from './src/systems/flightWorld.js';
import { createRecorder } from './src/systems/flightRecorder.js';
import { freshCareer, buyRig } from './src/systems/hangar.js';
import { wingParams, climbMargin } from './src/physics/spanPhysics.js';
import { stageShot } from './src/shots.js';

const report = validateFlight();
assert.equal(report.ok, true, JSON.stringify(report));
assert.equal(report.flights, 1920);
assert(report.wideGateClearance < 0 && report.foldedGateClearance > 0);
assert(report.foldedClimbMargin < 0 && report.spreadClimbMargin > 0);

function sortie() {
  const career = freshCareer();
  const recorder = createRecorder();
  const world = createFlightWorld(career, recorder);
  world.start();
  return { career, world };
}

const controls = sortie();
const startSpeed = controls.world.p.speed;
const startSpan = controls.world.p.span;
for (let i = 0;
  i < 60;
  i += 1) {
  controls.world.step({ fold: true, power: 1, pitch: 0, roll: 0, rudder: 0 }, 1 / 60);
}
assert(controls.world.p.speed > startSpeed, 'throttle must build speed');
assert(controls.world.p.span < startSpan, 'held fold must reduce span');
assert(wingParams(0.2, 0).stall > wingParams(0.9, 0).stall, 'folding must raise stall speed');
assert(controls.world.p.fuel < 100, 'fuel must burn in flight');

const asymmetric = sortie();
asymmetric.world.p.damage['left wing'] = 45;
for (let i = 0; i < 20; i += 1) {
  asymmetric.world.step({ fold: false, power: 0, pitch: 0, roll: 0, rudder: 0 }, 1 / 60);
}
assert(asymmetric.world.p.leftSpan < asymmetric.world.p.rightSpan, 'wing damage must change fold and spread response asymmetrically');

const climbing = sortie();
climbing.world.p.span = 0.2;
climbing.world.p.speed = 80;
const lowAltitude = climbing.world.p.altitude;
for (let i = 0;
  i < 150;
  i += 1) {
  climbing.world.step({ fold: false, power: 1, pitch: 0, roll: 0, rudder: 0 }, 1 / 60);
}
assert(climbing.world.p.span > 0.9, 'released wings must spread');
assert(climbing.world.p.altitude > lowAltitude, 'spread wings must climb');

const foldedGate = sortie();
foldedGate.world.p.span = 0.38;
foldedGate.world.p.leftSpan = 0.38;
foldedGate.world.p.rightSpan = 0.38;
foldedGate.world.gates()[0].z = 0;
foldedGate.world.step({ fold: true, power: 0, pitch: 0, roll: 0, rudder: 0 }, 1 / 60);
assert.equal(foldedGate.world.p.gateIndex, 1, 'folded aircraft must clear gate');

const wideStrike = sortie();
wideStrike.world.p.span = 1;
wideStrike.world.p.leftSpan = 1;
wideStrike.world.p.rightSpan = 1;
wideStrike.world.gates()[0].z = 0;
wideStrike.world.step({ fold: false, power: 0, pitch: 0, roll: 0, rudder: 0 }, 1 / 60);
assert.equal(wideStrike.world.mode, 'debrief-lose');
assert.equal(wideStrike.world.event(), 'WINGTIP STRIKE');

const foldedWall = sortie();
foldedWall.world.p.span = 0.18;
foldedWall.world.p.speed = 80;
foldedWall.world.gates()[0].z = 0;
for (let i = 0;
  i < 180 && foldedWall.world.mode === 'flight';
  i += 1) {
  foldedWall.world.step({ fold: true, power: 1, pitch: 0, roll: 0, rudder: 0 }, 1 / 60);
}
assert.equal(foldedWall.world.event(), 'FOLDED STALL', 'folded wings must fail the rising wall');

const spreadWall = sortie();
spreadWall.world.p.span = 0.18;
spreadWall.world.p.speed = 80;
spreadWall.world.gates()[0].z = 0;
for (let i = 0;
  i < 180 && spreadWall.world.mode === 'flight';
  i += 1) {
  spreadWall.world.step({ fold: false, power: 1, pitch: 0, roll: 0, rudder: 0 }, 1 / 60);
}
assert.notEqual(spreadWall.world.event(), 'FOLDED STALL', 'spread wings must clear the rising wall');

const stalled = sortie();
const stallAltitude = stalled.world.p.altitude;
stalled.world.p.speed = 20;
for (let i = 0;
  i < 160;
  i += 1) {
  stalled.world.step({ fold: false, power: 0, pitch: 0, roll: 0, rudder: 0 }, 1 / 60);
}
assert(stalled.world.p.altitude < stallAltitude, 'stall must drop altitude');

const refit = sortie();
const original = wingParams(0.65, refit.world.p.rig).lift;
assert.equal(buyRig(refit.career, 1), true);
refit.world.p.rig = refit.career.selectedRig;
assert.notEqual(wingParams(0.65, refit.world.p.rig).lift, original, 'refit must change flight physics');
assert.notEqual(climbMargin(0.65, 100, 1), climbMargin(0.65, 100, 0));

const endings = sortie();
endings.world.end(true, 'MESA LANDING');
assert.equal(endings.world.mode, 'debrief-win');
endings.world.start();
endings.world.end(false, 'ENGINE FAILURE');
assert.equal(endings.world.mode, 'debrief-lose');

for (const [name, expected] of [['cover', 'cover'], ['cockpit', 'cockpit'], ['hangar', 'hangar'], ['debrief', 'debrief-win']]) {
  const career = freshCareer();
  const world = createFlightWorld(career, createRecorder());
  assert.equal(stageShot(name, world, career), expected);
  if (name === 'cover') {
    assert.equal(career.run, 18);
    assert.equal(world.p.gateIndex, 2);
    assert(world.p.span < 0.4 && world.p.score > 0);
  }
  if (name === 'debrief') {
    assert.equal(world.event(), 'MESA LANDING');
    assert(world.p.score > 0 && world.p.gateIndex === 3);
  }
}

console.log('PASS: 1,920 distinct flights; folded gate pass; spread climb; folded gate strike; folded wall stall; spread wall pass; fuel; stall damage; asymmetric wing response; refit physics; win and lose endings.');
console.log(`Gate clearance: folded ${report.foldedGateClearance.toFixed(1)} ft, spread ${report.wideGateClearance.toFixed(1)} ft.`);
console.log(`Climb margin at 80 kt: folded ${report.foldedClimbMargin.toFixed(1)}, spread ${report.spreadClimbMargin.toFixed(1)}.`);
