import type { IconDef } from '../types.ts';

export const ladybug: IconDef = {
  name: 'ladybug',
  category: 'nature',
  tags: ['ladybug', 'insect', 'luck', 'garden'],
  motion: 'float',
  shapes: [
    '*~e12 13.5 7 7.5',
    '~M12 6v15',
    '*!~M8.5 7.5a3.5 3.5 0 0 1 7 0',
    '#^o9 12 1',
    '#^o15 12 1',
    '#^o9.5 16.5 1',
    '#^o14.5 16.5 1',
  ],
  colors: ['#e03131', '#343a40', '#ffc9c9', '#fab005'],
};
