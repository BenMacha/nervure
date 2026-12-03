import type { IconDef } from '../types.ts';

export const forSaleSign: IconDef = {
  name: 'for-sale-sign',
  category: 'realestate',
  tags: ['sale', 'listing', 'board', 'property'],
  motion: 'swing',
  origin: '13 5.5',
  shapes: [
    'M5 21V3.5',
    'M5 5.5h13',
    '~M10 5.5V8',
    '~M16 5.5V8',
    '*~r8 8 10 6.5 1',
    '!~M11 11.2h4',
  ],
};
