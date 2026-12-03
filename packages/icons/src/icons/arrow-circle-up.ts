import type { IconDef } from '../types.ts';

export const arrowCircleUp: IconDef = {
  name: 'arrow-circle-up',
  category: 'ui',
  tags: ['top', 'up', 'scroll up', 'arrow'],
  motion: 'nudge',
  dir: 'u',
  shapes: [
    '*o12 12 8.5',
    '!~M12 16V8.5',
    '!~M8.5 11.5L12 8l3.5 3.5',
  ],
};
