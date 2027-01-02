"use strict";
// Execute the real Flask-rendered Downloads script in a controlled DOM/timer
// harness. No browser, HTTP client, torrent download or external provider.
const fs=require("node:fs"), vm=require("node:vm"), assert=require("node:assert/strict");
const fixture=JSON.parse(fs.readFileSync(process.argv[2],"utf8"));
const measureOnly=process.argv.includes("--measure-only");
const flush=()=>new Promise(resolve=>setImmediate(resolve));

function setup(){
  const timers=new Map(), events=new Map(), pending=[];
  let now=0,nextId=0,requests=0,maxConcurrent=0,connections=0;
  const document={hidden:false,activeElement:null,addEventListener(name,fn){events.set(name,fn)}};
  class Element {
    constructor(tag){this.tagName=tag;this.children=[];this.dataset={};this.attributes={};this.style={};this.disabled=false;this.hidden=false}
    append(...children){for(const c of children){c.parent=this;this.children.push(c)}}
    replaceChildren(...children){if(this.contains(document.activeElement))document.activeElement=null;this.children=[];this.append(...children)}
    contains(target){return !!target&&(target===this||this.children.some(c=>c.contains(target)))}
    get childElementCount(){return this.children.length}
    setAttribute(k,v){this.attributes[k]=String(v)}
    getAttribute(k){return this.attributes[k]??null}
    focus(){if(!this.disabled)document.activeElement=this}
    querySelectorAll(selector){return this.walk().filter(x=>selector==="[data-download-action]"?x.dataset.downloadAction!==undefined:false)}
    walk(){return this.children.flatMap(x=>[x,...x.walk()])}
  }
  const elements=new Map(["download-list","health-filter","download-error","download-refresh"].map(k=>[k,new Element("div")]));
  elements.get("health-filter").value="all";
  document.getElementById=id=>elements.get(id);
  document.createElement=tag=>new Element(tag);
  const root=elements.get("download-list");
  const setTimer=(fn,delay,interval=false)=>{let id=++nextId;timers.set(id,{fn,delay,at:now+delay,interval});return id};
  const clock=async ms=>{
    const end=now+ms;
    for(;;){
      const due=[...timers.entries()].filter(([,v])=>v.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];
      if(!due)break;
      const [id,t]=due;now=t.at;
      if(t.interval)t.at+=t.delay;else timers.delete(id);
      t.fn();await flush();
    }
    now=end;await flush();
  };
  const response=(req,data,ok=true)=>{pending.splice(pending.indexOf(req),1);req.resolve({ok,json:async()=>data})};
  const script={
    document, L:x=>x, console, setTimeout:(fn,d)=>setTimer(fn,d),clearTimeout:id=>timers.delete(id),
    setInterval:(fn,d)=>setTimer(fn,d,true),clearInterval:id=>timers.delete(id),refreshConnection:()=>{connections++},
    notify:()=>{},fetch:(url,init={})=>new Promise((resolve,reject)=>{
      const request={url,init,resolve,reject};pending.push(request);
      if(url==="/api/torrents"){
        requests++;maxConcurrent=Math.max(maxConcurrent,pending.filter(x=>x.url===url).length);
      }
    })
  };
  script.window=script;script.addEventListener=(name,fn)=>events.set(name,fn);
  const ctx=vm.createContext(script);
  if(fixture.scheduler)vm.runInContext(fixture.scheduler,ctx);
  vm.runInContext(fixture.script,ctx);
  return {
    ctx,document,root,clock,pending,response,
    requests:()=>requests,maxConcurrent:()=>maxConcurrent,connections:()=>connections,
    row:()=>root.walk().find(x=>x.tagName==="h3")?.textContent,
    move:()=>root.walk().find(x=>x.tagName==="button" && /library|Move requested|Requesting move/.test(x.textContent||"")),
    hide:async value=>{document.hidden=value;events.get("visibilitychange")?.();await flush()},
    event:async(name,event={})=>{events.get(name)?.(event);await flush()},
    refresh:()=>vm.runInContext("refreshDownloads()",ctx),
    status:()=>elements.get("download-error").hidden,
    active:()=>document.activeElement
  }
}
const rows=(name,extra={})=>({client:"qbittorrent",torrents:[{...fixture.row,name,...extra}]});
async function respond(app,index,data,ok=true){
  app.response(app.pending[index],data,ok);await flush();
}
async function run(){
  const overlap=setup();
  await overlap.clock(45000);
  const overlapMax=overlap.maxConcurrent(),overlapCount=overlap.requests();
  let newestWins;
  if(overlap.pending.length>1){
    await respond(overlap,overlap.pending.length-1,rows("New"));
    await respond(overlap,0,rows("Old"));
    newestWins=overlap.row()==="New";
  }else{
    await respond(overlap,0,rows("New"));
    newestWins=overlap.row()==="New";
  }

  const hidden=setup();await respond(hidden,0,rows("Visible"));
  const before=hidden.requests();
  await hidden.hide(true);await hidden.clock(120000);
  const hiddenCalls=hidden.requests()-before;
  // Returning must fetch immediately, but stale controls remain unavailable
  // until that visible snapshot succeeds.
  let foregroundRequests, foregroundDisabled;
  if(!measureOnly){
    await hidden.hide(false);
    foregroundRequests=hidden.requests()-before;
    foregroundDisabled=hidden.move()?.disabled;
    await respond(hidden,0,rows("Fresh"));
    assert.equal(hidden.move().disabled,false);
  }

  const failure=setup();await respond(failure,0,rows("Ready"));
  assert.ok(failure.move());
  assert.equal(failure.move().disabled,false);
  failure.refresh();await flush();
  await respond(failure,0,{error:"Synthetic client unavailable"},false);
  const staleActionDisabled=!!failure.move()?.disabled;
  const errorVisible=failure.status()===false;

  const focus=setup();await respond(focus,0,rows("Before"));
  const origin=focus.move();origin.focus();
  focus.refresh();await flush();await respond(focus,0,rows("After"));
  const focusRetained=focus.active()===focus.move();

  const action=setup();await respond(action,0,rows("Before"));
  action.refresh();await flush();
  const button=action.move();button.onclick();await flush();
  assert.ok(action.pending.some(x=>x.url==="/library/transfer"));
  const readIndex=action.pending.findIndex(x=>x.url==="/api/torrents");
  if(readIndex>=0)await respond(action,readIndex,rows("Old"));
  const actionStaysDisabled=!!action.move()?.disabled;
  let manualCoalesces,backoff,mutationRefresh,bfcache,hiddenLateResult,embeddedActions;
  if(!measureOnly){
    // Several manual refresh clicks in flight are coalesced to a single
    // subsequent request.
    const manual=setup();manual.refresh();manual.refresh();manual.refresh();await flush();
    assert.equal(manual.requests(),1);await respond(manual,0,rows("One"));
    assert.equal(manual.requests(),2);await respond(manual,0,rows("Two"));
    await manual.clock(14999);assert.equal(manual.requests(),2);
    manualCoalesces=true;
    // Error backoff starts at 30 seconds; explicit Refresh bypasses it.
    const retry=setup();await respond(retry,0,{error:"Unavailable"},false);
    await retry.clock(15000);assert.equal(retry.requests(),1);
    await retry.clock(14999);assert.equal(retry.requests(),1);
    await retry.clock(1);assert.equal(retry.requests(),2);
    await respond(retry,0,{error:"Unavailable"},false);
    await retry.clock(59999);assert.equal(retry.requests(),2);
    retry.refresh();await flush();assert.equal(retry.requests(),3);backoff=true;
    // POST still pending: stale read did not re-enable controls. On
    // settlement request a fresh read; keep controls disabled until response.
    const postIndex=action.pending.findIndex(x=>x.url==="/library/transfer");
    await respond(action,postIndex,{message:"Move requested"});
    assert.equal(action.pending.filter(x=>x.url==="/api/torrents").length,1);
    assert.ok(action.move().disabled);
    await respond(action,0,rows("Fresh",{in_library:true}));
    assert.ok(action.move().disabled);mutationRefresh=true;
    // A response from the hidden generation never reaches the view.
    const late=setup();
    await late.hide(true);await respond(late,0,rows("Obsolete"));
    assert.equal(late.row(),undefined);await late.hide(false);
    assert.equal(late.requests(),2);await respond(late,0,rows("Visible again"));
    assert.equal(late.row(),"Visible again");hiddenLateResult=true;
    // Embedded pause/resume uses the same mutation gate without changing
    // its existing provider protocol. Duplicate clicks cannot start a second
    // POST; in-flight stale rows cannot re-enable the actions.
    const embedded=setup();await respond(embedded,0,rows("Embedded",{embedded:true,paused:false}));
    const find=(text)=>embedded.root.walk().find(x=>x.tagName==="button"&&x.textContent===text);
    embedded.refresh();await flush();const pause=find("Pause");
    pause.onclick();pause.onclick();await flush();
    assert.equal(embedded.pending.filter(x=>x.url==="/api/embedded/control").length,1);
    await respond(embedded,0,rows("Old",{embedded:true,paused:false}));
    assert.ok(find("Pause").disabled);
    await respond(embedded,0,{ok:true});
    assert.ok(find("Pause").disabled);
    await respond(embedded,0,rows("Fresh",{embedded:true,paused:true}));
    assert.equal(find("Resume").disabled,false);embeddedActions=true;
    // WebKit may restore this page via back-forward cache after pagehide.
    const cache=setup();await respond(cache,0,rows("Before"));
    const before=cache.requests();await cache.event("pagehide");await cache.clock(120000);
    assert.equal(cache.requests(),before);
    await cache.event("pageshow",{persisted:true});assert.equal(cache.requests(),before+1);
    assert.equal(cache.move().disabled,true);await respond(cache,0,rows("After"));
    assert.equal(cache.move().disabled,false);bfcache=true;
  }
  const metrics={overlapCount,overlapMax,newestWins,hiddenCalls,staleActionDisabled,errorVisible,focusRetained,actionStaysDisabled,foregroundRequests,foregroundDisabled,manualCoalesces,backoff,mutationRefresh,bfcache,hiddenLateResult,embeddedActions};
  console.log(JSON.stringify(metrics));
  if(!measureOnly){
    assert.equal(overlapCount,1);
    assert.equal(overlapMax,1);
    assert.equal(newestWins,true);
    assert.equal(hiddenCalls,0);
    assert.equal(staleActionDisabled,true);
    assert.equal(errorVisible,true);
    assert.equal(focusRetained,true);
    assert.equal(actionStaysDisabled,true);
    assert.equal(foregroundRequests,1);
    assert.equal(foregroundDisabled,true);
    assert.equal(manualCoalesces,true);
    assert.equal(backoff,true);
    assert.equal(mutationRefresh,true);
    assert.equal(bfcache,true);
    assert.equal(hiddenLateResult,true);
    assert.equal(embeddedActions,true);
  }
}
run().catch(e=>{console.error(e);process.exitCode=1});
