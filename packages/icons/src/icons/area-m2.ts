import type { IconDef } from '../types.ts';

export const areaM2: IconDef = {
  name: 'area-m2',
  category: 'realestate',
  tags: ['surface', 'square metres', 'size'],
  motion: 'pulse',
  shapes: ['*r4 4 16 16 1.5', '!~M8 16l8-8', '!~M12.5 8H16v3.5', '!~M8 12.5V16h3.5'],
};
