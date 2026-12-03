import type { IconDef } from '../types.ts';

export const folderLock: IconDef = {
  name: 'folder-lock',
  category: 'files',
  tags: ['private folder', 'locked', 'secure files'],
  motion: 'blink',
  shapes: [
    '*~M3.5 7A1.5 1.5 0 0 1 5 5.5h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v8.5A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18z',
    '!r10 12.5 4 3.5 .5',
    '!M10.8 12.5v-1a1.2 1.2 0 0 1 2.4 0v1',
  ],
};
