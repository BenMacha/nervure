import type { IconDef } from '../types.ts';

export const stickyNote: IconDef = {
  name: 'sticky-note',
  category: 'files',
  tags: ['memo', 'note', 'post-it'],
  motion: 'write',
  shapes: [
    '*M5 3.5h14A1.5 1.5 0 0 1 20.5 5v9.5l-6 6H5A1.5 1.5 0 0 1 3.5 19V5A1.5 1.5 0 0 1 5 3.5z',
    '!M14.5 20.5V16a1.5 1.5 0 0 1 1.5-1.5h4.5',
    '~M7.5 8.5h9',
    '~M7.5 12h6',
  ],
};
