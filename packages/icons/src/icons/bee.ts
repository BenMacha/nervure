import type { IconDef } from '../types.ts';

export const bee: IconDef = {
  name: 'bee',
  category: 'nature',
  tags: ['bee', 'honey', 'insect', 'pollination'],
  motion: 'float',
  shapes: [
    '*%~e8 6.5 3 2.5',
    '*%~e16 6.5 3 2.5',
    '*~e12 13 5 6',
    '!~M7 12h10',
    '!~M7.3 15.5h9.4',
  ],
  colors: ['#343a40', '#fab005', '#ffe066', '#74c0fc'],
};
