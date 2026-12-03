import type { IconDef } from '../types.ts';

export const textCursor: IconDef = {
  name: 'text-cursor',
  category: 'text',
  tags: ['caret', 'type', 'input', 'edit'],
  motion: 'blink',
  shapes: [
    'M9 4.5h6',
    'M9 19.5h6',
    '!~M12 4.5v15',
  ],
};
