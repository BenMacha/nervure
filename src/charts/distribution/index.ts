import { registerChart } from '../../core/registry.ts';
import { beeswarm } from './beeswarm.ts';
import { boxplot } from './boxplot.ts';
import { errorbar } from './errorbar.ts';
import { hexbin } from './hexbin.ts';
import { histogram } from './histogram.ts';
import { ridgeline } from './ridgeline.ts';
import { violin } from './violin.ts';

registerChart('beeswarm', beeswarm);
registerChart('boxplot', boxplot);
registerChart('errorbar', errorbar);
registerChart('hexbin', hexbin);
registerChart('histogram', histogram);
registerChart('ridgeline', ridgeline);
registerChart('violin', violin);

// Batch A: distribution and statistics.
import { contour } from './contour.ts';
import { density } from './density.ts';
import { ecdf } from './ecdf.ts';
import { fan } from './fan.ts';
import { qq } from './qq.ts';
import { raincloud } from './raincloud.ts';
import { regression } from './regression.ts';
import { strip } from './strip.ts';
import { wilkinson } from './wilkinson.ts';

registerChart('contour', contour);
registerChart('density', density);
registerChart('ecdf', ecdf);
registerChart('fan', fan);
registerChart('qq', qq);
registerChart('raincloud', raincloud);
registerChart('regression', regression);
registerChart('strip', strip);
registerChart('wilkinson', wilkinson);
