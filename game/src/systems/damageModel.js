import {PARTS} from '../data/parts.js';
export function freshDamage(){return Object.fromEntries(PARTS.map(x=>[x, 0]));
  }
export function applyDamage(plane, part, amount){if(!(part in plane.damage))return;
  plane.damage[part]=Math.min(100, plane.damage[part]+amount);
  if(part==='engine')plane.throttle=Math.min(plane.throttle, .72);
  if(part==='gear')plane.gear=false;
  }
export function handlingFactor(plane){const d=plane.damage;
  return Math.max(.25, 1-(d.tail*.004+d.engine*.003+d.fuselage*.002));
  }
export function damageName(plane){const top=Object.entries(plane.damage).sort((a, b)=>b[1]-a[1])[0];
  return top&&top[1]>0?`${top[0]} ${Math.round(top[1])}%`:'AIRFRAME CLEAR';
  }
