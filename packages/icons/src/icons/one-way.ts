import type { IconDef } from '../types.ts';

export const oneWay: IconDef = {
  name: 'one-way',
  category: 'traffic',
  tags: ['road sign', 'direction', 'street', 'arrow'],
  motion: 'nudge',
  dir: 'r',
  shapes: [
    '*r3 8 18 8 1.5',
    '!~M6.5 12h10',
    '!~M13.5 9.5L16.5 12l-3.5 2.5',
  ],
  colors: ['#1c7ed6', '#1864ab', '#d0ebff', '#343a40'],
};
