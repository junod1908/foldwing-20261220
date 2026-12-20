export const FEAT_DEFINITIONS = [
  {
    id: 'clean-thread',
    name: 'CLEAN THREAD',
    description: 'Clear a gate with at least 24 ft of wingtip space.',
    condition: ({ event, clearance }) => event === 'gatePass' && clearance >= 24,
    points: 90,
  },
  {
    id: 'needle-line',
    name: 'NEEDLE LINE',
    description: 'Pass a gate with less than 18 ft of spare width.',
    condition: ({ event, clearance }) => event === 'gatePass' && clearance > 0 && clearance < 18,
    points: 130,
  },
  {
    id: 'folded-arrival',
    name: 'FOLDED ARRIVAL',
    description: 'Reach a gate with both wings below 42 percent span.',
    condition: ({ event, plane }) => event === 'gatePass' && plane.span <= 0.42,
    points: 70,
  },
  {
    id: 'center-mark',
    name: 'CENTER MARK',
    description: 'Cross a gate within 8 ft of its center line.',
    condition: ({ event, lateral }) => event === 'gatePass' && lateral <= 8,
    points: 60,
  },
  {
    id: 'full-lift',
    name: 'FULL LIFT',
    description: 'Clear a rising wall with at least 90 percent span.',
    condition: ({ event, plane }) => event === 'climb' && plane.span >= 0.9,
    points: 100,
  },
  {
    id: 'power-climb',
    name: 'POWER CLIMB',
    description: 'Clear a rising wall above 110 knots.',
    condition: ({ event, plane }) => event === 'climb' && plane.speed >= 110,
    points: 80,
  },
  {
    id: 'cool-engine',
    name: 'COOL ENGINE',
    description: 'Reach the final gate with engine damage below 10 percent.',
    condition: ({ event, plane, gate, gateCount }) => event === 'gatePass'
      && gate === gateCount && plane.damage.engine < 10,
    points: 100,
  },
  {
    id: 'reserve-fuel',
    name: 'RESERVE FUEL',
    description: 'Reach the final gate with at least 25 percent fuel.',
    condition: ({ event, plane, gate, gateCount }) => event === 'gatePass'
      && gate === gateCount && plane.fuel >= 25,
    points: 90,
  },
  {
    id: 'airframe-clear',
    name: 'AIRFRAME CLEAR',
    description: 'Land with every structure part below 1 percent damage.',
    condition: ({ event, plane }) => event === 'landing'
      && Object.values(plane.damage).every((damage) => damage < 1),
    points: 160,
  },
  {
    id: 'mesa-home',
    name: 'MESA HOME',
    description: 'Touch down on Mesa 3 with full span and gear down.',
    condition: ({ event, plane }) => event === 'landing'
      && plane.span >= 0.95 && plane.gear && plane.landingQuality >= 70,
    points: 200,
  },
  {
    id: 'balanced-wing',
    name: 'BALANCED WING',
    description: 'Arrive at a gate with less than 8 points of wing damage difference.',
    condition: ({ event, plane }) => event === 'gatePass'
      && Math.abs(plane.damage['left wing'] - plane.damage['right wing']) < 8,
    points: 50,
  },
  {
    id: 'quiet-landing',
    name: 'QUIET LANDING',
    description: 'Land below 62 knots and within 4 degrees of the mesa heading.',
    condition: ({ event, plane }) => event === 'landing'
      && plane.speed < 62 && Math.abs(plane.heading - 274) < 4,
    points: 110,
  },
];

export function evaluateFeats(state) {
  return FEAT_DEFINITIONS
    .filter((feat) => feat.condition(state))
    .map(({ id, name, points }) => ({ id, name, points }));
}
