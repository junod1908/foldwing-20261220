const STEP = 1 / 60;
const LEVEL = { fold: true, power: 1, pitch: 0, roll: 0, rudder: 0 };
const SPREAD = { fold: false, power: 1, pitch: 0, roll: 0, rudder: 0 };

function stepFor(world, frames, input) {
  for (let frame = 0;
    frame < frames && world.mode === 'flight';
    frame += 1) {
    world.step(input, STEP);
  }
}

function clearNextGate(world) {
  const gate = world.gates()[world.p.gateIndex];
  if (!gate) return;
  stepFor(world, 55, LEVEL);
  gate.z = world.p.z;
  world.p.x = gate.center;
  world.step(LEVEL, STEP);
  stepFor(world, 150, SPREAD);
}

function coverShot(world) {
  world.start();
  clearNextGate(world);
  clearNextGate(world);
  const gate = world.gates()[world.p.gateIndex];
  world.p.span = 0.38;
  world.p.leftSpan = 0.38;
  world.p.rightSpan = 0.38;
  world.p.altitude = 1840;
  world.p.speed = 151;
  world.p.heading = 274;
  world.p.throttle = 0.92;
  world.p.fuel = 64;
  world.p.score = 1488;
  world.p.damage['left wing'] = 8;
  gate.z = world.p.z + 140;
  world.p.x = gate.center;
  return 'cover';
}

function debriefShot(world) {
  world.start();
  for (let gate = 0;
    gate < world.gates().length;
    gate += 1) {
    clearNextGate(world);
  }
  world.p.span = 1;
  world.p.speed = 60;
  world.p.heading = 274;
  world.p.x = 640;
  world.p.roll = 0;
  world.p.gear = true;
  world.p.z = world.gates().length * 780 + 5;
  world.step(SPREAD, STEP);
  // The debrief presentation fixture shows the damage pose at a readable scale.
  world.p.damage['left wing'] = 62;
  return 'debrief-win';
}

export function stageShot(name, world, career) {
  career.run = 18;
  career.selectedRig = 0;
  if (name === 'cover') return coverShot(world);
  if (name === 'cockpit') {
    world.start();
    world.p.span = 0.58;
    world.p.altitude = 1180;
    world.p.speed = 121;
    world.p.heading = 268;
    world.p.gateIndex = 2;
    world.p.throttle = 0.7;
    world.gates()[2].z = world.p.z + 310;
    return 'cockpit';
  }
  if (name === 'hangar') {
    world.start();
    world.setMode('hangar');
    return 'hangar';
  }
  return debriefShot(world);
}
