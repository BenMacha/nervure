import type { IconDef } from '../types.ts';

export const userLock: IconDef = {
  name: 'user-lock',
  category: 'security',
  tags: ['private account', 'locked user', 'access'],
  motion: 'blink',
  shapes: [
    '*~o9 8 3.5',
    'M2.5 20.5c.7-3.4 3.2-5.8 6.5-5.8s5.8 2.4 6.5 5.8',
    '*!~r15.5 15 6 5.5 1',
    '!~M17 15v-1.5a1.5 1.5 0 0 1 3 0V15',
  ],
};
