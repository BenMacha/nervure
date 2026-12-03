import type { IconDef } from '../types.ts';

export const holidays: IconDef = {
  name: 'holidays',
  category: 'workplace',
  tags: ['vacation', 'leave', 'beach', 'time off'],
  motion: 'swing',
  origin: '12 10',
  shapes: [
    'M12 21V10',
    '*~M12 10c-2-3-5.5-3.5-8-2',
    '*~M12 10c2-3 5.5-3.5 8-2',
    '~M12 10c-1-3.5 0-6 2-7',
    'M3.5 21c3-2 14-2 17 0',
    '!o19.5 15 1.8',
  ],
};
