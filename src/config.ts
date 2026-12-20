// Shared tuning values. Keep every magic number here so it can later move into a settings menu.
export const CONFIG = {
  feel: {
    /** Run the fluid-feel loop every N ticks. */
    intervalTicks: 2,
    /** Only entities within this many blocks of a player are affected. */
    radius: 48,
    /** Horizontal push per update for entities in flowing water. */
    currentStrength: 0.035,
    /** Extra downward push for entities in falling water (waterfalls). */
    waterfallPull: 0.04,
    /** Minimum downward speed (blocks/tick) that triggers a big splash. */
    splashSpeed: 0.5,
    /** Waterfall mist: sample radius (blocks) and block reads per player per run. */
    mistRadius: 12,
    mistReadsPerPlayer: 64,
    /** Wake: minimum horizontal speed (blocks/tick) and ticks between ripples. */
    wakeMinSpeed: 0.04,
    wakeIntervalTicks: 4,
  },
  realWater: {
    /** Max milliseconds of simulation work per tick. */
    budgetMs: 3,
    /** Hard cap on active cells so a huge flood can't run away. */
    maxActiveCells: 20000,
    /** Run the simulation every N ticks (water should look fluid, not instant). */
    stepIntervalTicks: 2,
    /** Units in a full block. */
    unitsPerBlock: 8,
    /** Run swimming/drowning logic every N ticks. */
    swimIntervalTicks: 2,
    /** Entities within this many blocks of a player get swim physics. */
    swimRadius: 24,
    /** Air supply in ticks before drowning starts (vanilla: 300). */
    airTicks: 300,
    /** Upward impulse per swim update while a player holds jump in real water. */
    swimUpImpulse: 0.12,
    /** Fraction of downward speed cancelled per swim update. */
    sinkDamping: 0.6,
    /** Gentle upward impulse for item entities in real water. */
    itemFloatImpulse: 0.04,
  },
} as const;
