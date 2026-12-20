/**
 * Real Water bucket: placing (item custom component) and picking up (vanilla bucket on a full cell).
 */
import { Direction, EquipmentSlot, GameMode, ItemStack, Player, world, system } from "@minecraft/server";
import { REAL_WATER, MAX_LEVEL, levelOf, setCell } from "./grid";
import { activateAround } from "./sim";

const BUCKET = "wp:real_water_bucket";

const FACE: Record<Direction, [number, number, number]> = {
  [Direction.Up]: [0, 1, 0],
  [Direction.Down]: [0, -1, 0],
  [Direction.North]: [0, 0, -1],
  [Direction.South]: [0, 0, 1],
  [Direction.East]: [1, 0, 0],
  [Direction.West]: [-1, 0, 0],
};

function isCreative(p: Player): boolean {
  return p.getGameMode() === GameMode.Creative;
}

function setHand(p: Player, item: ItemStack): void {
  p.getComponent("minecraft:equippable")?.setEquipment(EquipmentSlot.Mainhand, item);
}

/** Item custom component handler: place a full cell on the clicked face. */
export function onBucketUseOn(player: Player, block: import("@minecraft/server").Block, face: Direction): void {
  const [dx, dy, dz] = FACE[face];
  const dim = block.dimension;
  const t = { x: block.x + dx, y: block.y + dy, z: block.z + dz };
  system.run(() => {
    try {
      const target = dim.getBlock(t);
      if (!target || !target.isAir) return;
      if (!setCell(dim, t.x, t.y, t.z, MAX_LEVEL)) return;
      activateAround(dim, t);
      if (!isCreative(player)) setHand(player, new ItemStack("minecraft:bucket", 1));
    } catch {
      /* chunk unloaded or player gone */
    }
  });
}

export function initBucketPickup(): void {
  world.beforeEvents.playerInteractWithBlock.subscribe((ev) => {
    if (ev.itemStack?.typeId !== "minecraft:bucket" || ev.block.typeId !== REAL_WATER) return;
    ev.cancel = true; // A vanilla bucket must never place vanilla water next to real water.
    if (!ev.isFirstEvent || levelOf(ev.block) !== MAX_LEVEL) return;
    const { player, block } = ev;
    system.run(() => {
      try {
        if (block.typeId !== REAL_WATER) return;
        block.setType("minecraft:air");
        activateAround(block.dimension, block.location);
        if (isCreative(player)) return;
        const held = player.getComponent("minecraft:equippable")?.getEquipment(EquipmentSlot.Mainhand);
        if (held && held.amount > 1) {
          held.amount -= 1;
          setHand(player, held);
          const left = player.getComponent("minecraft:inventory")?.container?.addItem(new ItemStack(BUCKET, 1));
          if (left) player.dimension.spawnItem(left, player.location);
        } else setHand(player, new ItemStack(BUCKET, 1));
      } catch {
        /* ignore */
      }
    });
  });
}
