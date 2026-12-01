import { registerChart } from '../../core/registry.ts';
import { arc } from './arc.ts';
import { dendrogram } from './dendrogram.ts';
import { icicle } from './icicle.ts';
import { network } from './network.ts';
import { pipeline } from './pipeline.ts';
import { sankey } from './sankey.ts';
import { sunburst } from './sunburst.ts';
import { tunnel } from './tunnel.ts';
// flow and hierarchy, batch D
import { adjacency } from './adjacency.ts';
import { alluvial } from './alluvial.ts';
import { circlepack } from './circlepack.ts';
import { tidytree } from './tidytree.ts';

registerChart('arc', arc);
registerChart('dendrogram', dendrogram);
registerChart('icicle', icicle);
registerChart('network', network);
registerChart('pipeline', pipeline);
registerChart('sankey', sankey);
registerChart('sunburst', sunburst);
registerChart('tunnel', tunnel);

// flow and hierarchy, batch D
registerChart('adjacency', adjacency);
registerChart('alluvial', alluvial);
registerChart('circlepack', circlepack);
registerChart('tidytree', tidytree);
