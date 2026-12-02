import { registerChart } from '../../core/registry.ts';
import { bloodpressure } from './bloodpressure.ts';
import { fever } from './fever.ts';
import { glucose } from './glucose.ts';
import { hrzones } from './hrzones.ts';
import { spo2 } from './spo2.ts';

registerChart('bloodpressure', bloodpressure);
registerChart('glucose', glucose);
registerChart('hrzones', hrzones);
registerChart('fever', fever);
registerChart('spo2', spo2);
