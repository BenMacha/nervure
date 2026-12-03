import type { IconDef } from '../types.ts';

export const ethernet: IconDef = {
  name: 'ethernet',
  category: 'infra',
  tags: ['ethernet', 'cable', 'plug', 'lan'],
  motion: 'nudge',
  dir: 'u',
  shapes: [
    '*~r8 3 8 9 1.5',
    '~M10 3v3',
    '~M12 3v3',
    '~M14 3v3',
    'M12 12v4.5a3 3 0 0 0 3 3h5',
  ],
};
