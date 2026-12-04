import type { IconDef } from '../types.ts';

export const replica: IconDef = {
  name: 'replica',
  category: 'infra',
  tags: ['replication', 'copy', 'read replica'],
  motion: 'pop',
  shapes: [
    '*e8 6.5 4.5 2.2',
    'M3.5 6.5v8c0 1.2 2 2.2 4.5 2.2',
    'M12.5 6.5V9',
    '*!~e16 13 4.5 2.2',
    '!~M11.5 13v5.5c0 1.2 2 2.2 4.5 2.2s4.5-1 4.5-2.2V13',
  ],
};
