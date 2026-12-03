import type { IconDef } from '../types.ts';

export const penTool: IconDef = {
  name: 'pen-tool',
  category: 'text',
  tags: ['vector', 'bezier', 'design', 'draw'],
  motion: 'swing',
  origin: '12 20.5',
  shapes: [
    '*~M12 3.5l6 7.5-3 7H9l-3-7z',
    '~o12 11 1.5',
    '~M12 3.5v6',
    'M9 18v2.5h6V18',
  ],
};
