/**
 * Wake/ripples: players swimming horizontally at the water surface leave
 * expanding ripple particles behind them.
 */
import { GameMode, system, world } from "@minecraft/server";
import { CONFIG } from "../config";
import { makeDepthLookup } from "./water";

export function initWake(): void {
  system.runInterval(() => {
    for (const p of world.getAllPlayers()) {
      try {
        if (!p.isInWater || p.getGameMode() === GameMode.Spectator) continue;
        const v = p.getVelocity();
        const speed = Math.hypot(v.x, v.z);
        if (speed < CONFIG.feel.wakeMinSpeed) continue;
        const depthAt = makeDepthLookup(p.dimension);
        const x = Math.floor(p.location.x);
        const z = Math.floor(p.location.z);
        const y = Math.floor(p.location.y + 0.9);
        // Surface = water at this height with no water above it.
        if (depthAt(x, y, z) === undefined || depthAt(x, y + 1, z) !== undefined) continue;
        p.dimension.spawnParticle("wp:ripple", {
          x: p.location.x - (v.x / speed) * 0.6,
          y: y + 0.9,
          z: p.location.z - (v.z / speed) * 0.6,
        });
      } catch {
        // player gone
      }
    }
  }, CONFIG.feel.wakeIntervalTicks);
}
