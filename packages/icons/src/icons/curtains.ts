import type { IconDef } from '../types.ts';

export const curtains: IconDef = {
  name: 'curtains',
  category: 'facilities',
  tags: ['window', 'drapes', 'blinds'],
  motion: 'draw',
  shapes: [
    'M2.5 4h19',
    '*M4.5 4v16.5h3.5c0-6 1-10 3-12.5V4z',
    '*M19.5 4v16.5H16c0-6-1-10-3-12.5V4z',
    '!M7 13.5h1.5',
    '!M15.5 13.5H17',
  ],
};
