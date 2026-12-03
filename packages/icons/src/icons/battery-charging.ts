import type { IconDef } from '../types.ts';

export const batteryCharging: IconDef = {
  name: 'battery-charging',
  category: 'weather',
  tags: ['charge', 'power', 'energy', 'plug'],
  motion: 'flash',
  shapes: [
    '*r2.5 7 16.5 10 2',
    'M21.5 10.5v3',
    '!~M11.5 8.5L9 12h4l-2.5 3.5',
  ],
};
