import type { IconDef } from '../types.ts';

export const returnBox: IconDef = {
  name: 'return-box',
  category: 'commerce',
  tags: ['return', 'refund', 'send back'],
  motion: 'nudge',
  dir: 'l',
  shapes: [
    '*M4.5 11h15v8a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 19z',
    'M10 14.5h4',
    '!~M16.5 6H8.5',
    '!~M11 3.5L8.5 6 11 8.5',
  ],
};
