import type { IconDef } from '../types.ts';

export const emergencyExit: IconDef = {
  name: 'emergency-exit',
  category: 'facilities',
  tags: ['exit', 'evacuation', 'escape', 'safety'],
  motion: 'nudge',
  dir: 'r',
  shapes: [
    'M14 3.5h6.5v17H14',
    'o8 5 1.8',
    '~M8.5 8.5L7 13l3 2.5-1 4.5',
    '~M7 13l-2.5 4.5H2.5',
    '~M8 9.5l3 2.5h2.5',
  ],
  colors: ['#2b8a3e', '#ffffff', '#d3f9d8', '#343a40'],
};
