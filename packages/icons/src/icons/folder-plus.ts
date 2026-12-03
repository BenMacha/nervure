import type { IconDef } from '../types.ts';

export const folderPlus: IconDef = {
  name: 'folder-plus',
  category: 'files',
  tags: ['new folder', 'directory', 'add'],
  motion: 'pop',
  shapes: [
    '*M3.5 18V6A1.5 1.5 0 0 1 5 4.5h4.5l2 2.5H19A1.5 1.5 0 0 1 20.5 8.5V18a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18z',
    '!~M12 10.5v6',
    '!~M9 13.5h6',
  ],
};
