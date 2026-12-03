import type { IconDef } from '../types.ts';

export const gps: IconDef = {
  name: 'gps',
  category: 'places',
  tags: ['gps', 'location', 'locate', 'crosshair'],
  motion: 'pulse',
  shapes: [
    '~o12 12 6.5',
    '!#~o12 12 2',
    'M12 2.5v3',
    'M12 18.5v3',
    'M2.5 12h3',
    'M18.5 12h3',
  ],
};
