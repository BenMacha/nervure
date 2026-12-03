import type { IconDef } from '../types.ts';

export const barometer: IconDef = {
  name: 'barometer',
  category: 'weather',
  tags: ['pressure', 'gauge', 'weather', 'forecast'],
  motion: 'swing',
  origin: '12 12',
  shapes: [
    '*o12 12 8.5',
    '!~M12 12l4-3',
    '#o12 12 1.2',
    'M7 15h1.5',
    'M15.5 15H17',
  ],
};
