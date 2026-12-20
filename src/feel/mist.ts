/**
 * Waterfall mist: randomly samples blocks near each player to discover falling
 * water that lands in a pool, remembers those spots briefly, and spawns mist there.
 */
import { system, world, type Dimension } from "@minecraft/server";
import { CONFIG } from "../config";
import { isFalling, makeDepthLookup } from "./water";

interface Spot {
  dim: Dimension;
  x: number;
  y: number;
  z: number;
  expires: number;
}
const spots = new Map<string, Spot>();

export function initMist(): void {
  system.runInterval(() => {
    const now = system.currentTick;
    const { mistRadius, mistReadsPerPlayer } = CONFIG.feel;
    for (const p of world.getAllPlayers()) {
      try {
        const depthAt = makeDepthLookup(p.dimension);
        const px = Math.floor(p.location.x);
        const py = Math.floor(p.location.y);
        const pz = Math.floor(p.location.z);
        // Each candidate costs about 2 reads.
        for (let i = 0; i < mistReadsPerPlayer / 2; i++) {
          const x = px + Math.floor((Math.random() * 2 - 1) * mistRadius);
          const y = py + Math.floor((Math.random() * 2 - 1) * 8);
          const z = pz + Math.floor((Math.random() * 2 - 1) * mistRadius);
          const d = depthAt(x, y, z);
          if (d === undefined || !isFalling(d)) continue;
          const below = depthAt(x, y - 1, z);
          if (below === undefined || isFalling(below)) continue;
          spots.set(`${p.dimension.id}:${x},${y},${z}`, { dim: p.dimension, x, y, z, expires: now + 200 });
        }
      } catch {
        // chunk unloaded
      }
    }
    for (const [key, s] of spots) {
      if (s.expires < now) {
        spots.delete(key);
        continue;
      }
      try {
        s.dim.spawnParticle("wp:mist", { x: s.x + 0.5, y: s.y + 0.1, z: s.z + 0.5 });
      } catch {
        spots.delete(key);
      }
    }
  }, 10);
}
