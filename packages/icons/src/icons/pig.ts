import type { IconDef } from '../types.ts';

export const pig: IconDef = {
  name: 'pig',
  category: 'nature',
  tags: ['pig', 'farm', 'animal', 'savings'],
  motion: 'bounce',
  shapes: [
    '*~M6.5 7.5L5 3.5l4.5 2',
    '*~M17.5 7.5L19 3.5l-4.5 2',
    '*~o12 13 7.5',
    '*!e12 15.5 3 2',
    '#o11 15.5 .6',
    '#o13 15.5 .6',
    '#^o9 11 .8',
    '#^o15 11 .8',
  ],
  colors: ['#c2255c', '#f06595', '#ffdeeb', '#495057'],
};
