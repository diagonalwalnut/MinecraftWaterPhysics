# Minecraft Water Physics

A Minecraft Bedrock add-on that makes water feel more like real water. Single player, Script API `@minecraft/server` 2.12.0 (stable, no experimental toggles expected).

## What it does

**Fluid feel (all vanilla water)**
- Currents push players, mobs, items and boats along flowing water, and pull them down waterfalls.
- Splashes (particles and sound) scale with how hard you hit the water.
- Mist where waterfalls land, ripples behind swimming players.
- Clearer, bluer underwater fog.

**Real Water (opt-in block)**
- Craft a **Bucket of Real Water**: water bucket + prismarine shard (shapeless).
- Real Water holds a finite amount (8 units per block). It falls, spreads and levels out, and total volume is conserved. Pour it on a hill and it runs down and pools.
- An empty bucket picks up a full Real Water block.
- Swimming and drowning are faked: buoyancy, hold jump to swim up, an air meter on the action bar when your head is under.
- It never changes vanilla water, and vanilla water can't flow into it.

## Download

The newest version is always at [diagonalwalnut.com/download/water-physics](https://diagonalwalnut.com/download/water-physics/), which points at [`releases/latest/download/WaterPhysics.mcaddon`](https://github.com/diagonalwalnut/MinecraftWaterPhysics/releases/latest/download/WaterPhysics.mcaddon). Prebuilt files for the current version are also committed in [`releases/`](releases/): `WaterPhysics_vX.Y.Z.mcaddon` imports both packs, and the `.mcpack` files are the packs separately.

Double-click the `.mcaddon`, then turn on *Water Physics* under Behavior Packs and Resource Packs for your world. Needs Bedrock 26.70 or newer.

## Versioning and releases

The version lives in `VERSION` and shows in each pack's description in Minecraft's pack list (*Version 0.1.0. ...*). In-game pack names never change, because a new name makes Minecraft treat it as a different add-on; only the download file names carry the version.

To release: bump `VERSION` in your PR and run `npm run release`, which stamps the version into both manifests and rebuilds the files in `releases/`. When the PR merges to `main`, the Release workflow publishes GitHub Release `vX.Y.Z` with the files attached, including the fixed-name `WaterPhysics.mcaddon` that the website links to. If `VERSION` was not bumped, no new release is made.

## Build

```
npm install
npm run check     # type check, bundle, validate pack JSON
npm run package   # writes dist/WaterPhysics_vX.Y.Z.mcaddon and .mcpack files
npm run release   # same, and copies them into releases/
```

Open the `.mcaddon` on the device to import it, then enable both packs on a world.

## Layout

- `src/feel/`: currents, splashes, mist, wake.
- `src/realwater/`: grid helpers, simulation (active set + per-tick time budget), bucket, swim.
- `src/config.ts`: every tuning value.
- `packs/BP`, `packs/RP`: behavior and resource packs. `packs/BP/scripts/main.js` is generated.

## In-game test checklist

Nothing has been run in game yet. Check these first:
1. Both packs import and the world loads with no content log errors.
2. Real Water renders at all 8 heights with a water tint, and the bucket icon and names show.
3. A bucket poured on a slope flows down and settles. Watch for flicker or jitter.
4. Vanilla water touching Real Water does not flow into it.
5. Currents move players (if `applyImpulse` doesn't work on players, items and mobs will still move).
6. Splash, mist and ripple particles look right (sprite UVs are a first guess).
7. The water fog change shows in different biomes.
