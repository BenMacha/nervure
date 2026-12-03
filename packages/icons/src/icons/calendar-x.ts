import type { IconDef } from '../types.ts';

export const calendarX: IconDef = {
  name: 'calendar-x',
  category: 'business',
  tags: ['cancelled', 'no meeting', 'date'],
  motion: 'shake',
  shapes: [
    '*r3.5 5 17 15.5 2',
    'M3.5 10h17',
    'M8 3v4',
    'M16 3v4',
    '!~M10 13.5l4 4',
    '!~M14 13.5l-4 4',
  ],
};
