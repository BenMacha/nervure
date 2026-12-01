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
import { density } from './density.ts';
import { ecdf } from './ecdf.ts';
import { qq } from './qq.ts';
import { regression } from './regression.ts';

registerChart('density', density);
registerChart('ecdf', ecdf);
registerChart('qq', qq);
registerChart('regression', regression);
