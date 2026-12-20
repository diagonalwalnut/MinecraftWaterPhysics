/**
 * Fluid feel: makes all vanilla water feel more alive (currents, splashes,
 * waterfall mist, swimming wakes). Pure script effects, no block changes.
 */
import { initCurrents } from "./currents";
import { initMist } from "./mist";
import { initSplashes } from "./splashes";
import { initWake } from "./wake";

export function initFeel(): void {
  initCurrents();
  initSplashes();
  initMist();
  initWake();
}
