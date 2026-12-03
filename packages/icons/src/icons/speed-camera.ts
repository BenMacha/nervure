import type { IconDef } from '../types.ts';

export const speedCamera: IconDef = {
  name: 'speed-camera',
  category: 'traffic',
  tags: ['radar', 'speed', 'control', 'road'],
  motion: 'flash',
  shapes: [
    '*r3 8 12 7 1.5',
    'o9 11.5 2',
    'M15 10l3.5-2v7L15 13',
    'M7 15v5.5',
    '!~M19.5 5.5L21 4',
    '!~M20 9.5h2',
  ],
};
