// Defer native presentation until the previous modal is actually dismissed.
// Completion is one-shot, including repeated native dismissal notifications.
export function dismissalCoordinator(){
 let pending:(()=>void)|null=null;
 return {
  begin(task:()=>void){if(pending)return false;pending=task;return true;},
  finish(){const task=pending;pending=null;task?.();},
 };
}
