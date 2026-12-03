import type { IconDef } from '../types.ts';

export const handSanitizer: IconDef = {
  name: 'hand-sanitizer',
  category: 'health',
  tags: ['hygiene', 'clean', 'gel', 'wash'],
  motion: 'pulse',
  shapes: [
    '*r7.5 10 9 10.5 2',
    'M10 10V6.5h4V10',
    'M14 5h3',
    '!~M12 13v4',
    '!~M10 15h4',
  ],
};
