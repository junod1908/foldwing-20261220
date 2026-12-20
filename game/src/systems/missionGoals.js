export function makeGoals(run){return [{id:'gates', label:`PASS ${run.gates} STONE GATES`, done:0, total:run.gates}, {id:'airframe', label:'KEEP AIRFRAME INTACT', done:false, total:true}, {id:'mesa', label:'LAND FULL SPAN ON MESA', done:false, total:true}];
  }
export function completeGoal(goals, id, value=true){const g=goals.find(x=>x.id===id);
  if(g)g.done=value;
  }
export function goalsComplete(g){return g.every(x=>x.done===true||x.done===x.total);
  }
