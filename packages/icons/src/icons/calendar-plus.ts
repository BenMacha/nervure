import type { IconDef } from '../types.ts';

export const calendarPlus: IconDef = {
  name: 'calendar-plus',
  category: 'ui',
  tags: ['add event', 'schedule', 'new date', 'calendar'],
  motion: 'pulse',
  shapes: [
    '*r3.5 5 17 15.5 2',
    'M3.5 10h17',
    'M8 3v4',
    'M16 3v4',
    '!~M12 12.5v5',
    '!~M9.5 15h5',
  ],
};
