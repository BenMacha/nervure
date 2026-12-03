import type { IconDef } from '../types.ts';

export const wifiOff: IconDef = {
  name: 'wifi-off',
  category: 'communication',
  tags: ['wifi', 'offline', 'no signal'],
  motion: 'shake',
  shapes: [
    'M5 10a10.5 10.5 0 0 1 14 0',
    'M7.8 13.2a6.5 6.5 0 0 1 8.4 0',
    '#o12 17 1.3',
    '!~M4 4l16 16',
  ],
};
