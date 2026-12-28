import assert from "node:assert/strict";
import {test} from "node:test";
import {readFileSync,readdirSync,existsSync} from "node:fs";
import {createHash} from "node:crypto";
type Skill={id:string;path:string;gate:string;provenance:string;originalBlob?:string;dependencies:string[]};
const registry=JSON.parse(readFileSync("REGISTRY.json","utf8")) as {stage:string;ownerAgreement:string;skills:Skill[];routing:{maxPrimary:number}};
test("SeaDrift skill registry contains all 31 unique workflows",()=>{
 assert.equal(registry.skills.length,31);
 assert.equal(registry.skills.filter(s=>s.provenance==="reconstructed-core-v2").length,20);
 assert.equal(registry.skills.filter(s=>s.provenance==="exact-original-git").length,11);
 assert.equal(new Set(registry.skills.map(s=>s.id)).size,31);
 assert.equal(new Set(registry.skills.map(s=>s.path)).size,31);
 assert.equal(registry.routing.maxPrimary,3);
 assert.equal(registry.stage,"G0");
 assert.equal(registry.ownerAgreement,"not accepted");
 const actual=readdirSync(".agents/skills",{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>d.name).sort();
 assert.deepEqual(actual,registry.skills.map(s=>s.id).sort());
});
test("registered skills exist, include acceptance criteria and preserve original 3D blobs",()=>{
 const ids=new Set(registry.skills.map(s=>s.id));
 for(const s of registry.skills){
  assert.equal(s.path,".agents/skills/"+s.id+"/SKILL.md");
  assert.ok(existsSync(s.path),s.path);
  const bytes=readFileSync(s.path),content=bytes.toString("utf8");
  assert.ok(content.includes("name: "+s.id),s.id);
  assert.match(content,/## Acceptance/i);
  for(const dep of s.dependencies)assert.ok(ids.has(dep),dep);
  if(s.originalBlob){const gitHash=createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex");assert.equal(gitHash,s.originalBlob,s.id);}
 }
 assert.ok(readFileSync("AGENTS.md","utf8").includes("REGISTRY.json"));
 assert.ok(existsSync("SEA-DRIFT-PROJECT-SKILLS.md"));
});