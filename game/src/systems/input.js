const held=new Set(),pressed=new Set();
let clicks=[];
export function createInput(canvas){window.addEventListener('keydown', e=>{if(!held.has(e.code))pressed.add(e.code);
    held.add(e.code);
    if(['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code))e.preventDefault();
    });
  window.addEventListener('keyup', e=>held.delete(e.code));
  window.addEventListener('blur', ()=>held.clear());
  canvas.addEventListener('pointerdown', e=>{canvas.setPointerCapture(e.pointerId);
    clicks.push({x:e.offsetX, y:e.offsetY, button:e.button});
    });
  return {held, consume(){const c=clicks;
      clicks=[];
      return c;
      }, takePressed(){const p=new Set(pressed);
      pressed.clear();
      return p;
      }, pointer(e){return e;
      }};
  }
export function flightInput(i){return {fold:i.held.has('ShiftLeft')||i.held.has('ShiftRight')||i.held.has('Space'), power:(i.held.has('KeyW')?1:0)-(i.held.has('KeyS')?1:0), pitch:(i.held.has('ArrowDown')?1:0)-(i.held.has('ArrowUp')?1:0), roll:(i.held.has('KeyD')||i.held.has('ArrowRight')?1:0)-(i.held.has('KeyA')||i.held.has('ArrowLeft')?1:0), rudder:(i.held.has('KeyE')?1:0)-(i.held.has('KeyQ')?1:0)};
  }
