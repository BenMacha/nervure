import type { IconDef } from '../types.ts';

export const zoomIn: IconDef = {
  name: 'zoom-in',
  category: 'ui',
  tags: ['magnify', 'enlarge', 'plus', 'search'],
  motion: 'pulse',
  shapes: [
    '*o10.5 10.5 6.5',
    'M15.5 15.5l5 5',
    '!~M10.5 7.5v6',
    '!~M7.5 10.5h6',
  ],
};
