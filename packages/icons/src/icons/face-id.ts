import type { IconDef } from '../types.ts';

export const faceId: IconDef = {
  name: 'face-id',
  category: 'security',
  tags: ['face scan', 'identity', 'unlock'],
  motion: 'write',
  shapes: [
    'M3.5 8V5A1.5 1.5 0 0 1 5 3.5h3',
    'M16 3.5h3A1.5 1.5 0 0 1 20.5 5v3',
    'M20.5 16v3a1.5 1.5 0 0 1-1.5 1.5h-3',
    'M8 20.5H5A1.5 1.5 0 0 1 3.5 19v-3',
    '!^M9 9.5v1',
    '!^M15 9.5v1',
    '!~M9 15c1.5 1.5 4.5 1.5 6 0',
    'M12 9.5V13h-1',
  ],
};
