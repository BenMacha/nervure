import type { IconDef } from '../types.ts';

export const scoreboard: IconDef = {
  name: 'scoreboard',
  category: 'sport',
  tags: ['score', 'match', 'result', 'game'],
  motion: 'pop',
  shapes: [
    '*r3 5 18 12 1.5',
    'M12 5v12',
    'M8 21l2-4',
    'M16 21l-2-4',
    '!^M7.5 8.5v5',
    '!^M15 8.5h2.5v2.5H15v2.5h2.5',
  ],
};
