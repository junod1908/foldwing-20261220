import { WING_RIGS } from '../data/wingRigs.js';
import { SHEARS } from '../data/campaign.js';
import { runPhysics } from './runPhysics.js';
import { TRIMS } from '../data/campaign.js';

export function wingParams(span, rigIndex = 0, trim = 0, damage = {}) {
  const rig = WING_RIGS[rigIndex];
  const payload = TRIMS[trim];
  const actualSpan = Math.max(rig.min, Math.min(rig.max, span));
  const leftDamage = damage['left wing'] || damage.leftWing || 0;
  const rightDamage = damage['right wing'] || damage.rightWing || 0;
  const asymmetry = leftDamage - rightDamage;
  const wingDamage = leftDamage + rightDamage;

  const lower = rig.curve.findLast((point) => point.span <= actualSpan) || rig.curve[0];
  const upper = rig.curve.find((point) => point.span >= actualSpan) || rig.curve[rig.curve.length - 1];
  const blend = upper.span === lower.span ? 0 : (actualSpan - lower.span) / (upper.span - lower.span);
  const interpolate = (field) => lower[field] + (upper[field] - lower[field]) * blend;
  const lift = interpolate('lift') / payload.mass
    * (1 - 0.52 * wingDamage / 200)
    * (1 - 0.08 * Math.abs(asymmetry) / 100);
  const drag = interpolate('drag') * payload.drag * (1 + 0.002 * wingDamage);
  const stall = interpolate('stall') * Math.sqrt(payload.mass);
  const roll = (0.42 + 0.95 * (1 - actualSpan)) * Math.max(0.35, 1 - Math.abs(asymmetry) / 140);

  return { span: actualSpan, lift, drag, stall, roll, asymmetry };
}

export function wingtipClearance(span, gateWidth, rigIndex = 0) {
  const foldedWingWidth = (1 - span) * 18;
  const spanWidth = 178 * span;
  const rigOffset = rigIndex === 4 ? 10 : 0;
  return gateWidth - 96 - spanWidth - foldedWingWidth - rigOffset;
}

export function climbMargin(span, speed, rigIndex = 0, trim = 0, damage = {}) {
  const wing = wingParams(span, rigIndex, trim, damage);
  return speed * wing.lift - wing.stall * 0.82 - 22;
}

export function flightSignature(run, shear, rig, trim) {
  const wing = wingParams(0.63, rig, trim);
  const mission = runPhysics(run);
  const shearProfile = SHEARS[shear];

  return [
    wing.lift.toFixed(4),
    wing.drag.toFixed(4),
    wing.stall.toFixed(2),
    wing.roll.toFixed(4),
    mission.missionMass.toFixed(3),
    mission.dragScale.toFixed(3),
    mission.liftScale.toFixed(4),
    mission.stallScale.toFixed(4),
    mission.rollScale.toFixed(3),
    shearProfile.gust.toFixed(1),
    shearProfile.phase.toFixed(2),
  ].join(':');
}
