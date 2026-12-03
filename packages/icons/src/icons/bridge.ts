import type { IconDef } from '../types.ts';

export const bridge: IconDef = {
  name: 'bridge',
  category: 'traffic',
  tags: ['crossing', 'river', 'road', 'suspension'],
  motion: 'grow',
  shapes: [
    'M4 15V8',
    'M20 15V8',
    'M4 8c3 4 13 4 16 0',
    '!^M8 11.4V15',
    '!^M12 12V15',
    '!^M16 11.4V15',
    'M2.5 15h19',
    'M2.5 19h19',
  ],
};
