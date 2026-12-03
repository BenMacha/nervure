import type { IconDef } from '../types.ts';

export const christmasTree: IconDef = {
  name: 'christmas-tree',
  category: 'events',
  tags: ['christmas', 'tree', 'holidays', 'winter'],
  motion: 'flicker',
  shapes: [
    '*M12 2.5l5 6h-2.5l4.5 5.5h-3l4 5H4l4-5H5l4.5-5.5H7z',
    'M12 19v2.5',
    '!#^o10 12 .8',
    '!#^o14 15.5 .8',
    '!#^o11 17 .8',
    '!#^o13 8.5 .7',
  ],
  colors: ['#2b8a3e', '#e03131', '#b2f2bb', '#fab005'],
};
