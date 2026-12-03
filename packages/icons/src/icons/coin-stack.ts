import type { IconDef } from '../types.ts';

export const coinStack: IconDef = {
  name: 'coin-stack',
  category: 'finance',
  tags: ['coins', 'savings', 'money', 'pile'],
  motion: 'pop',
  shapes: [
    '*^e12 6 6 2.5',
    '^M6 6v4c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5V6',
    '^M6 10v4c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-4',
    '^M6 14v4c0 1.4 2.7 2.5 6 2.5s6-1.1 6-2.5v-4',
  ],
  colors: ['#e67700', '#2b8a3e', '#ffec99', '#fab005'],
};
