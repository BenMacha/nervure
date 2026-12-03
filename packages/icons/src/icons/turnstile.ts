import type { IconDef } from '../types.ts';

export const turnstile: IconDef = {
  name: 'turnstile',
  category: 'facilities',
  tags: ['access gate', 'entrance', 'security', 'badge'],
  motion: 'swing',
  origin: '9 12',
  shapes: [
    '*M3 21V8a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v13',
    '!~M9 12h9',
    'M19 6v15',
  ],
};
