import type { IconDef } from '../types.ts';

export const forRentSign: IconDef = {
  name: 'for-rent-sign',
  category: 'realestate',
  tags: ['rent', 'letting', 'board', 'property'],
  motion: 'swing',
  origin: '13 5.5',
  shapes: [
    'M5 21V3.5',
    'M5 5.5h13',
    '~M10 5.5V8',
    '~M16 5.5V8',
    '*~r8 8 10 6.5 1',
    '!~o11.5 11.2 1.2',
    '!~M12.7 11.2h3',
  ],
};
