import type { IconDef } from '../types.ts';

export const cableCar: IconDef = {
  name: 'cable-car',
  category: 'transport',
  tags: ['cable car', 'gondola', 'mountain', 'ski'],
  motion: 'swing',
  origin: '12 5.5',
  shapes: [
    'M3 4l18 3',
    '~M12 5.5V9',
    '*~r7 9 10 9 2',
    '!~M7 13h10',
  ],
};
