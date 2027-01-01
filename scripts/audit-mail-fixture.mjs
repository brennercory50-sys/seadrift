// Local synthetic mail API. Refuses anything other than CI fixture requests.
import { createServer } from "node:http";
const attempts = new Map();
if (process.env.CI !== "true" || process.env.RAILWAY_PROJECT_ID) throw Error("CI fixture only");
createServer(async (req,res)=>{
  if(req.url==="/stats"){res.setHeader("Content-Type","application/json");res.end(JSON.stringify(Object.fromEntries(attempts)));return;}
  if(req.url!=="/emails" || req.method!=="POST" || req.headers.authorization!=="Bearer fixture-not-real"){res.writeHead(403);res.end();return;}
  const key=req.headers["idempotency-key"];
  if(typeof key!=="string" || !/^seadrift-inquiry\/(contact|party)-[0-9a-f-]{36}$/.test(key)){res.writeHead(400);res.end();return;}
  let data="";for await(const chunk of req){data+=chunk;if(data.length>20000){res.writeHead(413);res.end();return;}}
  let body;try{body=JSON.parse(data)}catch{res.writeHead(400);res.end();return;}
  if(!Array.isArray(body.to)||body.to.length!==1||body.to[0]!=="owner-demo@example.invalid"||!String(body.reply_to).endsWith("@example.invalid")){res.writeHead(400);res.end();return;}
  const count=(attempts.get(key)??0)+1;attempts.set(key,count);
  res.setHeader("Content-Type","application/json");
  if(key.includes("/party-")||count===1){res.writeHead(503);res.end('{"message":"synthetic failure"}');return;}
  res.end('{"id":"fixture-accepted"}');
}).listen(3002,"127.0.0.1",()=>console.log("Isolated mail fixture listening"));
