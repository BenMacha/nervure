import type { IconDef } from '../types.ts';

export const vpn: IconDef = {
  name: 'vpn',
  category: 'infra',
  tags: ['vpn', 'private network', 'tunnel', 'secure'],
  motion: 'pop',
  shapes: [
    '*o10 11 7',
    'M3 11h14',
    'M10 4c2 2 2.8 4.3 2.8 7s-.8 5-2.8 7',
    'M10 4c-2 2-2.8 4.3-2.8 7s.8 5 2.8 7',
    '*!r15 15 6.5 5.5 1',
    '!M16.5 15v-1.3a1.75 1.75 0 0 1 3.5 0V15',
  ],
};
