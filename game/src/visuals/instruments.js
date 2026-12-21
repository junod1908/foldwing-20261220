import {C} from '../data/palette.js';
import {text, line, rect} from './drawing.js';
export function gauge(c, x, y, r, label, value, unit, angle=0){c.fillStyle='#10252cf5';
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI*2);
  c.fill();
  c.strokeStyle='#739b8f';
  c.lineWidth=3;
  c.stroke();
  for(let i=0;
  i<9;
  i++){const a=Math.PI*.75+i*Math.PI*1.5/8;
    c.strokeStyle='#bdd7c5';
    c.lineWidth=2;
    c.beginPath();
    c.moveTo(x+Math.cos(a)*(r-8), y+Math.sin(a)*(r-8));
    c.lineTo(x+Math.cos(a)*(r-13), y+Math.sin(a)*(r-13));
    c.stroke();
    }const a=-Math.PI*.75+angle*Math.PI*1.5;
  line(c, x, y, x+Math.cos(a)*(r-16), y+Math.sin(a)*(r-16), C.gold, 3);
  // Offset readouts into an opaque badge so needles never cut through digits.
  rect(c, x-r*.72, y-r*.1, r*.7, 31, '#10252cf5');
  text(c, String(value), x-r*.37, y+5, 15, C.white, 'center');
  text(c, unit, x-r*.37, y+17, 8, '#c8d8d0', 'center', 500);
  text(c, label, x, y+r+17, 12, '#f1e5c9', 'center');
  }
export function bar(c, x, y, w, value, color, label){rect(c, x, y, w, 12, '#243e3e');
  rect(c, x, y, w*Math.max(0, Math.min(1, value)), 12, color);
  text(c, label, x, y-7, 12, C.muted);
  }
export function numberTape(c, x, y, label, value, unit){text(c, label, x, y, 13, C.muted);
  text(c, String(Math.round(value)), x, y+38, 35, C.white);
  text(c, unit, x, y+56, 11, C.gold);
  }

export function artificialHorizon(c, x, y, radius, pitch, bank) {
  c.save();
  c.beginPath();
  c.arc(x, y, radius, 0, Math.PI * 2);
  c.clip();
  c.translate(x, y);
  c.rotate(-bank * 0.55);
  const offset = Math.max(-24, Math.min(24, pitch * 24));
  rect(c, -radius, -radius - offset, radius * 2, radius + offset, '#5eb7c1');
  rect(c, -radius, -offset, radius * 2, radius + offset, '#a95d3f');
  line(c, -radius, -offset, radius, -offset, C.cream, 3);
  line(c, -24, 0, -7, 0, C.gold, 3);
  line(c, 7, 0, 24, 0, C.gold, 3);
  c.restore();
  c.strokeStyle = '#10252c';
  c.lineWidth = 6;
  c.beginPath();
  c.arc(x, y, radius, 0, Math.PI * 2);
  c.stroke();
  text(c, 'ATTITUDE', x, y + radius + 17, 12, '#f1e5c9', 'center');
}
