import type { IconDef } from '../types.ts';

export const motorbike: IconDef = {
  name: 'motorbike',
  category: 'traffic',
  tags: ['motorcycle', 'ride', 'bike', 'vehicle'],
  motion: 'bounce',
  shapes: [
    '~o5.5 16.5 3',
    '~o18.5 16.5 3',
    '*~M5.5 16.5L9 11h6l3.5 5.5',
    '~M14 7.5h2.5l2 9',
    '!~M9 11L7.5 8.5H6',
  ],
};
