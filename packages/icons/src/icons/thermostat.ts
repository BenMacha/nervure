import type { IconDef } from '../types.ts';

export const thermostat: IconDef = {
  name: 'thermostat',
  category: 'facilities',
  tags: ['heating', 'temperature', 'control', 'climate'],
  motion: 'pulse',
  shapes: [
    '*r5 3 14 18 3',
    'o12 10 3.5',
    '!~M12 10V7.5',
    'M9 17h6',
  ],
};
