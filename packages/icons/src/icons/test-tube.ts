import type { IconDef } from '../types.ts';

export const testTube: IconDef = {
  name: 'test-tube',
  category: 'health',
  tags: ['lab', 'sample', 'analysis', 'science'],
  motion: 'swing',
  origin: '12 3.5',
  shapes: [
    '~M8.5 3.5h7',
    '*~M10 3.5V17a2 2 0 0 0 4 0V3.5',
    '!~M10 11h4',
  ],
};
