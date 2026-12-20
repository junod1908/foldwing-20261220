import {C} from '../data/palette.js';
import {rect, poly} from './drawing.js';
export function drawSky(c){const g=c.createLinearGradient(0, 0, 0, 400);
  g.addColorStop(0, '#76d2d4');
  g.addColorStop(1, '#d7efdc');
  rect(c, 0, 0, 1280, 720, g);
  c.fillStyle='#f7da9c';
  c.beginPath();
  c.arc(1065, 112, 48, 0, Math.PI*2);
  c.fill();
  poly(c, [[0, 470], [180, 340], [340, 455], [510, 335], [710, 450], [920, 320], [1110, 446], [1280, 345], [1280, 720], [0, 720]], '#bd7650');
  poly(c, [[0, 560], [210, 420], [390, 538], [590, 395], [790, 540], [1000, 405], [1180, 520], [1280, 445], [1280, 720], [0, 720]], '#824233');
  }
