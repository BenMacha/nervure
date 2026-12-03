import type { IconDef } from '../types.ts';

export const gantt: IconDef = {
  name: 'gantt',
  category: 'flow',
  tags: ['timeline', 'schedule', 'planning', 'project'],
  motion: 'fill',
  shapes: [
    'M3.5 4v16.5h17',
    '#^r6 6 7 2.5 1',
    '#^r9 10.5 8 2.5 1',
    '#^r12 15 7 2.5 1',
  ],
};
