import type { IconDef } from '../types.ts';

export const calendarEvent: IconDef = {
  name: 'calendar-event',
  category: 'events',
  tags: ['event', 'save the date', 'special day'],
  motion: 'pop',
  shapes: [
    '*r3.5 5 17 15.5 2',
    'M3.5 10h17',
    'M8 3v4',
    'M16 3v4',
    '!*~M12 12.5l1.1 2.2 2.4.3-1.7 1.7.4 2.4-2.2-1.2-2.2 1.2.4-2.4-1.7-1.7 2.4-.3z',
  ],
};
