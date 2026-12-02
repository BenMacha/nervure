import type { IconDef } from '../types.ts';

export const rain: IconDef = {
  name: 'rain',
  category: 'weather',
  tags: ['shower', 'weather', 'wet'],
  motion: 'fall',
  shapes: [
    '*M7.5 14.5h9.3a4.25 4.25 0 0 0 .8-8.4A6 6 0 0 0 6.2 7.1 3.8 3.8 0 0 0 7.5 14.5z',
    '!^M8.5 17.5l-1 3',
    '!^M12.5 17.5l-1 3',
    '!^M16.5 17.5l-1 3',
  ],
};
