"use strict";
// Single-flight Downloads refresh. Visibility and mutations invalidate older
// reads; timers are scheduled only after settlement. No provider calls here.
(function (root) {
  function createDownloadRefresh({load, accept, reject, busy, visible,
                                  setTimer=setTimeout, clearTimer=clearTimeout}) {
    let timer=null, running=false, queued=false, mutating=false, closed=false;
    let generation=0, failures=0;
    function clear() {
      if (timer!==null) {clearTimer(timer);timer=null;}
    }
    function schedule() {
      clear();
      if(closed||running||mutating||!visible())return;
      const delay=Math.min(120000,15000*2**Math.min(failures,3));
      timer=setTimer(()=>{timer=null;void request();},delay);
    }
    async function request() {
      if(closed||!visible())return false;
      clear();
      if(running||mutating){queued=true;return false;}
      running=true;queued=false;busy(true);
      const stamp=generation;
      const current=()=>!closed&&visible()&&!mutating&&stamp===generation;
      try {
        const result=await load();
        if(!current())return false;
        failures=0;
        // Apply the list before the independent connection/status check finishes.
        await accept(result);
        return current();
      } catch(error) {
        if(current()){failures++;reject(error);}
        return false;
      } finally {
        running=false;
        busy(mutating);
        if(!closed&&!mutating&&visible()){
          if(queued){queued=false;void request();}
          else schedule();
        }
      }
    }
    function visibilityChanged(){
      generation++;clear();queued=false;
      if(visible())void request();
    }
    function beginMutation(){
      if(closed||mutating||!visible())return null;
      generation++;clear();queued=false;mutating=true;busy(true);
      let ended=false;
      return ()=>{
        if(ended)return;
        ended=true;mutating=false;busy(running);
        if(!closed&&visible())void request();
      };
    }
    function close() {
      closed=true;generation++;clear();queued=false;
    }
    return {request,visibilityChanged,beginMutation,close};
  }
  if(typeof module!=="undefined"&&module.exports)module.exports={createDownloadRefresh};
  else root.createDownloadRefresh=createDownloadRefresh;
})(globalThis);
