import type { IconDef } from '../types.ts';

export const kanban: IconDef = {
  name: 'kanban',
  category: 'flow',
  tags: ['board', 'tasks', 'columns', 'agile'],
  motion: 'pop',
  shapes: [
    'r3.5 3.5 17 17 1.5',
    'M9.5 3.5v17',
    'M14.5 3.5v17',
    '#^r5 6 3 3 .5',
    '#^r10.5 6 3 4 .5',
    '#^r10.5 11.5 3 3 .5',
    '#^r15.5 6 3 3 .5',
  ],
};
