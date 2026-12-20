export function landingQuality(p, runway){const cross=Math.abs(((p.heading-runway.heading+540)%360)-180), sink=Math.max(0, -p.verticalSpeed), span=Math.abs(1-p.span);
  return Math.max(0, 100-Math.abs(p.x-runway.x)*.16-cross*1.2-sink*2.5-span*52-(p.speed-62)*.22);
  }
export function canLand(p){return p.gear&&p.span>.94&&p.speed<82&&p.speed>34&&Math.abs(p.roll)<.35;
  }
