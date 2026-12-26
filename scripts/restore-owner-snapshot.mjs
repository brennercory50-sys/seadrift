// Offline recovery rehearsal. Never run against the live filesystem.
import path from "node:path";
import { readFileSync, writeFileSync, mkdirSync, existsSync, realpathSync, lstatSync } from "node:fs";
import { createHash } from "node:crypto";
const [snapshotArg,destinationArg]=process.argv.slice(2);
if(!snapshotArg||!destinationArg) throw Error("Usage: node scripts/restore-owner-snapshot.mjs <private-snapshot> <new-offline-directory>");
const source=realpathSync(snapshotArg);
const dest=path.join(realpathSync(path.dirname(path.resolve(destinationArg))),path.basename(path.resolve(destinationArg)));
const within=(root,target)=>{const rel=path.relative(root,target);return rel!==""&&!path.isAbsolute(rel)&&rel!==".."&&!rel.startsWith(".."+path.sep)};
if(existsSync(dest)||dest===source||within(source,dest)) throw Error("Restore requires a new directory outside the snapshot.");
const manifest=JSON.parse(readFileSync(path.join(source,"backup-manifest.json"),"utf8"));
if(manifest.version!==1||!Array.isArray(manifest.files)||!manifest.files.length)throw Error("Invalid manifest.");
const hash=bytes=>createHash("sha256").update(bytes).digest("hex");
const seen=new Set();
for(const entry of manifest.files){
  if(typeof entry.path!=="string"||entry.path==="backup-manifest.json"||path.isAbsolute(entry.path)||entry.path.split(/[\\/]/).some(part=>!part||part==="."||part==="..")||seen.has(entry.path))throw Error("Invalid or duplicate path.");
  seen.add(entry.path);
  const full=path.resolve(source,entry.path);
  if(!within(source,full)||!lstatSync(full).isFile()||realpathSync(full)!==full)throw Error("Unsafe source path.");
  const bytes=readFileSync(full);
  if(bytes.length!==entry.size||hash(bytes)!==entry.sha256)throw Error("Snapshot integrity check failed.");
  if(entry.path.endsWith(".json"))JSON.parse(bytes.toString("utf8"));
}
mkdirSync(dest,{mode:0o700});
for(const entry of manifest.files){
  const bytes=readFileSync(path.join(source,entry.path));
  if(bytes.length!==entry.size||hash(bytes)!==entry.sha256)throw Error("Snapshot changed during restore.");
  const target=path.join(dest,entry.path);
  mkdirSync(path.dirname(target),{recursive:true,mode:0o700});
  writeFileSync(target,bytes,{flag:"wx",mode:0o600});
  if(hash(readFileSync(target))!==entry.sha256)throw Error("Restore verification failed.");
}
console.log("Verified offline restore: "+manifest.files.length+" files. Do not expose confidential data.");
