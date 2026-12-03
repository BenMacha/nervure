import type { IconDef } from '../types.ts';

export const stopSign: IconDef = {
  name: 'stop-sign',
  category: 'traffic',
  tags: ['stop', 'halt', 'road sign', 'traffic'],
  motion: 'pulse',
  shapes: [
    '*M8.5 3h7L21 8.5v7L15.5 21h-7L3 15.5v-7z',
    '!~M8 12h8',
  ],
  colors: ['#c92a2a', '#ffffff', '#ffc9c9', '#343a40'],
};
