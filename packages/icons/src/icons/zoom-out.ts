import type { IconDef } from '../types.ts';

export const zoomOut: IconDef = {
  name: 'zoom-out',
  category: 'ui',
  tags: ['reduce', 'minus', 'magnify', 'search'],
  motion: 'pulse',
  shapes: [
    '*o10.5 10.5 6.5',
    'M15.5 15.5l5 5',
    '!~M7.5 10.5h6',
  ],
};
