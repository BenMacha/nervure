import type { ChartDefinition } from '../../../core/registry.ts';
import { airquality } from './airquality.ts';
import { barometer } from './barometer.ts';
import { crudespread } from './crudespread.ts';
import { degreedays } from './degreedays.ts';
import { doserate } from './doserate.ts';
import { gasstorage } from './gasstorage.ts';
import { genmix } from './genmix.ts';
import { loadcurve } from './loadcurve.ts';
import { meteogram } from './meteogram.ts';
import { plantboard } from './plantboard.ts';
import { powermeter } from './powermeter.ts';
import { reactor } from './reactor.ts';
import { reactorfleet } from './reactorfleet.ts';
import { refinery } from './refinery.ts';
import { riverlevel } from './riverlevel.ts';
import { species } from './species.ts';
import { sunpath } from './sunpath.ts';
import { tankfarm } from './tankfarm.ts';
import { tariffclock } from './tariffclock.ts';
import { treerings } from './treerings.ts';
import { windrose } from './windrose.ts';

/** The chart types of weather, nature, electricity, nuclear power, oil and gas, by name. */
export const chartsEnergy: Record<string, ChartDefinition<never>> = {
  meteogram,
  windrose,
  sunpath,
  barometer,
  treerings,
  riverlevel,
  airquality,
  species,
  loadcurve,
  genmix,
  plantboard,
  powermeter,
  tariffclock,
  reactor,
  doserate,
  reactorfleet,
  crudespread,
  tankfarm,
  refinery,
  gasstorage,
  degreedays,
};
