"use strict";
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const source=fs.readFileSync(process.argv[2]||path.join(__dirname,'../listen_app/static/js/library.js'),'utf8');
const pending=[], timers=new Map(), handlers={}, children=[];
function element(){return {dataset:{},hidden:false,disabled:false,textContent:'',setAttribute(){},focus(){},addEventListener(type,fn){this[type]=fn;}}}
const rows=element(), list=element(), status=element(), refresh=element(), empty=element(), destination=element();
Object.defineProperty(rows,'firstElementChild',{get(){return children[0]||null}});
rows.insertBefore=(article,before)=>{const old=children.indexOf(article);if(old>=0)children.splice(old,1);const index=children.indexOf(before);if(index<0)children.push(article);else children.splice(index,0,article);};
list.dataset.hasDestination='yes';destination.textContent='/old/library';
const template={content:{firstElementChild:{cloneNode(){
  const fields={'h3':element(),'p':element(),'button':element()};
  const article={querySelector:key=>fields[key],contains:()=>false,remove(){const i=children.indexOf(article);if(i>=0)children.splice(i,1)}};
  Object.defineProperty(article,'nextElementSibling',{get(){return children[children.indexOf(article)+1]||null}});
  fields.button.closest=()=>fields.button;
  return article;
}}}};
const elements={'local-library-list':list,'library-rows':rows,'library-scan-status':status,'refresh-library':refresh,'library-row':template,'empty-library':empty,'library-destination-path':destination};
const doc={getElementById:id=>elements[id],activeElement:null};
const fetch=(url,options)=>new Promise((resolve,reject)=>pending.push({url,options,resolve,reject}));
const setTimeout=(fn)=>{const id=timers.size+1;timers.set(id,fn);return id;};
const clearTimeout=id=>timers.delete(id);
const L=x=>x,notify=()=>{};
new Function('document','fetch','setTimeout','clearTimeout','L','notify',source)(doc,fetch,setTimeout,clearTimeout,L,notify);
const flush=async()=>{for(let i=0;i<12;i++)await Promise.resolve();};
const row={name:'Synthetic local audio',relative:'local.wav',ready:true,status:'Local item'};
function read(revision,path){return {scanning:false,error:null,items:[row],revision,destination:path};}
function resolve(data,ok=true){pending.at(-1).resolve({ok,json:async()=>data});}
(async()=>{
  resolve(read(4,'/old/library'));await flush();
  const button=children[0].querySelector('button');
  assert.equal(button.disabled,false);assert.equal(destination.textContent,'/old/library');
  refresh.click();assert.equal(button.disabled,true);
  pending.at(-1).reject(Error('unavailable'));await flush();
  assert.equal(button.disabled,true,'old snapshot must stay disabled after error');
  refresh.click();resolve(read(5,'/new/library'));await flush();
  assert.equal(button.disabled,false);assert.equal(destination.textContent,'/new/library');
  rows.click({target:button});
  assert.equal(button.disabled,true);
  assert.equal(pending.at(-1).url,'/library/transfer');
  assert.deepEqual(JSON.parse(pending.at(-1).options.body),{relative:'local.wav',revision:5});
  resolve({error:'Could not read the local library. Please refresh.'},false);await flush();
  assert.equal(pending.at(-1).url,'/api/library?refresh=1');
  assert.equal(button.disabled,true);
  resolve(read(6,''));await flush();
  assert.equal(button.disabled,true);assert.equal(destination.textContent,'Choose a library folder in Settings first.');
  refresh.click();resolve(read(7,'/new/library'));await flush();
  assert.equal(button.disabled,false);
  console.log('PASS: fresh destination, disabled stale/error/mutation controls, exact revision, rejected-move recovery, no destination and recovered ready rows');
})().catch(e=>{console.error(e);process.exitCode=1;});
