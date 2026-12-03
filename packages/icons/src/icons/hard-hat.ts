import type { IconDef } from '../types.ts';

export const hardHat: IconDef = {
  name: 'hard-hat',
  category: 'facilities',
  tags: ['works', 'construction', 'safety', 'helmet'],
  motion: 'bounce',
  shapes: [
    '*~M3.5 16a8.5 8.5 0 0 1 17 0z',
    '~M2.5 16h19v2.5h-19z',
    '!~M10 7.5V12',
    '!~M14 7.5V12',
  ],
  colors: ['#1c2b4a', '#e67700', '#ffe066', '#fab005'],
};
