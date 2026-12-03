import type { IconDef } from '../types.ts';

export const trafficCone: IconDef = {
  name: 'traffic-cone',
  category: 'traffic',
  tags: ['works', 'cone', 'roadworks', 'caution'],
  motion: 'pop',
  shapes: [
    '*M9.5 4h5l4 15.5h-13z',
    'M3.5 19.5h17',
    '!^M8.3 9.5h7.4',
    '!^M7.2 14h9.6',
  ],
  colors: ['#e8590c', '#ffffff', '#ffd8a8', '#343a40'],
};
