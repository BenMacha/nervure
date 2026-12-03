import type { IconDef } from '../types.ts';

export const schedule: IconDef = {
  name: 'schedule',
  category: 'infra',
  tags: ['cron', 'schedule', 'job', 'recurring'],
  motion: 'pulse',
  shapes: [
    '*r3 4.5 13 12 1.5',
    'M3 8.5h13',
    'M6.5 3v3',
    'M12.5 3v3',
    '*!~o16.5 16 4.5',
    '!~M16.5 14v2.2l1.4 1',
  ],
};
