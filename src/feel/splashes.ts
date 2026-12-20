/**
 * Splashes: when an entity enters water, spawns a particle burst and plays a
 * splash sound scaled by how fast it was falling.
 */
import { MolangVariableMap, system, type Entity } from "@minecraft/server";
import { CONFIG } from "../config";
import { feelEntities } from "./entities";

interface Track {
  inWater: boolean;
  /** Downward speed seen on the previous run (velocity is already damped once in water). */
  prevDown: number;
  seen: number;
}

const tracks = new Map<string, Track>();

function surfaceY(e: Entity): number {
  return Math.floor(e.location.y) + 0.9;
}

export function initSplashes(): void {
  let run = 0;
  system.runInterval(() => {
    run++;
    for (const e of feelEntities()) {
      try {
        const down = Math.max(0, -e.getVelocity().y);
        const inWater = e.isInWater;
        const t = tracks.get(e.id);
        if (t && !t.inWater && inWater) {
          const speed = Math.max(down, t.prevDown);
          if (speed > 0.15) {
            const power = Math.min(1, speed / (CONFIG.feel.splashSpeed * 2));
            e.dimension.spawnParticle("wp:splash", { x: e.location.x, y: surfaceY(e), z: e.location.z }, splashVars(power));
            e.dimension.playSound("random.splash", e.location, { volume: 0.3 + power * 0.9, pitch: 1.1 - power * 0.3 });
          }
        }
        tracks.set(e.id, { inWater, prevDown: down, seen: run });
      } catch {
        // entity gone
      }
    }
    for (const [id, t] of tracks) if (run - t.seen > 5) tracks.delete(id);
  }, CONFIG.feel.intervalTicks);
}


function splashVars(power: number): MolangVariableMap {
  const m = new MolangVariableMap();
  m.setFloat("variable.power", power);
  return m;
}
