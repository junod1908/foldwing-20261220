import { WING_RIGS } from '../data/wingRigs.js';
import { wingParams } from './spanPhysics.js';
import { runPhysics } from './runPhysics.js';
import { stallDrop } from './stallModel.js';
import { handlingFactor } from '../systems/damageModel.js';
import { shearAt } from '../systems/shearProfiles.js';

export function advanceFlight(plane, controls, shear, dt) {
  const rig = WING_RIGS[plane.rig];
  plane.leftSpan ??= plane.span;
  plane.rightSpan ??= plane.span;
  const leftDamage = plane.damage['left wing'] || 0;
  const rightDamage = plane.damage['right wing'] || 0;
  const direction = controls.fold ? -1 : 1;
  const leftRate = controls.fold ? 0.72 * (1 + leftDamage / 180) : 0.54 * (1 - leftDamage / 220);
  const rightRate = controls.fold ? 0.72 * (1 + rightDamage / 180) : 0.54 * (1 - rightDamage / 220);
  plane.leftSpan = Math.max(rig.min, Math.min(rig.max, plane.leftSpan + direction * dt * leftRate));
  plane.rightSpan = Math.max(rig.min, Math.min(rig.max, plane.rightSpan + direction * dt * rightRate));
  plane.span = (plane.leftSpan + plane.rightSpan) / 2;

  const wing = wingParams(plane.span, plane.rig, plane.trim, plane.damage);
  const mission = runPhysics(plane.run || 0);
  const wind = shearAt(shear, plane.elapsed, plane.heading, plane.z);
  plane.throttle = Math.max(0, Math.min(1, plane.throttle + controls.power * dt * 0.55));

  const targetSpeed = 38
    + plane.throttle * 148 * handlingFactor(plane)
    - wing.drag * mission.dragScale * 17
    - Math.max(0, wind.headwind) * 0.12;
  plane.speed += (targetSpeed - plane.speed) * dt * 0.42;
  plane.roll = Math.max(-1, Math.min(1, plane.roll + controls.roll * dt * 2.3 * wing.roll * mission.rollScale));
  plane.heading = (plane.heading + plane.roll * 42 * dt + controls.rudder * 28 * dt
    + wind.crosswind * 0.035 * dt + 360) % 360;
  plane.altitude += (plane.speed * wing.lift * mission.liftScale / mission.missionMass - 56) * dt
    + controls.pitch * 42 * dt
    + wind.vertical * dt;
  plane.speed = Math.max(0, plane.speed - wind.headwind * dt * 0.025);
  plane.elapsed += dt;

  const stall = stallDrop(plane, dt);
  return { stall, params: wing };
}
