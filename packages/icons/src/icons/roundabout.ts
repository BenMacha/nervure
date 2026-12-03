import type { IconDef } from '../types.ts';

export const roundabout: IconDef = {
  name: 'roundabout',
  category: 'traffic',
  tags: ['circle', 'junction', 'road', 'turn'],
  motion: 'spin',
  shapes: [
    'M12 2.5v3',
    'M12 18.5v3',
    'M2.5 12h3',
    'M18.5 12h3',
    '~M16.5 12a4.5 4.5 0 1 1-1.3-3.2',
    '!~M16.6 6.6l-1.4 2.2-2.4-.6',
  ],
};
