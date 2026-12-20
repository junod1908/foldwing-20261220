import { RUN_COUNT, SHEAR_COUNT, RIG_COUNT, TRIM_COUNT, FLIGHT_COUNT } from '../data/parts.js';
import { wingtipClearance, climbMargin, flightSignature } from '../physics/spanPhysics.js';

export function validateFlight() {
  const signatures = new Set();
  for (let run = 0; run < RUN_COUNT; run += 1) {
    for (let shear = 0; shear < SHEAR_COUNT; shear += 1) {
      for (let rig = 0; rig < RIG_COUNT; rig += 1) {
        for (let trim = 0; trim < TRIM_COUNT; trim += 1) {
          signatures.add(flightSignature(run, shear, rig, trim));
        }
      }
    }
  }

  const wideGateClearance = wingtipClearance(1, 268, 0);
  const foldedGateClearance = wingtipClearance(0.38, 268, 0);
  const foldedClimbMargin = climbMargin(0.18, 80, 0);
  const spreadClimbMargin = climbMargin(0.96, 80, 0);
  const checks = {
    scale: signatures.size === FLIGHT_COUNT && FLIGHT_COUNT === 1920,
    gateFolded: foldedGateClearance > 0,
    gateSpread: wideGateClearance < 0,
    climbFolded: foldedClimbMargin < 0,
    climbSpread: spreadClimbMargin > 0,
  };

  return {
    ok: Object.values(checks).every(Boolean),
    runs: RUN_COUNT,
    shears: SHEAR_COUNT,
    rigs: RIG_COUNT,
    trims: TRIM_COUNT,
    flights: signatures.size,
    wideGateClearance,
    foldedGateClearance,
    foldedClimbMargin,
    spreadClimbMargin,
    checks,
  };
}
