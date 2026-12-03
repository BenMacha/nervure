import type { IconDef } from '../types.ts';

export const fan: IconDef = {
  name: 'fan',
  category: 'tools',
  tags: ['fan', 'cooling', 'ventilation', 'air'],
  motion: 'spin',
  shapes: [
    '*~M12 12c-1-4 0-8 3-8s2.5 5-3 8z',
    '*~M12 12c4-1 8 0 8 3s-5 2.5-8-3z',
    '*~M12 12c1 4 0 8-3 8s-2.5-5 3-8z',
    '*~M12 12c-4 1-8 0-8-3s5-2.5 8 3z',
    '!#o12 12 1.3',
  ],
};
