import type { IconDef } from '../types.ts';

export const externalLink: IconDef = {
  name: 'external-link',
  category: 'ui',
  tags: ['open', 'new window', 'outside'],
  motion: 'nudge',
  dir: 'ur',
  shapes: [
    'M18.5 13.5v5a1.5 1.5 0 0 1-1.5 1.5H5.5A1.5 1.5 0 0 1 4 18.5V7a1.5 1.5 0 0 1 1.5-1.5h5',
    '!~M14 4h6v6',
    '!~M20 4l-9 9',
  ],
};
