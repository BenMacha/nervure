import type { IconDef } from '../types.ts';

export const appWindow: IconDef = {
  name: 'app-window',
  category: 'ui',
  tags: ['browser', 'window', 'application', 'tab'],
  motion: 'pop',
  shapes: [
    '*r3 4 18 16 2',
    'M3 8.5h18',
    '!#^o6 6.3 .8',
    '!#^o8.5 6.3 .8',
    '!#^o11 6.3 .8',
  ],
};
