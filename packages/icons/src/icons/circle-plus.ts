import type { IconDef } from '../types.ts';

export const circlePlus: IconDef = {
  name: 'circle-plus',
  category: 'status',
  tags: ['add', 'new', 'plus', 'create'],
  motion: 'pop',
  shapes: [
    '*o12 12 9',
    '!~M8 12h8',
    '!~M12 8v8',
  ],
};
