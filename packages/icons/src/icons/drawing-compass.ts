import type { IconDef } from '../types.ts';

export const drawingCompass: IconDef = {
  name: 'drawing-compass',
  category: 'education',
  tags: ['compass', 'geometry', 'drawing', 'design'],
  motion: 'swing',
  origin: '12 4.5',
  shapes: [
    '#~o12 4.5 1.5',
    '~M11.2 6L6 20',
    '~M12.8 6L18 20',
    '!~M8 15h8',
  ],
};
