import type { IconDef } from '../types.ts';

export const checkbox: IconDef = {
  name: 'checkbox',
  category: 'ui',
  tags: ['tick', 'select', 'done', 'form'],
  motion: 'write',
  shapes: [
    '*r4 4 16 16 3',
    '!~M8 12l3 3 5-6',
  ],
};
