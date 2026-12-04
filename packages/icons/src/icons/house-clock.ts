import type { IconDef } from '../types.ts';

export const houseClock: IconDef = {
  name: 'house-clock',
  category: 'realestate',
  tags: ['pending sale', 'under offer', 'waiting'],
  motion: 'pulse',
  shapes: [
    '*M5 10.5v8A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5v-8',
    'M2.5 11.5L12 4l9.5 7.5',
    '!o12 15 3',
    '!~M12 13.3V15l1.2.8',
  ],
};
