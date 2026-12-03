import type { IconDef } from '../types.ts';

export const debug: IconDef = {
  name: 'debug',
  category: 'dev',
  tags: ['debug', 'bug', 'inspect', 'fix'],
  motion: 'scan',
  shapes: [
    '*~o10 10 6.5',
    '~M15 15l5.5 5.5',
    '!e10 10.5 2 2.8',
    '!M8 8.5l-1-1',
    '!M12 8.5l1-1',
  ],
};
