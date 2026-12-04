import type { IconDef } from '../types.ts';

export const inProgress: IconDef = {
  name: 'in-progress',
  category: 'status',
  tags: ['ongoing', 'running', 'loading'],
  motion: 'spin',
  origin: '12 12',
  shapes: ['%o12 12 8.5', '!~M12 3.5a8.5 8.5 0 0 1 8.5 8.5', '#o12 12 1.5'],
};
