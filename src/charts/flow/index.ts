import { registerChart } from '../../core/registry.ts';
import { arc } from './arc.ts';
import { dendrogram } from './dendrogram.ts';
import { icicle } from './icicle.ts';
import { network } from './network.ts';
import { pipeline } from './pipeline.ts';
import { sankey } from './sankey.ts';
import { sunburst } from './sunburst.ts';
import { tunnel } from './tunnel.ts';

registerChart('arc', arc);
registerChart('dendrogram', dendrogram);
registerChart('icicle', icicle);
registerChart('network', network);
registerChart('pipeline', pipeline);
registerChart('sankey', sankey);
registerChart('sunburst', sunburst);
registerChart('tunnel', tunnel);
