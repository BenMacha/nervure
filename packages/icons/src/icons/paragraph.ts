import type { IconDef } from '../types.ts';

export const paragraph: IconDef = {
  name: 'paragraph',
  category: 'text',
  tags: ['pilcrow', 'text', 'block', 'format'],
  motion: 'write',
  shapes: [
    'M11 4.5v15',
    'M15.5 4.5v15',
    '*~M18 4.5h-8a4 4 0 0 0 0 8h1',
  ],
};
