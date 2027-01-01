// Local-only Lighthouse lab evidence. Never targets production or competitor websites.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
const output=process.argv[2];
const routes=process.argv.slice(3);
const allowed=new Set(["/","/menu","/drinks","/happy-hour","/game-day","/specials","/events","/gallery","/about","/sports-bar-ormond-beach","/contact"]);
if(process.env.CI!=="true"||!process.env.LIGHTHOUSE_BIN||!output||!routes.length||routes.some(r=>!allowed.has(r)))throw Error("Local CI audit only");
mkdirSync(output,{recursive:true});
const records=[];
const median=xs=>[...xs].sort((a,b)=>a-b)[Math.floor(xs.length/2)];
let failed=false;
for(const route of routes){
  for(const mode of ["mobile","desktop"]){
    const runs=[];
    for(let i=1;i<=3;i++){
      const filename=join(output,(route.slice(1)||"home")+"-"+mode+"-"+i+".json");
      const args=["http://127.0.0.1:3000"+route,"--quiet","--output=json","--output-path="+filename,"--chrome-flags=--headless --no-sandbox --disable-dev-shm-usage","--blocked-url-patterns=https://*","--max-wait-for-load=30000"];
      if(mode==="desktop")args.push("--preset=desktop");
      const run=spawnSync(process.env.LIGHTHOUSE_BIN,args,{encoding:"utf8",timeout:100000,maxBuffer:2*1024*1024});
      if(run.status!==0){console.error("LIGHTHOUSE ERROR",route,mode,i,String(run.stderr).slice(-1500));failed=true;continue;}
      try{
        const raw=JSON.parse(readFileSync(filename,"utf8"));
        if(raw.runtimeError)throw Error(raw.runtimeError.code);
        const scores=Object.fromEntries(["performance","accessibility","best-practices","seo"].map(k=>[k,raw.categories[k].score*100]));
        const metrics=Object.fromEntries(["largest-contentful-paint","cumulative-layout-shift","total-blocking-time"].map(k=>[k,raw.audits[k].numericValue]));
        if(Object.values({...scores,...metrics}).some(v=>!Number.isFinite(v)))throw Error("Missing metrics");
        runs.push({...scores,...metrics,lighthouseVersion:raw.lighthouseVersion});
      }catch(err){console.error("LIGHTHOUSE PARSE ERROR",route,mode,i,String(err));failed=true;}
    }
    const keys=["performance","accessibility","best-practices","seo","largest-contentful-paint","cumulative-layout-shift","total-blocking-time"];
    const med=runs.length===3?Object.fromEntries(keys.map(k=>[k,median(runs.map(r=>r[k]))])):null;
    const gate=med&&mode==="mobile"?med.performance>=90&&med.accessibility>=95&&med["best-practices"]>=95&&med["largest-contentful-paint"]<=2500&&med["cumulative-layout-shift"]<=0.1&&med["total-blocking-time"]<=200:null;
    if(!med||(mode==="mobile"&&!gate))failed=true;
    const record={route,mode,runs,median:med,mobileGate:gate,note:"Local synthetic preview; external HTTPS requests blocked; SEO noindex intentional; no real-user INP."};
    records.push(record);
    console.log("LIGHTHOUSE MEDIAN",JSON.stringify({route,mode,median:med,mobileGate:gate}));
    writeFileSync(join(output,"summary.json"),JSON.stringify(records,null,2));
  }
}
process.exitCode=failed?1:0;
