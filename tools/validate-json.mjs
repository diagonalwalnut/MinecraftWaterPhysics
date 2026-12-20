// Fails if any JSON file under packs/ does not parse (Bedrock allows // comments, so strip them first).
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..", "packs");
let bad = 0;
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (name.endsWith(".json")) {
      const text = readFileSync(p, "utf8").replace(/^\s*\/\/.*$/gm, "");
      try { JSON.parse(text); } catch (e) { bad++; console.error(`${p}: ${e.message}`); }
    }
  }
}
walk(root);
if (bad) { console.error(`${bad} invalid JSON file(s)`); process.exit(1); }
console.log("All pack JSON parses.");
