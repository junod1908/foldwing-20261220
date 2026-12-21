import {C} from '../data/palette.js';
import {poly, rect, line} from './drawing.js';
export function drawCanyon(c, phase=0){const g=c.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, C.sky);
  g.addColorStop(.66, C.sky2);
  g.addColorStop(1, '#f0c889');
  rect(c, 0, 0, 1280, 720, g);
  poly(c, [[0, 210], [140, 170], [290, 232], [430, 160], [600, 220], [760, 140], [930, 215], [1090, 165], [1280, 205], [1280, 720], [0, 720]], '#cb8660');
  poly(c, [[0, 300], [130, 240], [248, 310], [366, 220], [482, 320], [600, 245], [746, 314], [890, 227], [1020, 320], [1150, 230], [1280, 285], [1280, 720], [0, 720]], C.rust);
  poly(c, [[0, 445], [120, 350], [250, 440], [370, 316], [510, 465], [632, 350], [790, 430], [935, 310], [1090, 447], [1190, 340], [1280, 425], [1280, 720], [0, 720]], C.rust2);
  rect(c, 0, 560, 1280, 160, '#bb774e');
  for(let i=0;
  i<10;
  i++){const x=((i*173+phase*26)%1500)-100;
    line(c, x, 510, x-90, 650, '#e4aa6d', 3);
    }
  }
export function drawGate(c, x, y, w, depth = 0, shape = {}) {
  const pillar = Math.max(26, w * 0.16);
  const h = Math.max(100, w * 0.63);
  const top = y - h * 0.28;
  const lintelDepth = Math.max(12, (shape.lintel || w * 0.16) * 0.38);
  const openingTop = top + lintelDepth;
  const openingBottom = y + h;
  const left = x - w / 2;
  const right = x + w / 2;
  const stoneColors = {
    'white stone': ['#d5b38a', '#9b7357'],
    'blue iron': ['#ad8a70', '#65534b'],
    'black iron': ['#a36c52', '#603c35'],
    'riverstone': ['#c18763', '#745345'],
  };
  const [lightStone, darkStone] = stoneColors[shape.stone] || ['#c57b52', '#984c37'];
  const texture = depth ? '#a45b3e' : lightStone;

  // Recessed stone aperture gives the arch a readable ring silhouette.
  rect(c, left + pillar, openingTop, w - pillar * 2, openingBottom - openingTop, '#243c3a');
  poly(c, [
    [left, openingBottom], [left + pillar * 0.18, top + 18],
    [left + pillar * 0.57, top], [left + pillar, openingTop],
    [left + pillar * 1.08, openingBottom],
  ], lightStone);
  poly(c, [
    [right - pillar, openingTop], [right - pillar * 0.57, top],
    [right - pillar * 0.18, top + 18], [right, openingBottom],
    [right - pillar * 1.08, openingBottom],
  ], darkStone);
  poly(c, [
    [left + pillar * 0.18, top + 18], [left + pillar * 0.57, top],
    [right - pillar * 0.57, top], [right - pillar * 0.18, top + 18],
    [right - pillar * 0.32, openingTop + 3], [left + pillar * 0.32, openingTop + 3],
  ], '#e0a36b');
  poly(c, [
    [left + pillar * 0.6, top + 5], [right - pillar * 0.6, top + 5],
    [right - pillar * 0.62, top + 18], [left + pillar * 0.62, top + 18],
  ], '#f0c18a');
  rect(c, left + pillar * 0.88, openingBottom - 22, w - pillar * 1.76, 22, '#71392f');
  // Chisel seams and side faces make the pillars read as blocks of stone.
  line(c, left + pillar * 0.32, top + 38, left + pillar * 0.68, top + 42, texture, Math.max(2, w * 0.012));
  line(c, left + pillar * 0.24, top + h * 0.46, left + pillar * 0.72, top + h * 0.47, texture, Math.max(2, w * 0.01));
  line(c, right - pillar * 0.72, top + h * 0.58, right - pillar * 0.24, top + h * 0.56, '#d18a5c', Math.max(2, w * 0.01));
  line(c, left + pillar, top + 14, left + pillar, openingBottom - 4, '#e5a471', Math.max(2, w * 0.018));
}

export function drawStoneRing(c, x, y, radius = 110, scaleY = 0.82) {
  c.save();
  c.translate(x, y);
  c.scale(1, scaleY);
  const segments = 12;
  for (let i = 0; i < segments; i += 1) {
    const start = -Math.PI / 2 + i * (Math.PI * 2 / segments) + 0.035;
    const end = -Math.PI / 2 + (i + 1) * (Math.PI * 2 / segments) - 0.055;
    c.beginPath(); c.arc(0, 0, radius + 7, start, end);
    c.strokeStyle = '#392d2b'; c.lineWidth = 38; c.lineCap = 'butt'; c.stroke();
    c.beginPath(); c.arc(0, 0, radius, start, end);
    c.strokeStyle = i % 3 === 0 ? '#e4bd83' : i % 3 === 1 ? '#bd875f' : '#8c5d4d';
    c.lineWidth = 30; c.stroke();
    c.beginPath(); c.arc(0, 0, radius - 13, start, end);
    c.strokeStyle = 'rgba(255, 218, 158, 0.72)'; c.lineWidth = 4; c.stroke();
  }
  c.beginPath(); c.arc(0, 0, radius - 20, 0, Math.PI * 2);
  c.strokeStyle = 'rgba(28, 44, 45, 0.82)'; c.lineWidth = 9; c.stroke();
  c.restore();
}
export function drawMesa(c){poly(c, [[0, 470], [170, 410], [380, 430], [520, 380], [760, 420], [920, 375], [1110, 420], [1280, 390], [1280, 720], [0, 720]], '#a85339');
  rect(c, 375, 442, 530, 12, '#ffe4a0');
  rect(c, 438, 455, 404, 145, '#d9a66c');
  for(let x=470;
  x<820;
  x+=80)rect(c, x, 460, 3, 40, '#fff1bd');
  }

export function drawRisingWall(c, distance, wallHeight = 132){const rise=Math.max(0, 1-distance/190);
  const crest=525-rise*wallHeight;
  poly(c, [[0, 610], [170, crest+20], [330, crest], [510, crest+18], [680, crest-8], [850, crest+15], [1040, crest-4], [1280, crest+22], [1280, 720], [0, 720]], '#75372f');
  poly(c, [[0, 610], [170, crest+20], [330, crest], [510, crest+18], [680, crest-8], [850, crest+15], [1040, crest-4], [1280, crest+22], [1280, crest+37], [1040, crest+19], [850, crest+30], [680, crest+8], [510, crest+35], [330, crest+17], [170, crest+37], [0, 625]], '#c77b50');
  } 
