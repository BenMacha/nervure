import type { IconDef } from '../types.ts';

export const monitoring: IconDef = {
  name: 'monitoring',
  category: 'infra',
  tags: ['monitoring', 'uptime', 'health', 'observability'],
  motion: 'write',
  shapes: [
    '*r3 4 18 12.5 1.5',
    'M9 20.5h6',
    'M12 16.5v4',
    '!~M5.5 10.5h3l1.5-3 2.5 6 1.5-3h4.5',
  ],
};
