import type { IconDef } from '../types.ts';

export const ambulance: IconDef = {
  name: 'ambulance',
  category: 'health',
  tags: ['emergency', 'hospital', 'rescue', 'vehicle'],
  motion: 'pulse',
  shapes: [
    '*M2.5 17V8a1.5 1.5 0 0 1 1.5-1.5h9.5V17',
    'M13.5 10h4l3 3.5V17h-3',
    'o7 17.5 2',
    'o17.5 17.5 2',
    '!~M8 9v5',
    '!~M5.5 11.5h5',
  ],
};
