import { registerChart } from '../../core/registry.ts';
import { faceoff } from './faceoff.ts';
import { matchline } from './matchline.ts';
import { passmap } from './passmap.ts';
import { pizza } from './pizza.ts';
import { shotmap } from './shotmap.ts';
import { touchmap } from './touchmap.ts';
import { winprob } from './winprob.ts';

registerChart('shotmap', shotmap);
registerChart('passmap', passmap);
registerChart('touchmap', touchmap);
registerChart('matchline', matchline);
registerChart('pizza', pizza);
registerChart('faceoff', faceoff);
registerChart('winprob', winprob);
