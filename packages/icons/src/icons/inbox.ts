import type { IconDef } from '../types.ts';

export const inbox: IconDef = {
  name: 'inbox',
  category: 'communication',
  tags: ['tray', 'mailbox', 'received'],
  motion: 'drop',
  shapes: [
    '*M3.5 13.5l2.6-7.8A1.5 1.5 0 0 1 7.5 4.7h9a1.5 1.5 0 0 1 1.4 1l2.6 7.8V18a1.5 1.5 0 0 1-1.5 1.5h-14A1.5 1.5 0 0 1 3.5 18z',
    'M3.5 13.5H8l1.5 2.5h5l1.5-2.5h4.5',
    '!~M12 6.5v5',
    '!~M9.5 9.5L12 12l2.5-2.5',
  ],
};
