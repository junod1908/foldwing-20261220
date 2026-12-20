import { RUNS } from '../data/campaign.js';

export function runPhysics(runIndex) {
  const run = RUNS[runIndex];
  const gateNarrowing = run.gatespec.reduce((total, gate) => total + (268 - gate.width), 0)
    / run.gatespec.length;
  const wallLoad = run.wall.height / 132;
  const crosswindLoad = run.wind.strength / 10;
  const missionMass = 1 + runIndex * 0.006 + gateNarrowing * 0.0002;
  const dragScale = 1 + runIndex * 0.004 + crosswindLoad * 0.012;
  const liftScale = (1 / missionMass) * (1 + run.wall.crest * 0.018);
  const stallScale = 1 + runIndex * 0.0025 + wallLoad * 0.003;
  const rollScale = 1 - runIndex * 0.003 - crosswindLoad * 0.004;

  return {
    missionMass,
    dragScale,
    liftScale,
    stallScale,
    rollScale,
    gateNarrowing,
    wallLoad,
    crosswindLoad,
    wallDistance: run.wall.distance,
    wallHeight: run.wall.height,
  };
}
