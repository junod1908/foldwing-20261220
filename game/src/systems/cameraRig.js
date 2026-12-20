export function chaseFrame(p){return {x:640+Math.max(-32, Math.min(32, p.roll*26)), y:440+Math.max(-24, Math.min(24, (p.altitude-1700)*-.018)), bank:Math.max(-.16, Math.min(.16, p.roll*.08))};
  }
export function cockpitFrame(p){return {pitch:Math.max(-1, Math.min(1, p.pitch)), bank:Math.max(-1, Math.min(1, p.roll)), horizon:Math.max(-42, Math.min(42, p.pitch*38+p.roll*12))};
  }
