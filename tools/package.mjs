// Zips packs/BP and packs/RP into dist/WaterPhysics.mcaddon.
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const dist = resolve(root, "dist");
const out = resolve(dist, "WaterPhysics.mcaddon");
mkdirSync(dist, { recursive: true });
if (existsSync(out)) rmSync(out);
execFileSync("zip", ["-qr", out, "BP", "RP", "-x", "*.DS_Store"], { cwd: resolve(root, "packs"), stdio: "inherit" });
console.log(`Wrote ${out}`);
