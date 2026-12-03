import type { IconDef } from '../types.ts';

export const beer: IconDef = {
  name: 'beer',
  category: 'food',
  tags: ['mug', 'drink', 'pub'],
  motion: 'bounce',
  shapes: [
    '*r5 7 10 13.5 1.5',
    'M15 10h2a2 2 0 0 1 2 2v3.5a2 2 0 0 1-2 2h-2',
    '!~M5 7c0-2 1.5-3 3-2.5C8.5 3 11 3 11.5 4.5 13 4 15 5 15 7',
    'M8.5 11v6',
    'M11.5 11v6',
  ],
  colors: ['#e67700', '#f8f9fa', '#ffe066', '#868e96'],
};
