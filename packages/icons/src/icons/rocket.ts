import type { IconDef } from '../types.ts';

export const rocket: IconDef = {
  name: 'rocket',
  category: 'ui',
  tags: ['launch', 'start', 'fast', 'boost'],
  motion: 'send',
  dir: 'u',
  shapes: [
    '*~M12 3c3 2 4.5 5.5 4.5 9.5L14 16h-4l-2.5-3.5C7.5 8.5 9 5 12 3z',
    '!#~o12 9.5 1.5',
    '!~M10 16l-1 4.5 3-2 3 2-1-4.5',
  ],
};
