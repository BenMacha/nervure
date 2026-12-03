import type { IconDef } from '../types.ts';

export const snowflake: IconDef = {
  name: 'snowflake',
  category: 'weather',
  tags: ['snow', 'winter', 'cold', 'frost'],
  motion: 'spin',
  shapes: [
    '~M12 3v18',
    '~M4.2 7.5l15.6 9',
    '~M4.2 16.5l15.6-9',
    '!~M10 4.5l2 2 2-2',
    '!~M10 19.5l2-2 2 2',
  ],
};
