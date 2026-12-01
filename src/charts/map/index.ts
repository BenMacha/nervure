import { registerChart } from '../../core/registry.ts';
import { map } from './map.ts';

registerChart('map', map);

import { cartogram } from './cartogram.ts';

registerChart('cartogram', cartogram);
