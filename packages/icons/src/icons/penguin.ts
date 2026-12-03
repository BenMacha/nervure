import type { IconDef } from '../types.ts';

export const penguin: IconDef = {
  name: 'penguin',
  category: 'nature',
  tags: ['penguin', 'bird', 'cold', 'antarctic'],
  motion: 'tilt',
  shapes: [
    '*~M12 3c3 0 5 3 5 7v6c0 3-2.2 5-5 5s-5-2-5-5v-6c0-4 2-7 5-7z',
    '*%~M12 8c1.8 0 3 2 3 4.5v4c0 2-1.3 3-3 3s-3-1-3-3v-4C9 10 10.2 8 12 8z',
    '#^o10.5 6.5 .7',
    '#^o13.5 6.5 .7',
    '!M11 8.5h2l-1 1z',
  ],
  colors: ['#212529', '#f59f00', '#f1f3f5', '#1c7ed6'],
};
