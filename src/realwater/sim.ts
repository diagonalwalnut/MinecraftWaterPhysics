/**
 * Real Water cellular automaton. Keeps an active set of cell keys; each pass drains the set into a
 * pending list and processes it within a per-tick time budget. Cells that changed re-activate
 * themselves and their neighbours, so settled water costs nothing. Total units are conserved.
 */
import { Dimension, Vector3, system } from "@minecraft/server";
import { CONFIG } from "../config";
import { HORIZONTAL, NEIGHBORS, cellInfo, keyOf, parseKey, setCell, MAX_LEVEL } from "./grid";

const active = new Set<string>();
let pending: string[] = [];
let reverse = false;

export function activate(dim: Dimension, x: number, y: number, z: number): void {
  if (active.size < CONFIG.realWater.maxActiveCells) active.add(keyOf(dim, x, y, z));
}

/** Activates a cell and its six neighbours. */
export function activateAround(dim: Dimension, p: Vector3): void {
  activate(dim, p.x, p.y, p.z);
  for (const n of NEIGHBORS) activate(dim, p.x + n.x, p.y + n.y, p.z + n.z);
}

function shuffled<T>(a: readonly T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

/** Moves up to `amount` units from one cell to another. Returns the units actually moved. */
function transfer(dim: Dimension, from: Vector3, fromLvl: number, to: Vector3, toLvl: number, amount: number): number {
  const m = Math.min(amount, fromLvl, MAX_LEVEL - toLvl);
  if (m <= 0) return 0;
  if (!setCell(dim, to.x, to.y, to.z, toLvl + m)) return 0;
  setCell(dim, from.x, from.y, from.z, fromLvl - m);
  activateAround(dim, to);
  activateAround(dim, from);
  return m;
}

function stepCell(dim: Dimension, x: number, y: number, z: number): void {
  let lvl = cellInfo(dim, x, y, z);
  if (lvl < 1) return;
  const here = { x, y, z };

  // (a) Fall.
  const below = { x, y: y - 1, z };
  const b = cellInfo(dim, below.x, below.y, below.z);
  if (b >= 0 && b < MAX_LEVEL) {
    lvl -= transfer(dim, here, lvl, below, b, lvl);
    if (lvl <= 0) return;
  }

  // (b) Spread: even out with lower horizontal neighbours.
  for (const d of shuffled(HORIZONTAL)) {
    if (lvl < 1) return;
    const n = { x: x + d.x, y, z: z + d.z };
    const nl = cellInfo(dim, n.x, n.y, n.z);
    if (nl < 0) continue;
    const diff = lvl - nl;
    if (diff >= 2) {
      lvl -= transfer(dim, here, lvl, n, nl, Math.floor(diff / 2));
    } else if (diff === 1 && lvl === 1 && nl === 0) {
      // Lone unit only moves if there is a drop to fall into (avoids endless jitter).
      const nb = cellInfo(dim, n.x, n.y - 1, n.z);
      if (nb >= 0 && nb < MAX_LEVEL) lvl -= transfer(dim, here, lvl, n, nl, 1);
    }
  }
}

function pass(): void {
  const start = Date.now();
  if (pending.length === 0) {
    if (active.size === 0) return;
    pending = Array.from(active);
    active.clear();
    if ((reverse = !reverse)) pending.reverse();
  }
  while (pending.length > 0) {
    if (Date.now() - start > CONFIG.realWater.budgetMs) break;
    const c = parseKey(pending.pop()!);
    if (c) stepCell(c.dim, c.x, c.y, c.z);
  }
}

export function startSim(): void {
  system.runInterval(pass, CONFIG.realWater.stepIntervalTicks);
}
