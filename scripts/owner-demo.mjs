// Local, isolated owner demonstration. Run only from a clean source checkout.
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";

if (Number(process.versions.node.split(".")[0]) !== 22) {
  throw new Error("Use Node.js 22, matching the repository.");
}
for (const file of [".env", ".env.local", ".env.production", ".env.production.local"]) {
  if (existsSync(file)) throw new Error("Use a clean demo checkout without " + file);
}
const next = resolve("node_modules/next/dist/bin/next");
if (!existsSync(next)) throw new Error("Run npm ci first in the clean demo checkout.");
const data = mkdtempSync(join(tmpdir(), "seadrift-owner-demo-"));
const env = Object.fromEntries(Object.entries(process.env).filter(([key]) =>
  /^(PATH|HOME|USERPROFILE|SYSTEMROOT|WINDIR|COMSPEC|PATHEXT|TEMP|TMP|TMPDIR|LANG|LC_.*)$/i.test(key)));
Object.assign(env, {
  NODE_ENV: "production", DATA_DIR: data, NEXT_TELEMETRY_DISABLED: "1", SEADRIFT_PREVIEW_ONLY: "1",
  RESEND_API_KEY: "", NOTIFY_EMAIL: "", ADMIN_EMAIL: "", ADMIN_PASSWORD: "",
  ADMIN_RESET: "", RAILWAY_VOLUME_MOUNT_PATH: "", SESSION_SECRET: randomBytes(32).toString("hex")
});
let child;
function run(args) {
  return new Promise((ok, fail) => {
    child = spawn(process.execPath, [next, ...args], { env, stdio: "inherit" });
    child.once("error", fail);
    child.once("exit", (code, signal) => code === 0 || signal === "SIGINT" || signal === "SIGTERM"
      ? ok() : fail(new Error("Next exited: " + (code ?? signal))));
  });
}
const stop = () => child?.kill();
process.once("SIGINT", stop);
process.once("SIGTERM", stop);
try {
  console.log("SeaDrift preview: local default data; no production credentials or email alerts.");
  console.log("Do not submit checkout, messages, or external calls during the demonstration.");
  await run(["build"]);
  console.log("Open http://127.0.0.1:3000 in your browser. Ctrl+C ends the demo.");
  await run(["start", "--hostname", "127.0.0.1", "--port", "3000"]);
} finally {
  rmSync(data, { recursive: true, force: true });
}
