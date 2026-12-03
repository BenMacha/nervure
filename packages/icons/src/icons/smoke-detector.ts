import type { IconDef } from '../types.ts';

export const smokeDetector: IconDef = {
  name: 'smoke-detector',
  category: 'facilities',
  tags: ['fire alarm', 'smoke', 'safety', 'ceiling'],
  motion: 'pop',
  shapes: [
    '*e12 7 8 3',
    'M4 7v2c0 1.7 3.6 3 8 3s8-1.3 8-3V7',
    '!^M8 15.5l-1 2',
    '!^M12 16v3',
    '!^M16 15.5l1 2',
  ],
};
