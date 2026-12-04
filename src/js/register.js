import { registerControls } from './controls.js';
import { registerTravel } from './travel.js';
import { registerPilot } from './pilot.js';
import { registerPilotExamples } from './pilot-examples.js';

const registered = new WeakSet();

/** Register before Alpine.start(). Use this entry in a Pilot app that owns Alpine. */
export function registerBackroads(Alpine) {
  if (registered.has(Alpine)) return;
  registerControls(Alpine);
  registerTravel(Alpine);
  registerPilot(Alpine);
  registerPilotExamples(Alpine);
  registered.add(Alpine);
}
