import type { IconDef } from '../types.ts';

export const maximize: IconDef = {
  name: 'maximize',
  category: 'ui',
  tags: ['maximize', 'fullscreen', 'enlarge'],
  motion: 'pulse',
  shapes: [
    '~M14 4h6v6',
    '~M10 20H4v-6',
    '~M20 4l-6.5 6.5',
    '~M4 20l6.5-6.5',
  ],
};
