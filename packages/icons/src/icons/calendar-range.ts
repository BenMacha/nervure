import type { IconDef } from '../types.ts';

export const calendarRange: IconDef = {
  name: 'calendar-range',
  category: 'business',
  tags: ['date range', 'period', 'calendar', 'dates'],
  motion: 'write',
  shapes: [
    '*r3.5 5 17 15.5 2',
    'M3.5 10h17',
    'M8 3v4',
    'M16 3v4',
    '!~M7 14h5',
    '!~M10 17.5h7',
  ],
};
