import type { IconDef } from '../types.ts';

export const pending: IconDef = {
  name: 'pending',
  category: 'status',
  tags: ['pending', 'waiting', 'in progress', 'queued'],
  motion: 'spin',
  shapes: [
    '~M12 3.5a8.5 8.5 0 0 1 4.3 1.2',
    '~M19.4 8a8.5 8.5 0 0 1 1 4',
    '~M20 16a8.5 8.5 0 0 1-2.8 3',
    '~M14 20.3a8.5 8.5 0 0 1-4 0',
    '~M6.8 19a8.5 8.5 0 0 1-2.8-3',
    '~M3.5 12a8.5 8.5 0 0 1 1-4',
    '~M7.7 4.7A8.5 8.5 0 0 1 12 3.5',
  ],
};
