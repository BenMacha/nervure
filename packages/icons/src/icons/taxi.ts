import type { IconDef } from '../types.ts';

export const taxi: IconDef = {
  name: 'taxi',
  category: 'traffic',
  tags: ['cab', 'ride', 'car', 'city'],
  motion: 'bounce',
  shapes: [
    '*~M3.5 12.5l1.8-5A1.5 1.5 0 0 1 6.7 6.5h10.6a1.5 1.5 0 0 1 1.4 1l1.8 5V17a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1z',
    '~M3.5 12.5h17',
    '!#~o7.5 15 1.1',
    '!#~o16.5 15 1.1',
    '!~r9.5 3 5 2.5 .6',
    'M6 18v2',
    'M18 18v2',
  ],
  colors: ['#343a40', '#fab005', '#ffe066', '#343a40'],
};
