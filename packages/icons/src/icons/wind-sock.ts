import type { IconDef } from '../types.ts';

export const windSock: IconDef = {
  name: 'wind-sock',
  category: 'weather',
  tags: ['wind', 'airport', 'direction', 'weather'],
  motion: 'swing',
  origin: '4 9',
  shapes: [
    'M4 21V3.5',
    '*~M4 5l15 2v4L4 13z',
    '!~M9 5.7v6.6',
    '!~M14 6.3v5.4',
  ],
};
