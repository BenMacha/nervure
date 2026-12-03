import type { IconDef } from '../types.ts';

export const land: IconDef = {
  name: 'land',
  category: 'realestate',
  tags: ['plot', 'parcel', 'terrain', 'lot'],
  motion: 'swing',
  origin: '12 14',
  shapes: [
    '*M3 19.5l5-12h8l5 12z',
    '!~M12 14V7.5',
    '!~M12 7.5l3.5 1.2-3.5 1.3',
  ],
};
