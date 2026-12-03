import type { IconDef } from '../types.ts';

export const factory: IconDef = {
  name: 'factory',
  category: 'places',
  tags: ['factory', 'industry', 'plant', 'production'],
  motion: 'rise',
  shapes: [
    '*M3 20.5V10l5 3.5V10l5 3.5V5h5v15.5z',
    '!r6 16 2.5 2 .3',
    '!r11 16 2.5 2 .3',
    '!^M15.5 3c.5-1 1.5-1 2-.2',
  ],
};
