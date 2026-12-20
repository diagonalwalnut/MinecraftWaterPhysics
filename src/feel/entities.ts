/**
 * Per-run entity list shared by splashes and wakes: all players plus entities
 * within the configured radius, de-duplicated. Cached for the current tick.
 */
import { system, world, type Entity } from "@minecraft/server";
import { CONFIG } from "../config";

let cacheTick = -1;
let cache: Entity[] = [];

export function feelEntities(): Entity[] {
  if (cacheTick === system.currentTick) return cache;
  cacheTick = system.currentTick;
  const seen = new Set<string>();
  cache = [];
  for (const p of world.getAllPlayers()) {
    try {
      for (const e of [p, ...p.dimension.getEntities({ location: p.location, maxDistance: CONFIG.feel.radius })]) {
        if (seen.has(e.id)) continue;
        seen.add(e.id);
        cache.push(e);
      }
    } catch {
      // player left
    }
  }
  return cache;
}
