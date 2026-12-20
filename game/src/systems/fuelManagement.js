export function burnFuel(p, dt, climb=0){const rate=.15+p.throttle*.18+p.span*.12+Math.max(0, climb)*.12;
  p.fuel=Math.max(0, p.fuel-rate*dt);
  return rate;
  }
export function fuelReserve(p){return p.fuel<18?'RESERVE':p.fuel<35?'LOW':'GOOD';
  }
