import type { IconDef } from '../types.ts';

export const smartwatch: IconDef = {
  name: 'smartwatch',
  category: 'tools',
  tags: ['watch', 'wearable', 'time', 'fitness'],
  motion: 'pulse',
  shapes: [
    '*~r6.5 6.5 11 11 3',
    'M9 6.5L9.5 3h5l.5 3.5',
    'M9 17.5l.5 3.5h5l.5-3.5',
    '!~M12 9.5V12l1.5 1',
  ],
};
