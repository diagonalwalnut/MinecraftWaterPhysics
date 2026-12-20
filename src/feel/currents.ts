/**
 * Currents: nudges entities (players, items, boats, mobs) standing in flowing
 * water along the flow direction, and pulls them down in waterfalls.
 */
import { Entity, GameMode, Player, system, world, type Dimension } from "@minecraft/server";
import { CONFIG } from "../config";
import { isFalling, makeDepthLookup, type DepthLookup } from "./water";

const DIRS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const;

/** Horizontal flow vector at a block (points away from the source), plus whether it is falling. */
function flowAt(depthAt: DepthLookup, x: number, y: number, z: number): { fx: number; fz: number; falling: boolean } | undefined {
  const d = depthAt(x, y, z);
  if (d === undefined) return undefined;
  if (isFalling(d)) return { fx: 0, fz: 0, falling: true };
  let fx = 0;
  let fz = 0;
  for (const [dx, dz] of DIRS) {
    const n = depthAt(x + dx, y, z + dz);
    if (n === undefined) continue;
    const nl = isFalling(n) ? 0 : n;
    // Higher depth number = further from the source: water flows toward it.
    fx += dx * (nl - d);
    fz += dz * (nl - d);
  }
  return { fx, fz, falling: false };
}

function shouldSkip(e: Entity): boolean {
  if (e instanceof Player) {
    const gm = e.getGameMode();
    if (gm === GameMode.Creative || gm === GameMode.Spectator) return true;
  }
  try {
    if (e.getComponent("minecraft:riding")) return true;
  } catch {
    return true;
  }
  return false;
}

/** Collect each entity near any player once, grouped by dimension. */
function collect(): Map<Dimension, Entity[]> {
  const out = new Map<Dimension, Entity[]>();
  const seen = new Set<string>();
  for (const p of world.getAllPlayers()) {
    try {
      const list = out.get(p.dimension) ?? [];
      const near = p.dimension.getEntities({ location: p.location, maxDistance: CONFIG.feel.radius });
      for (const e of [p, ...near]) {
        if (seen.has(e.id)) continue;
        seen.add(e.id);
        list.push(e);
      }
      out.set(p.dimension, list);
    } catch {
      // player left mid-tick
    }
  }
  return out;
}

export function initCurrents(): void {
  system.runInterval(() => {
    for (const [dim, entities] of collect()) {
      const depthAt = makeDepthLookup(dim);
      for (const e of entities) {
        try {
          if (!e.isValid || shouldSkip(e)) continue;
          const { x, y, z } = e.location;
          const flow = flowAt(depthAt, Math.floor(x), Math.floor(y), Math.floor(z));
          if (!flow) continue;
          const len = Math.hypot(flow.fx, flow.fz);
          let ix = 0;
          let iz = 0;
          if (len > 0) {
            ix = (flow.fx / len) * CONFIG.feel.currentStrength;
            iz = (flow.fz / len) * CONFIG.feel.currentStrength;
          }
          const iy = flow.falling ? -CONFIG.feel.waterfallPull : 0;
          if (ix === 0 && iz === 0 && iy === 0) continue;
          e.applyImpulse({ x: ix, y: iy, z: iz });
        } catch {
          // entity unloaded or removed
        }
      }
    }
  }, CONFIG.feel.intervalTicks);
}
