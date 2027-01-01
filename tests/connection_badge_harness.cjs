"use strict";

// The exact common inline script in base.html is the system under test.
// Deferred fake HTTP responses allow both completion orders, without providers.
async function testConnectionBadge(source) {
  const end=source.indexOf("async function cycleTheme");
  const guarded=source.indexOf("let connectionGeneration=0;");
  const start=guarded<0?source.indexOf("async function refreshConnection()"):guarded;
  if(start<0||end<=start)throw Error("Connection function not found");
  const extract=source.slice(start,end);
  const responses=[], elements={};
  const document={getElementById(id){return elements[id]??={className:"",textContent:""};}};
  const fetch=(path)=>{if(path!=="/connection")throw Error("Unexpected route");return new Promise((resolve,reject)=>responses.push({resolve,reject}));};
  const L=x=>x;
  const refresh=new Function("document","fetch","L",extract+";return refreshConnection")(document,fetch,L);
  const response=(data,ok=true)=>({ok,json:async()=>data});
  const connected={connected:true,count:3,client:"synthetic"};
  const disconnected={connected:false,count:0,client:"synthetic"};
  const value=id=>elements[id]?.textContent;
  const green=()=>elements["connection-dot"]?.className==="online";
  const good=()=>green()&&value("connection-label")==="Torrent client connected"&&value("dialog-state")==="Torrent client connected"&&value("torrent-count")===3;
  const failed=()=>!green()&&value("connection-label")==="Client unavailable"&&value("dialog-state")==="Client unavailable"&&value("dialog-client")==="Torrent client"&&value("torrent-count")==="";
  async function settle(data,ok=true){const p=refresh();responses.at(-1).resolve(response(data,ok));await p;}
  const results={};
  let old=refresh(),newer=refresh();
  responses.at(-1).resolve(response(connected));await newer;
  responses.at(-2).resolve(response(disconnected));await old;
  results.newerSuccessRetained=good();
  await settle(connected);
  let err=refresh();responses.at(-1).reject(Error("network"));await err;
  results.networkErrorClearsAll=failed();
  await settle(connected);
  old=refresh();newer=refresh();
  responses.at(-1).resolve(response(connected));await newer;
  responses.at(-2).reject(Error("outdated network error"));await old;
  results.lateFailureIgnored=good();
  await settle(connected);
  old=refresh();newer=refresh();
  responses.at(-1).reject(Error("newest failure"));await newer;
  responses.at(-2).resolve(response(connected));await old;
  results.lateSuccessIgnoredAfterFailure=failed();
  await settle(connected);
  await settle(connected,false);
  results.httpErrorClearsAll=failed();
  await settle(connected);
  await settle({error:"invalid payload"});
  results.invalidPayloadClearsAll=failed();
  await settle(connected);
  await settle(disconnected);
  results.cleanDisconnect=!green()&&value("connection-label")==="Set up torrent client"&&value("dialog-state")==="Open Settings to connect"&&value("torrent-count")==="";
  await settle({connected:true,handoff:true,count:0,client:"magnet"});
  results.magnetHandoff=green()&&value("connection-label")==="Magnet handoff ready";
  await settle(connected);
  results.recovered=good();
  return results;
}
if(typeof module!=="undefined")module.exports={testConnectionBadge};
if(typeof require!=="undefined"&&require.main===module) {
  const {readFileSync}=require("node:fs");
  const {join}=require("node:path");
  const source=readFileSync(process.argv[2]||join(__dirname,"../listen_app/templates/base.html"),"utf8");
  testConnectionBadge(source).then(results=>{
    console.log(JSON.stringify(results));
    if(Object.values(results).some(value=>!value))process.exitCode=1;
  }).catch(error=>{console.error(error);process.exitCode=1;});
}
