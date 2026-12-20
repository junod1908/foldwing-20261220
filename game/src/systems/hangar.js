import {WING_RIGS} from '../data/wingRigs.js';
export function freshCareer(){return {run:0, credits:420, rigs:[0], selectedRig:0, trim:0, shearOffset:0, completed:0, feats:[], records:[]};
  }
export function buyRig(career, index){const rig=WING_RIGS[index];
  if(!rig||career.rigs.includes(index)||career.credits<rig.price)return false;
  career.credits-=rig.price;
  career.rigs.push(index);
  career.selectedRig=index;
  return true;
  }
export function selectRig(career, index){if(career.rigs.includes(index)){career.selectedRig=index;
    return true;
    }return false;
  }
export function finishRun(career, stats, won){if(won){career.completed=Math.max(career.completed, career.run+1);
    career.credits+=Math.round(80+stats.score*.2);
    career.feats.push('MESA HOME');
    }career.records.unshift({run:career.run+1, won, ...stats});
  career.records.length=Math.min(8, career.records.length);
  career.run=Math.min(19, career.run+1);
  career.shearOffset=(career.shearOffset+1)%6;
  }
