import type { IconDef } from '../types.ts';

export const power: IconDef = {
  name: 'power',
  category: 'ui',
  tags: ['on', 'off', 'shutdown'],
  motion: 'pulse',
  shapes: ['!~M12 3.5v8', '~M7 6.2a7.5 7.5 0 1 0 10 0'],
};
