import type { IconDef } from '../types.ts';

export const soldSign: IconDef = {
  name: 'sold-sign',
  category: 'realestate',
  tags: ['sold', 'deal', 'board', 'property'],
  motion: 'swing',
  origin: '13 5.5',
  shapes: [
    'M5 21V3.5',
    'M5 5.5h13',
    '~M10 5.5V8',
    '~M16 5.5V8',
    '*~r8 8 10 6.5 1',
    '!~M10.5 11.2l1.5 1.5 3-3',
  ],
};
