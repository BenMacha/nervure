import type { IconDef } from '../types.ts';

export const sandbox: IconDef = {
  name: 'sandbox',
  category: 'dev',
  tags: ['isolated', 'test environment', 'playground'],
  motion: 'pulse',
  shapes: [
    'M3.5 8V5.5a2 2 0 0 1 2-2H8',
    'M16 3.5h2.5a2 2 0 0 1 2 2V8',
    'M20.5 16v2.5a2 2 0 0 1-2 2H16',
    'M8 20.5H5.5a2 2 0 0 1-2-2V16',
    '*!~M9.5 8l6.5 4-6.5 4z',
  ],
};
