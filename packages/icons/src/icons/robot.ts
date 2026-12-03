import type { IconDef } from '../types.ts';

export const robot: IconDef = {
  name: 'robot',
  category: 'dev',
  tags: ['bot', 'ai', 'automation', 'assistant'],
  motion: 'blink',
  origin: '12 13',
  shapes: [
    '*r5 8 14 11 3',
    'M12 8V5',
    '!#o12 4 1.2',
    '!#^o9 13 1.2',
    '!#^o15 13 1.2',
    'M9.5 16.5h5',
    'M3 12.5v3',
    'M21 12.5v3',
  ],
};
