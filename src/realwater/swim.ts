/**
 * Faked swimming for Real Water: buoyancy, jump-to-swim, drag, fire extinguishing, drowning,
 * and floating items. Real water is not a vanilla liquid so the engine gives no swim physics.
 */
import { Block, Entity, GameMode, Player, system, world, EntityDamageCause } from "@minecraft/server";
import { CONFIG } from "../config";
import { REAL_WATER, levelOf } from "./grid";

const air = new Map<string, number>();

/** True if point (x,y,z) lies below the water surface of a real water block. */
function submerged(b: Block | undefined, y: number): boolean {
  if (!b || b.typeId !== REAL_WATER) return false;
  return y - b.y < levelOf(b) / 8;
}

function lift(e: Entity, dy: number): void {
  try {
    e.applyImpulse({ x: 0, y: dy, z: 0 });
  } catch {
    try {
      e.applyKnockback({ x: 0, z: 0 }, dy); // Fallback for players.
    } catch {
      /* entity gone */
    }
  }
}

function handle(e: Entity, now: number): void {
  const R = CONFIG.realWater;
  const dim = e.dimension;
  const feet = e.location;
  const feetIn = submerged(dim.getBlock(feet), feet.y);
  const head = e.getHeadLocation();
  const headIn = submerged(dim.getBlock(head), head.y);
  if (!feetIn && !headIn) {
    if (e instanceof Player) updateAir(e, false);
    return;
  }

  if (e.typeId === "minecraft:item") {
    if (e.getVelocity().y < 0.1) lift(e, R.itemFloatImpulse);
    return;
  }
  const player = e instanceof Player ? e : undefined;
  const vy = e.getVelocity().y;
  if (vy < -0.05) lift(e, -vy * R.sinkDamping);
  if (player?.isJumping) lift(e, R.swimUpImpulse);
  if (player?.isFlying) return;
  try {
    e.addEffect("slowness", 6, { amplifier: 0, showParticles: false });
    e.extinguishFire(false);
  } catch {
    /* some entities reject effects */
  }

  if (player) updateAir(player, headIn);
  void now;
}

/** Vanilla-like air: 300 ticks underwater, then 2 damage per second. Shown on the action bar. */
function updateAir(player: Player, headIn: boolean): void {
  const R = CONFIG.realWater;
  const mode = player.getGameMode();
  const immune = mode === GameMode.Creative || mode === GameMode.Spectator || !!player.getEffect("water_breathing");
  const had = air.get(player.id);
  if (had === undefined && (!headIn || immune)) return;
  let a = had ?? R.airTicks;
  if (headIn && !immune) {
    a -= R.swimIntervalTicks;
    if (a <= -20) {
      a = 0;
      player.applyDamage(2, { cause: EntityDamageCause.drowning });
    }
  } else a = Math.min(R.airTicks, a + R.swimIntervalTicks * 4);
  if (a >= R.airTicks) {
    air.delete(player.id);
    player.onScreenDisplay.setActionBar("");
  } else {
    air.set(player.id, a);
    const bubbles = Math.max(0, Math.ceil((a / R.airTicks) * 10));
    player.onScreenDisplay.setActionBar("\u00a7b" + "o".repeat(bubbles) + "\u00a78" + "o".repeat(10 - bubbles));
  }
}

export function startSwim(): void {
  system.runInterval(() => {
    const seen = new Set<string>();
    for (const p of world.getAllPlayers()) {
      try {
        for (const e of p.dimension.getEntities({ location: p.location, maxDistance: CONFIG.realWater.swimRadius })) {
          if (seen.has(e.id)) continue;
          seen.add(e.id);
          handle(e, system.currentTick);
        }
      } catch {
        /* unloaded area */
      }
    }
    for (const id of air.keys()) if (!seen.has(id)) air.delete(id);
  }, CONFIG.realWater.swimIntervalTicks);
}
