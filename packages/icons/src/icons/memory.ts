import type { IconDef } from '../types.ts';

export const memory: IconDef = {
  name: 'memory',
  category: 'infra',
  tags: ['ram', 'memory', 'module', 'hardware'],
  motion: 'flash',
  shapes: [
    '*r2.5 7 19 9 1',
    'M5.5 16v3',
    'M9 16v3',
    'M12.5 16v3',
    'M16 16v3',
    'M19 16v3',
    '!r5 9.5 3 4 .5',
    '!r10.5 9.5 3 4 .5',
    '!r16 9.5 3 4 .5',
  ],
};
