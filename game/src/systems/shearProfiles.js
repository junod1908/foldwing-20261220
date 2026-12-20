import { SHEARS } from '../data/campaign.js';

function chooseSegment(profile, distance) {
  const segment = profile.segments.find((part) => distance >= part.start && distance < part.end);
  return segment || profile.segments[profile.segments.length - 1];
}

export function profileFor(index, run = null) {
  const base = SHEARS[index % SHEARS.length];
  if (!run) return base;
  return {
    ...base,
    runName: run.name,
    courseWind: run.wind,
    courseSegments: base.segments.map((segment) => ({
      ...segment,
      heading: (segment.heading + run.wind.heading) / 2,
      strength: segment.strength + run.wind.strength,
      pulse: segment.pulse + run.wind.gust,
    })),
  };
}

export function shearAt(profile, time, heading, distance = 0) {
  const segments = profile.courseSegments || profile.segments;
  const segment = chooseSegment({ ...profile, segments }, distance);
  const direction = (segment.heading - heading) * Math.PI / 180;
  const crosswind = Math.sin(direction) * segment.strength;
  const headwind = Math.cos(direction) * segment.strength;
  const pulse = Math.sin(time * 1.7 + profile.phase) * segment.pulse;
  const turbulence = Math.sin(time * 4.3 + segment.start * 0.01) * segment.turbulence;
  const breathing = Math.sin(time * 0.61 + profile.phase) * profile.gust * 0.3;
  return {
    crosswind: crosswind + pulse + turbulence,
    headwind,
    vertical: pulse * 0.35 + breathing,
    segment,
  };
}
