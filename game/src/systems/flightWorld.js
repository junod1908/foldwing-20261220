import { RUNS } from '../data/campaign.js';
import { makeGates, gateResult } from './gateCollision.js';
import { makeGoals } from './missionGoals.js';
import { profileFor } from './shearProfiles.js';
import { advanceFlight } from '../physics/flightDynamics.js';
import { climbMargin } from '../physics/spanPhysics.js';
import { canLand, landingQuality } from '../physics/landingModel.js';
import { applyDamage } from './damageModel.js';
import { burnFuel } from './fuelManagement.js';
import { gatePoints, landingBonus } from './scoreModel.js';
import { createGateDecision, offerDecision, chooseDecision, resetDecision } from './gateDecision.js';
import { failureDetails } from '../data/failures.js';
import { evaluateFeats } from '../data/feats.js';

export function createFlightWorld(career, recorder) {
  const plane = {};
  let run = RUNS[career.run];
  let gates = makeGates(run);
  let goals = makeGoals(run);
  let decision = createGateDecision();
  let wallDistance = null;
  let mode = 'hangar';
  let radio = 'Mara: fold at the red flags; spread after the stone.';
  let lastEvent = '';
  let runFeats = new Set();
  let cuedGate = 0;

  function awardFeats(event, details = {}) {
    const candidates = evaluateFeats({
      event,
      plane,
      gate: plane.gateIndex,
      gateCount: gates.length,
      ...details,
    });
    for (const feat of candidates) {
      if (runFeats.has(feat.id)) continue;
      runFeats.add(feat.id);
      career.feats.push({ run: career.run + 1, ...feat });
      plane.score += feat.points;
      recorder.add(plane.elapsed, `FEAT · ${feat.name} +${feat.points}`, 'system', feat);
    }
  }

  function start() {
    mode = 'flight';
    run = RUNS[career.run];
    gates = makeGates(run);
    goals = makeGoals(run);
    resetDecision(decision);
    runFeats = new Set();
    cuedGate = 0;
    wallDistance = null;

    Object.assign(plane, {
      x: 640,
      y: 420,
      z: 0,
      altitude: 1840,
      speed: 92,
      heading: 274,
      roll: 0,
      pitch: 0,
      throttle: 0.47,
      span: 0.72,
      leftSpan: 0.72,
      rightSpan: 0.72,
      fuel: 100,
      damage: {
        'left wing': 0,
        'right wing': 0,
        tail: 0,
        engine: 0,
        gear: 0,
        fuselage: 0,
      },
      rig: career.selectedRig,
      trim: career.trim || 0,
      gear: false,
      verticalSpeed: 0,
      elapsed: 0,
      score: 0,
      gateIndex: 0,
      run: career.run,
      shake: 0,
      stallTimer: 0,
      overspeedTimer: 0,
    });

    return plane;
  }

  function end(won, reason) {
    mode = won ? 'debrief-win' : 'debrief-lose';
    lastEvent = reason;
    if (won) goals[1].done = Object.values(plane.damage).every((value) => value < 1);
    radio = won
      ? 'Crew: wheels down. Full span. Home safe.'
      : `Nell: ${reason.toLowerCase()}. We lost the line.`;
    const failure = failureDetails(reason);
    recorder.add(plane.elapsed || 0, reason, won ? 'win' : 'failure', {
      failure: failure.id,
      guidance: failure.guidance,
      run: run.name,
    });
  }

  function passGate(gate) {
    const hit = gateResult(gate, plane);
    if (!hit.ok) {
      applyDamage(plane, 'fuselage', 18);
      applyDamage(plane, plane.roll < 0 ? 'right wing' : 'left wing', 34);
      if (plane.speed > 125) applyDamage(plane, 'tail', 12);
      plane.shake = 0.9;
      end(false, 'WINGTIP STRIKE');
      return false;
    }

    gate.passed = true;
    plane.gateIndex += 1;
    wallDistance = run.wall.distance;
    plane.score += gatePoints(hit.clearance);
    goals[0].done = plane.gateIndex;
    recorder.add(plane.elapsed, `GATE ${gate.index} CLEARED · ${Math.round(hit.clearance)} FT SPARE`, 'gatePass', {
      clearance: hit.clearance,
      width: gate.width,
      stone: gate.stone,
    });
    awardFeats('gatePass', { clearance: hit.clearance, lateral: Math.abs(plane.x - gate.center) });
    radio = run.radio[(gate.index - 1) % run.radio.length];
    cuedGate = 0;
    resetDecision(decision);
    return true;
  }

  function updateStall(stall, dt) {
    if (!stall.active) {
      plane.stallTimer = 0;
      return;
    }

    plane.stallTimer += dt;
    if (plane.stallTimer > 2.4) {
      applyDamage(plane, 'fuselage', 7 * dt);
      plane.shake = Math.max(plane.shake, 0.2);
    }
  }

  function updateOverspeed(dt) {
    if (plane.speed > 165 && plane.span < 0.42) {
      plane.overspeedTimer += dt;
      plane.shake = Math.max(plane.shake, 0.16);
      if (plane.overspeedTimer > 1.2) applyDamage(plane, 'tail', 8 * dt);
    } else {
      plane.overspeedTimer = 0;
    }
  }

  function updateWall(dt) {
    if (wallDistance === null) return true;
    wallDistance -= plane.speed * dt;
    if (wallDistance > 0) return true;

    wallDistance = null;
    const margin = climbMargin(plane.span, plane.speed, plane.rig, plane.trim, plane.damage)
      - run.wall.height * 0.12;
    if (margin < 0) {
      applyDamage(plane, 'fuselage', 24);
      plane.shake = 0.65;
      end(false, 'FOLDED STALL');
      return false;
    }

    recorder.add(plane.elapsed, 'RISING WALL CLEARED · SPREAD CLIMB', 'climb', {
      span: plane.span,
      speed: plane.speed,
      height: run.wall.height,
    });
    awardFeats('climb');
    return true;
  }

  function step(controls, dt) {
    if (mode !== 'flight') return;

    const profile = profileFor((run.shear + career.shearOffset) % 6, run);
    const result = advanceFlight(plane, controls, profile, dt);
    plane.verticalSpeed = result.params.lift * plane.speed - 56 + controls.pitch * 42;
    plane.x += Math.sin((plane.heading - 270) * Math.PI / 180) * plane.speed * dt * 0.32;
    plane.y -= plane.verticalSpeed * dt * 0.18;

    burnFuel(plane, dt, controls.pitch);
    if (plane.fuel <= 0) {
      applyDamage(plane, 'engine', 38);
      end(false, 'FUEL EMPTY');
      return;
    }

    updateStall(result.stall, dt);
    updateOverspeed(dt);

    const gate = gates[plane.gateIndex];
    if (gate) {
      offerDecision(decision, gate, gate.z - plane.z);
      if (cuedGate !== gate.index && gate.z - plane.z < 420) {
        cuedGate = gate.index;
        radio = gate.call;
        recorder.add(plane.elapsed, `APPROACH · ${gate.stone.toUpperCase()} · ${gate.width} FT`, 'gateApproach', {
          gate: gate.index,
          entrySpeed: gate.entrySpeed,
          foldTarget: gate.foldTarget,
        });
      }
    }
    if (gate && plane.z >= gate.z - 20 && !gate.passed && !passGate(gate)) return;
    if (!updateWall(dt)) return;

    plane.z += plane.speed * dt;
    for (const nextGate of gates) {
      if (!nextGate.passed) nextGate.z -= plane.speed * dt;
    }

    if (plane.altitude < 0) {
      applyDamage(plane, 'gear', 50);
      end(false, 'MESA IMPACT');
      return;
    }

    if (plane.gear && plane.gateIndex >= gates.length
      && plane.z > gates.length * 780 && canLand(plane)) {
      const quality = landingQuality(plane, { x: 640, heading: 274 });
      plane.landingQuality = quality;
      plane.score += landingBonus(quality);
      goals[2].done = true;
      awardFeats('landing');
      recorder.add(plane.elapsed, `MESA LANDING · QUALITY ${Math.round(quality)}`, 'landing', { quality });
      end(true, 'MESA LANDING');
    }
  }

  function decide(choice) {
    return chooseDecision(decision, choice, plane);
  }

  function damage(part, amount) {
    applyDamage(plane, part, amount);
    recorder.add(plane.elapsed, `${part.toUpperCase()} +${amount}%`, 'damage', { part, amount });
  }

  function setMode(nextMode) {
    mode = nextMode;
  }

  return {
    p: plane,
    start,
    step,
    damage,
    get mode() { return mode; },
    setMode,
    run: () => run,
    gates: () => gates,
    goals: () => goals,
    decision: () => decision,
    decide,
    profile: () => profileFor((run.shear + career.shearOffset) % 6, run),
    radio: () => radio,
    event: () => lastEvent,
    end,
    career,
    recorder,
    wallDistance: () => wallDistance,
  };
}
