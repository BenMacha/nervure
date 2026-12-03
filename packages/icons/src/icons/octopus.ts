import type { IconDef } from '../types.ts';

export const octopus: IconDef = {
  name: 'octopus',
  category: 'nature',
  tags: ['octopus', 'sea', 'ocean', 'animal'],
  motion: 'float',
  shapes: [
    '*~M12 3a6 6 0 0 1 6 6v3H6V9a6 6 0 0 1 6-6z',
    '~M7 12c0 3-2 5-3.5 5',
    '~M10 12c0 3.5-.5 6-2 8',
    '~M14 12c0 3.5.5 6 2 8',
    '~M17 12c0 3 2 5 3.5 5',
    '#^o10 8.5 .8',
    '#^o14 8.5 .8',
  ],
  colors: ['#c2255c', '#7048e8', '#fcc2d7', '#fab005'],
};
