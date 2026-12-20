import { wingtipClearance } from '../physics/spanPhysics.js';

export function makeGates(run) {
  return run.gatespec.map((spec, index) => ({
    index: index + 1,
    z: 640 + index * 780,
    width: spec.width,
    height: spec.height,
    lintel: spec.lintel,
    stone: spec.stone,
    call: spec.call,
    entrySpeed: spec.entrySpeed,
    foldTarget: spec.foldTarget,
    center: 640 + spec.offset,
    passed: false,
  }));
}

export function gateResult(gate, plane) {
  const widestSpan = Math.max(plane.leftSpan || plane.span, plane.rightSpan || plane.span);
  const centeredClearance = wingtipClearance(widestSpan, gate.width, plane.rig);
  const lateralPenalty = Math.abs(plane.x - gate.center) * 2;
  const clearance = centeredClearance - lateralPenalty;
  return clearance >= 0
    ? { ok: true, clearance }
    : { ok: false, clearance, reason: 'WINGTIP STRIKE' };
}
