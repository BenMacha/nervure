import type { IconDef } from '../types.ts';

export const noSmoking: IconDef = {
  name: 'no-smoking',
  category: 'facilities',
  tags: ['smoke free', 'forbidden', 'cigarette', 'sign'],
  motion: 'pulse',
  shapes: [
    '*o12 12 8.5',
    'r6 11 10 2.5 .3',
    'M17.5 11v2.5',
    '!~M6 6l12 12',
  ],
  colors: ['#343a40', '#c92a2a', '#ffc9c9', '#343a40'],
};
