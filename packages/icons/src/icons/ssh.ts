import type { IconDef } from '../types.ts';

export const ssh: IconDef = {
  name: 'ssh',
  category: 'infra',
  tags: ['ssh', 'secure shell', 'remote', 'terminal', 'lock'],
  motion: 'flash',
  shapes: [
    '*r2.5 4 15 12 2',
    '!M6 8.5l2.5 2-2.5 2',
    '~M10.5 12.5h3',
    '*r16 15.5 6 5.5 1',
    '!M17.5 15.5V14a1.5 1.5 0 0 1 3 0v1.5',
  ],
};
