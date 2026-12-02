import { registerChart } from '../../core/registry.ts';
import { map } from './map.ts';

registerChart('map', map);

import { cartogram } from './cartogram.ts';

registerChart('cartogram', cartogram);

// Maps
import { dotdensity } from './dotdensity.ts';
import { flowmap } from './flowmap.ts';
import { hexbinmap } from './hexbinmap.ts';
import { piemap } from './piemap.ts';
import { pinmap } from './pinmap.ts';
import { spikemap } from './spikemap.ts';

registerChart('flowmap', flowmap);
registerChart('spikemap', spikemap);
registerChart('dotdensity', dotdensity);
registerChart('hexbinmap', hexbinmap);
registerChart('pinmap', pinmap);
registerChart('piemap', piemap);
