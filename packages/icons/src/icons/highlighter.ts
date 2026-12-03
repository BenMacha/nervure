import type { IconDef } from '../types.ts';

export const highlighter: IconDef = {
  name: 'highlighter',
  category: 'text',
  tags: ['marker', 'highlight', 'pen', 'emphasis'],
  motion: 'swing',
  origin: '13 17',
  shapes: [
    '*~M14.5 4l5.5 5.5-7 7-5.5-5.5z',
    '~M7.5 11l-2.5 6.5 2 2L13 17',
    '!M4 21h7',
  ],
};
