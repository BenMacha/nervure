import type { IconDef } from '../types.ts';

export const baseball: IconDef = {
  name: 'baseball',
  category: 'sport',
  tags: ['ball', 'game', 'pitch', 'team'],
  motion: 'spin',
  shapes: [
    '*o12 12 8.5',
    '~M6.5 5.5c2 2 2.5 4 2.5 6.5s-.5 4.5-2.5 6.5',
    '~M17.5 5.5c-2 2-2.5 4-2.5 6.5s.5 4.5 2.5 6.5',
  ],
};
