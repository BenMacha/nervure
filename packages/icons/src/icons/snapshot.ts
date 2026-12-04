import type { IconDef } from '../types.ts';

export const snapshot: IconDef = {
  name: 'snapshot',
  category: 'infra',
  tags: ['disk image', 'point in time', 'backup'],
  motion: 'flash',
  shapes: [
    'M3.5 8V5.5a2 2 0 0 1 2-2H8',
    'M16 3.5h2.5a2 2 0 0 1 2 2V8',
    'M20.5 16v2.5a2 2 0 0 1-2 2H16',
    'M8 20.5H5.5a2 2 0 0 1-2-2V16',
    '*e12 9.5 4 1.8',
    '!~M8 9.5v5c0 1 1.8 1.8 4 1.8s4-.8 4-1.8v-5',
  ],
};
