import type { IconDef } from '../types.ts';

export const fileDown: IconDef = {
  name: 'file-down',
  category: 'files',
  tags: ['download file', 'export', 'save'],
  motion: 'drop',
  shapes: [
    '*M14 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8z',
    'M13.5 3.5v5h5',
    '!~M12 11v6',
    '!~M9.5 14.5L12 17l2.5-2.5',
  ],
};
