// Local-only synthetic upstream: one current game, one previous-day game, no external traffic.
import { createServer } from "node:http";
import assert from "node:assert/strict";
const stamp = (day) => day.slice(0,4)+"-"+day.slice(4,6)+"-"+day.slice(6,8)+"T20:00:00.000Z";
createServer((req,res)=>{
  const url = new URL(req.url,"http://127.0.0.1");
  if(url.pathname==="/health"){res.end("ok");return;}
  const day=url.searchParams.get("dates")??"";
  if(!/^\d{8}$/.test(day)){res.writeHead(400);res.end();return;}
  const start=stamp(day);
  const yesterday=new Date(Date.parse(start)-86400000).toISOString();
  const event=(id,date)=>({id,date,competitions:[{date,competitors:[
    {homeAway:"away",team:{name:"TEST Away",abbreviation:"TSA"},score:"7"},
    {homeAway:"home",team:{name:"TEST Home",abbreviation:"TSH"},score:"14"}
  ],status:{type:{state:"in",shortDetail:"TEST fixture"}},broadcasts:[{market:"national",names:["TEST channel"]}]}]});
  assert.ok(start);
  res.setHeader("Content-Type","application/json");
  res.end(JSON.stringify({events:[event("current",start),event("old",yesterday)]}));
}).listen(3001,"127.0.0.1",()=>console.log("Local scoreboard fixture listening"));
