/**
 * Shared water lookups for the fluid-feel module: reads `liquid_depth` from
 * water blocks, with a per-run cache so each block is read at most once.
 */
import type { Dimension } from "@minecraft/server";

/** Returns the water depth state at a block, or undefined if it is not water (or unloaded). */
export type DepthLookup = (x: number, y: number, z: number) => number | undefined;

/** Create a cached depth lookup for one dimension. Discard it after each run. */
export function makeDepthLookup(dim: Dimension): DepthLookup {
  const cache = new Map<string, number | null>();
  return (x, y, z) => {
    const key = `${x},${y},${z}`;
    let v = cache.get(key);
    if (v === undefined) {
      v = null;
      try {
        const block = dim.getBlock({ x, y, z });
        if (block && (block.typeId === "minecraft:water" || block.typeId === "minecraft:flowing_water")) {
          const d = block.permutation.getAllStates()["liquid_depth"];
          v = typeof d === "number" ? d : 0;
        }
      } catch {
        v = null; // unloaded chunk
      }
      cache.set(key, v);
    }
    return v === null ? undefined : v;
  };
}

/** Depth 8+ means water that is falling. */
export const isFalling = (depth: number): boolean => depth >= 8;
