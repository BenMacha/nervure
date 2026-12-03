import type { IconDef } from '../types.ts';

export const scan: IconDef = {
  name: 'scan',
  category: 'ui',
  tags: ['scan', 'qr', 'capture', 'frame'],
  motion: 'scan',
  shapes: [
    'M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8',
    'M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8',
    'M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16',
    'M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16',
    '!~M4 12h16',
  ],
};
