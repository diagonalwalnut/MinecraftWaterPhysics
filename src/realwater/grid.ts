/**
 * Grid helpers for Real Water: block lookup, level read/write, cell keys.
 * Cell info: -1 = wall (solid, vanilla liquid, unloaded), 0 = air, 1..8 = real water level.
 */
import { Block, BlockPermutation, Dimension, Vector3, world } from "@minecraft/server";

export const REAL_WATER = "wp:real_water";
export const LEVEL_STATE = "wp:level";
export const MAX_LEVEL = 8;

export const HORIZONTAL: readonly Vector3[] = [
  { x: 1, y: 0, z: 0 },
  { x: -1, y: 0, z: 0 },
  { x: 0, y: 0, z: 1 },
  { x: 0, y: 0, z: -1 },
];
export const NEIGHBORS: readonly Vector3[] = [...HORIZONTAL, { x: 0, y: 1, z: 0 }, { x: 0, y: -1, z: 0 }];

export function keyOf(dim: Dimension, x: number, y: number, z: number): string {
  return `${dim.id}|${x}|${y}|${z}`;
}

export function parseKey(key: string): { dim: Dimension; x: number; y: number; z: number } | undefined {
  const [id, x, y, z] = key.split("|");
  try {
    return { dim: world.getDimension(id), x: +x, y: +y, z: +z };
  } catch {
    return undefined;
  }
}

/** Level of a real water block (caller checks the type). */
export function levelOf(b: Block): number {
  return Number(b.permutation.getState(LEVEL_STATE as never) ?? MAX_LEVEL);
}

/** Returns -1 wall, 0 air, 1..8 real water level. */
export function cellInfo(dim: Dimension, x: number, y: number, z: number): number {
  try {
    const b = dim.getBlock({ x, y, z });
    if (!b) return -1;
    if (b.typeId === REAL_WATER) return levelOf(b);
    return b.isAir ? 0 : -1;
  } catch {
    return -1;
  }
}

/** Writes a level (0 = air). Returns false if the block could not be changed. */
export function setCell(dim: Dimension, x: number, y: number, z: number, level: number): boolean {
  try {
    const b = dim.getBlock({ x, y, z });
    if (!b) return false;
    if (level <= 0) b.setType("minecraft:air");
    else b.setPermutation(BlockPermutation.resolve(REAL_WATER, { [LEVEL_STATE]: Math.min(level, MAX_LEVEL) }));
    return true;
  } catch {
    return false;
  }
}
