import type { IconDef } from '../types.ts';

export const container: IconDef = {
  name: 'container',
  category: 'infra',
  tags: ['container', 'docker', 'image', 'shipping'],
  motion: 'bounce',
  shapes: [
    '*r3.5 12.5 8 7 1',
    '*r12.5 12.5 8 7 1',
    '*!~r8 4.5 8 7 1',
    'M6 14.5v3',
    'M9 14.5v3',
    'M15 14.5v3',
    'M18 14.5v3',
    '~M10.5 6.5v3',
    '~M13.5 6.5v3',
  ],
};
