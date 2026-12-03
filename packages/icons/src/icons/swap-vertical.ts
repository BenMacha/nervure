import type { IconDef } from '../types.ts';

export const swapVertical: IconDef = {
  name: 'swap-vertical',
  category: 'ui',
  tags: ['sort', 'reorder', 'switch', 'arrows'],
  motion: 'pulse',
  shapes: [
    '~M8 20V4',
    '~M4.5 7.5L8 4l3.5 3.5',
    '!~M16 4v16',
    '!~M12.5 16.5L16 20l3.5-3.5',
  ],
};
