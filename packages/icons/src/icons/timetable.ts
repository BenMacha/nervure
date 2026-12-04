import type { IconDef } from '../types.ts';

export const timetable: IconDef = {
  name: 'timetable',
  category: 'education',
  tags: ['schedule', 'lessons', 'weekly plan'],
  motion: 'flash',
  shapes: [
    '*r3.5 4 17 16 2',
    'M3.5 9h17',
    'M9 4v16',
    'M14.5 4v16',
    'M3.5 14.5h17',
    '!#^r10 10 3.5 3.5 .5',
    '!#^r15.5 15.5 4 3.5 .5',
  ],
};
