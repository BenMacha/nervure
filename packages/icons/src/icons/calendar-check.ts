import type { IconDef } from '../types.ts';

export const calendarCheck: IconDef = {
  name: 'calendar-check',
  category: 'business',
  tags: ['booked', 'confirmed', 'appointment', 'date'],
  motion: 'write',
  shapes: [
    '*r3.5 5 17 15.5 2',
    'M3.5 10h17',
    'M8 3v4',
    'M16 3v4',
    '!~M9 15l2 2 4-4',
  ],
};
