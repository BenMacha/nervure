import type { IconDef } from '../types.ts';

export const shieldOff: IconDef = {
  name: 'shield-off',
  category: 'security',
  tags: ['unprotected', 'disabled', 'no protection'],
  motion: 'shake',
  shapes: [
    '*M12 3l7.5 3v5.5c0 4.5-3.1 8.2-7.5 9.5-4.4-1.3-7.5-5-7.5-9.5V6z',
    '!~M4 4l16 16',
  ],
};
