import type { IconDef } from '../types.ts';

export const fingerprint: IconDef = {
  name: 'fingerprint',
  category: 'security',
  tags: ['identity', 'biometric', 'touch id'],
  motion: 'draw',
  shapes: [
    'M6.5 6.5a8 8 0 0 1 11 0',
    'M5 11a7 7 0 0 1 14 0v1.5',
    'M8 18.5c.8-1.5 1-3 1-5.5a3 3 0 0 1 6 0c0 3-.5 5.5-1.5 7.5',
    '!M12 13c0 3-.5 5-1.5 7',
    'M17.5 16.5c-.2 1.3-.5 2.5-1 3.5',
  ],
};
