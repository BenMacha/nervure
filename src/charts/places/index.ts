import { registerChart } from '../../core/registry.ts';
import { metro } from './metro.ts';
import { departures } from './departures.ts';
import { busline } from './busline.ts';
import { isochrone } from './isochrone.ts';
import { wayfinding } from './wayfinding.ts';
import { train } from './train.ts';
import { marey } from './marey.ts';

registerChart('metro', metro);
registerChart('departures', departures);
registerChart('busline', busline);
registerChart('isochrone', isochrone);
registerChart('wayfinding', wayfinding);
registerChart('train', train);
registerChart('marey', marey);
