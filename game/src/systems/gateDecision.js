export function createGateDecision(){return {open:false, choice:'', gate:0, early:{fuel:.2, score:90}, late:{fuel:1.0, score:210}};
  }
export function offerDecision(state, gate, distance){if(gate&&distance<380&&distance>250&&!gate.passed&&!state.choice){state.open=true;
    state.gate=gate.index;
    }if(distance>380||!gate)state.open=false;
  }
export function chooseDecision(state, choice, plane){if(!state.open)return false;
  state.choice=choice;
  state.open=false;
  if(choice==='early'){plane.fuel=Math.max(0, plane.fuel-state.early.fuel);
    plane.score+=state.early.score;
    }else{plane.fuel=Math.max(0, plane.fuel-state.late.fuel);
    plane.score+=state.late.score;
    }return true;
  }
export function resetDecision(state){state.open=false;
  state.choice='';
  state.gate=0;
  }
