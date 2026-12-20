import {wingParams} from './spanPhysics.js';
import { runPhysics } from './runPhysics.js';
export function stallState(plane){const p=wingParams(plane.span, plane.rig, plane.trim, plane.damage);
  const runScale=runPhysics(plane.run || 0).stallScale;
  return {speed:p.stall*runScale, active:plane.speed<p.stall, margin:plane.speed-p.stall};
  }
export function stallDrop(plane, dt){const s=stallState(plane);
  if(s.active){plane.pitch=Math.min(0.8, plane.pitch+dt*0.9);
    plane.altitude-=dt*(15+(s.speed-plane.speed)*1.3);
    }else plane.pitch*=Math.max(0, 1-dt*1.8);
  return s;
  }
