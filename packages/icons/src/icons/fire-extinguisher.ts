import type { IconDef } from '../types.ts';

export const fireExtinguisher: IconDef = {
  name: 'fire-extinguisher',
  category: 'facilities',
  tags: ['fire', 'safety', 'emergency', 'extinguisher'],
  motion: 'swing',
  origin: '17 7',
  shapes: [
    '*r7.5 8 7 13 2',
    'M11 8V5.5',
    'M11 5.5h3l3 1.5',
    'M9.5 5.5H7',
    '!~M17 7l2.5 4',
  ],
  colors: ['#c92a2a', '#343a40', '#ffc9c9', '#fab005'],
};
