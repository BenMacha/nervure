import type { IconDef } from '../types.ts';

export const screw: IconDef = {
  name: 'screw',
  category: 'tools',
  tags: ['fastener', 'fixing', 'hardware'],
  motion: 'nudge',
  dir: 'd',
  shapes: ['*M7.5 4h9L15 7.5H9z', 'M12 7.5v13', '!~M9.5 11l5-1.5', '!~M9.5 14.5l5-1.5', '!~M9.5 18l5-1.5'],
};
