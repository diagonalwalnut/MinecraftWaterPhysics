/**
 * Real Water entry point: registers the block/item custom components and starts the simulation,
 * bucket handling and swim physics. Vanilla water is never touched.
 */
import { Player, system, world } from "@minecraft/server";
import { initBucketPickup, onBucketUseOn } from "./bucket";
import { activateAround, startSim } from "./sim";
import { startSwim } from "./swim";

export function initRealWater(): void {
  system.beforeEvents.startup.subscribe((init) => {
    const wake = (e: { block: import("@minecraft/server").Block }) => activateAround(e.block.dimension, e.block.location);
    init.blockComponentRegistry.registerCustomComponent("wp:real_water", {
      onPlace: wake,
      onRandomTick: wake,
      onPlayerBreak: wake,
    });
    init.itemComponentRegistry.registerCustomComponent("wp:real_water_bucket", {
      onUseOn: (e) => {
        if (e.source instanceof Player) onBucketUseOn(e.source, e.block, e.blockFace);
      },
    });
  });

  // Removed or placed blocks next to real water release or contain it.
  world.afterEvents.playerBreakBlock.subscribe((e) => activateAround(e.dimension, e.block.location));
  world.afterEvents.playerPlaceBlock.subscribe((e) => activateAround(e.dimension, e.block.location));

  initBucketPickup();
  startSim();
  startSwim();
}
