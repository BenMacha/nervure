import type { IconDef } from '../types.ts';

export const bunkBed: IconDef = {
  name: 'bunk-bed',
  category: 'facilities',
  tags: ['children room', 'beds', 'hostel'],
  motion: 'draw',
  shapes: ['M4 3.5v17', 'M20 3.5v17', '*r4 7 16 3 .5', '*r4 15 16 3 .5', '!M7 7V5.5h3V7', '!M7 15v-1.5h3V15'],
};
