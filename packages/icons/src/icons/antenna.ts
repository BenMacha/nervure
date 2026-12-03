import type { IconDef } from '../types.ts';

export const antenna: IconDef = {
  name: 'antenna',
  category: 'flow',
  tags: ['broadcast', 'transmitter', 'radio', 'signal'],
  motion: 'pop',
  shapes: [
    'M12 10v10.5',
    'M8.5 20.5h7',
    '#o12 9 1.5',
    '^M8.5 5.5a5 5 0 0 0 0 7',
    '^M15.5 5.5a5 5 0 0 1 0 7',
    '^M5.5 3a9 9 0 0 0 0 12',
    '^M18.5 3a9 9 0 0 1 0 12',
  ],
};
