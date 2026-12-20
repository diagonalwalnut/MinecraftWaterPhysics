import { initFeel } from "./feel/index";
import { initRealWater } from "./realwater/index";

// Both modules register their own events and loops. Keep this file tiny.
initFeel();
initRealWater();
