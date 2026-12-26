import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { insideVolume } from "../lib/content/storage-policy.ts";

test("Railway data path must be within the mounted volume",()=>{
  assert.equal(insideVolume("/data","/data"),true);
  assert.equal(insideVolume("/data/seadrift","/data"),true);
  assert.equal(insideVolume("/data-backup","/data"),false);
  assert.equal(insideVolume("/data/../tmp","/data"),false);
  assert.equal(insideVolume("/tmp/demo",undefined),false);
});
test("offline backup verifies copied fixture and refuses an existing destination",()=>{
  const root=mkdtempSync(path.join(tmpdir(),"sd-backup-"));
  try{
    const data=path.join(root,"data"),backup=path.join(root,"snapshot");
    mkdirSync(data);mkdirSync(path.join(data,"uploads"));
    writeFileSync(path.join(data,"menu.json"),JSON.stringify([{id:"fixture"}]));
    writeFileSync(path.join(data,"uploads","sample.bin"),Buffer.from([1,2,3]));
    const run=()=>spawnSync(process.execPath,["scripts/backup-owner-data.mjs",data,backup],{encoding:"utf8"});
    const first=run();assert.equal(first.status,0,first.stderr);
    assert.deepEqual(JSON.parse(readFileSync(path.join(backup,"menu.json"),"utf8")),[{id:"fixture"}]);
    assert.equal(JSON.parse(readFileSync(path.join(backup,"backup-manifest.json"),"utf8")).files.length,2);
    assert.notEqual(run().status,0);
    assert.equal(readFileSync(path.join(data,"menu.json"),"utf8"),'[{"id":"fixture"}]');
  }finally{rmSync(root,{recursive:true,force:true});}
});

test("verified snapshot restores to a fresh directory and rejects tampering",()=>{
  const root=mkdtempSync(path.join(tmpdir(),"sd-restore-"));
  try{
    const data=path.join(root,"data"),backup=path.join(root,"snapshot"),restored=path.join(root,"restored");
    mkdirSync(data);mkdirSync(path.join(data,"uploads"));
    writeFileSync(path.join(data,"menu.json"),'[{"id":"fixture"}]');
    writeFileSync(path.join(data,"uploads","sample.bin"),Buffer.from([1,2,3]));
    const run=(script:string,...args:string[])=>spawnSync(process.execPath,[script,...args],{encoding:"utf8"});
    const first=run("scripts/backup-owner-data.mjs",data,backup);assert.equal(first.status,0,first.stderr);
    const next=run("scripts/restore-owner-snapshot.mjs",backup,restored);assert.equal(next.status,0,next.stderr);
    assert.equal(readFileSync(path.join(restored,"menu.json"),"utf8"),'[{"id":"fixture"}]');
    assert.deepEqual(readFileSync(path.join(restored,"uploads","sample.bin")),Buffer.from([1,2,3]));
    assert.notEqual(run("scripts/restore-owner-snapshot.mjs",backup,restored).status,0);
    writeFileSync(path.join(backup,"menu.json"),"[]");
    assert.notEqual(run("scripts/restore-owner-snapshot.mjs",backup,path.join(root,"tampered")).status,0);
  }finally{rmSync(root,{recursive:true,force:true});}
});
