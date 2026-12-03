import type { IconDef } from '../types.ts';

export const fireworks: IconDef = {
  name: 'fireworks',
  category: 'events',
  tags: ['fireworks', 'new year', 'celebration', 'festival'],
  motion: 'pop',
  shapes: [
    '*o12 12 2',
    '!^M12 3v3.5',
    '!^M12 17.5V21',
    '!^M3 12h3.5',
    '!^M17.5 12H21',
    '!^M5.6 5.6l2.5 2.5',
    '!^M15.9 15.9l2.5 2.5',
    '!^M18.4 5.6l-2.5 2.5',
    '!^M8.1 15.9l-2.5 2.5',
  ],
};
