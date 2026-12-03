import type { IconDef } from '../types.ts';

export const balloon: IconDef = {
  name: 'balloon',
  category: 'events',
  tags: ['balloon', 'party', 'birthday', 'celebrate'],
  motion: 'float',
  shapes: [
    '*~M12 3a5.5 6.5 0 0 1 5.5 6.5c0 3.5-2.5 6.5-5.5 6.5s-5.5-3-5.5-6.5A5.5 6.5 0 0 1 12 3z',
    '~M12 16l-1 1.5h2z',
    '~M12 17.5c0 2-1.5 2.5-1 4',
  ],
};
