import type { IconDef } from '../types.ts';

export const parkingMeter: IconDef = {
  name: 'parking-meter',
  category: 'traffic',
  tags: ['meter', 'pay', 'parking', 'street'],
  motion: 'swing',
  origin: '12 7.5',
  shapes: [
    '*r7 3 10 9 3',
    'M12 12v8.5',
    'M8.5 20.5h7',
    '!~M12 7.5l2.5-2',
  ],
};
