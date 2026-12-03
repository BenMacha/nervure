import type { IconDef } from '../types.ts';

export const clipboardList: IconDef = {
  name: 'clipboard-list',
  category: 'files',
  tags: ['checklist', 'todo', 'list', 'clipboard'],
  motion: 'pop',
  shapes: [
    '*r5 4.5 14 16 2',
    '!~r8.5 3 7 3.5 1',
    '#^o8.8 11 .8',
    'M11 11h4.5',
    '#^o8.8 14.5 .8',
    'M11 14.5h4.5',
    '#^o8.8 18 .8',
    'M11 18h3',
  ],
};
