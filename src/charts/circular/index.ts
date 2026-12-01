import { registerChart } from '../../core/registry.ts';
import { chord } from './chord.ts';
import { liquid } from './liquid.ts';
import { polar } from './polar.ts';
import { radialbar } from './radialbar.ts';
import { rose } from './rose.ts';
import { speedometer } from './speedometer.ts';
import { thermometer } from './thermometer.ts';
import { venn } from './venn.ts';

registerChart('chord', chord);
registerChart('liquid', liquid);
registerChart('polar', polar);
registerChart('radialbar', radialbar);
registerChart('rose', rose);
registerChart('speedometer', speedometer);
registerChart('thermometer', thermometer);
registerChart('venn', venn);
