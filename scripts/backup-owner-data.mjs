// Offline/private snapshot. Stop writes before running. No upload, restore, or live access.
import { readdirSync, realpathSync, lstatSync, readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";

const [sourceArg, destArg] = process.argv.slice(2);
if (!sourceArg || !destArg) throw Error("Usage: node scripts/backup-owner-data.mjs <offline-data-directory> <new-private-backup-directory>");
const source = realpathSync(sourceArg);
const destination = path.join(realpathSync(path.dirname(path.resolve(destArg))), path.basename(path.resolve(destArg)));
const rel = path.relative(source,destination);
if (rel === "" || (!path.isAbsolute(rel) && rel !== ".." && !rel.startsWith(".."+path.sep))) throw Error("Backup must be outside source.");
if (existsSync(destination)) throw Error("Destination must not exist.");
const hash = bytes=>createHash("sha256").update(bytes).digest("hex");
function list(dir,base="") {
  return readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name)).flatMap(entry=>{
    const relative=path.join(base,entry.name);
    const full=path.join(source,relative);
    if(entry.isSymbolicLink() || (!entry.isDirectory()&&!entry.isFile())) throw Error("Unsupported source entry.");
    if(entry.name.endsWith(".tmp")) throw Error("Temporary write file present. Quiesce writes first.");
    return entry.isDirectory()?list(full,relative):[{relative,size:lstatSync(full).size}];
  });
}
const files=list(source);
if(!files.length) throw Error("Source is empty; verify the actual data path.");
if(files.some(f=>f.relative==="backup-manifest.json")) throw Error("Source already contains a backup manifest.");
mkdirSync(destination,{mode:0o700});
const manifest=[];
for(const f of files){
  const input=path.join(source,f.relative);
  if(!lstatSync(input).isFile()) throw Error("Source changed during backup.");
  const bytes=readFileSync(input);
  if(f.relative.endsWith(".json")) JSON.parse(bytes.toString("utf8"));
  if(bytes.length!==f.size) throw Error("Source changed during backup.");
  const output=path.join(destination,f.relative);
  mkdirSync(path.dirname(output),{recursive:true,mode:0o700});
  writeFileSync(output,bytes,{mode:0o600,flag:"wx"});
  const sha256=hash(bytes);
  if(hash(readFileSync(output))!==sha256) throw Error("Backup verification failed.");
  manifest.push({path:f.relative,size:bytes.length,sha256});
}
if(JSON.stringify(list(source))!==JSON.stringify(files)||manifest.some(f=>hash(readFileSync(path.join(source,f.path)))!==f.sha256)) throw Error("Source changed; backup incomplete.");
writeFileSync(path.join(destination,"backup-manifest.json"),JSON.stringify({version:1,createdAt:new Date().toISOString(),files:manifest},null,2),{mode:0o600,flag:"wx"});
console.log("Verified private snapshot: "+manifest.length+" files. Keep offline; contains confidential owner data.");
