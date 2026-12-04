import type { IconDef } from '../types.ts';

export const waterHeater: IconDef = {
  name: 'water-heater',
  category: 'facilities',
  tags: ['boiler', 'hot water', 'tank'],
  motion: 'flicker',
  shapes: [
    '*r7 3 10 15 4',
    'M10 18v3',
    'M14 18v3',
    '!~M12 8.2c1.2 1.4 1.8 2.3 1.8 3.2a1.8 1.8 0 0 1-3.6 0c0-.9.6-1.8 1.8-3.2z',
  ],
};
