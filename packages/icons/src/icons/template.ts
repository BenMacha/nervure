import type { IconDef } from '../types.ts';

export const template: IconDef = {
  name: 'template',
  category: 'ui',
  tags: ['template', 'layout', 'model', 'page'],
  motion: 'pop',
  shapes: [
    '*r3.5 3.5 17 17 2',
    'M3.5 9h17',
    'M10 9v11.5',
    '!^r12.5 11.5 5.5 3 .5',
    '!^r12.5 16.5 5.5 1.5 .5',
  ],
};
