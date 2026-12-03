import type { IconDef } from '../types.ts';

export const tap: IconDef = {
  name: 'tap',
  category: 'weather',
  tags: ['water', 'faucet', 'sink', 'drop'],
  motion: 'drop',
  shapes: [
    'M4 9.5h9a3 3 0 0 1 3 3V14',
    'M7 6.5h4',
    'M9 6.5v3',
    '!*~M16 17.5c.8 1 1.2 1.7 1.2 2.2a1.2 1.2 0 0 1-2.4 0c0-.5.4-1.2 1.2-2.2z',
  ],
};
