import type { IconDef } from '../types.ts';

export const trumpet: IconDef = {
  name: 'trumpet',
  category: 'events',
  tags: ['brass', 'fanfare', 'music'],
  motion: 'flash',
  shapes: [
    'M3 12h10',
    '*M13 12l7.5-5v10z',
    '!^M6 12V8.5',
    '!^M8.5 12V8.5',
    '!^M11 12V8.5',
    'M4.5 12v2.5A1.5 1.5 0 0 0 6 16h5.5',
  ],
};
