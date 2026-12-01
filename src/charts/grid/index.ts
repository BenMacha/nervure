import { registerChart } from '../../core/registry.ts';
import { calendar } from './calendar.ts';
import { hexmap } from './hexmap.ts';
import { punchcard } from './punchcard.ts';
import { ternary } from './ternary.ts';
import { triangles } from './triangles.ts';
import { wordcloud } from './wordcloud.ts';

registerChart('calendar', calendar);
registerChart('hexmap', hexmap);
registerChart('punchcard', punchcard);
registerChart('ternary', ternary);
registerChart('triangles', triangles);
registerChart('wordcloud', wordcloud);
