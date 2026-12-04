import type { IconDef } from '../types.ts';

export const aperture: IconDef = {
  name: 'aperture',
  category: 'media',
  tags: ['lens', 'shutter', 'photography'],
  motion: 'spin',
  origin: '12 12',
  shapes: [
    '*o12 12 8.5',
    '!~M12 3.5L15.6 14.1',
    '!~M19.4 7.8L12 16.2',
    '!~M19.4 16.2L8.4 14.1',
    '!~M12 20.5L8.4 9.9',
    '!~M4.6 16.2L12 7.8',
    '!~M4.6 7.7L15.6 9.9',
  ],
};
