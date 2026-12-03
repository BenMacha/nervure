import type { IconDef } from '../types.ts';

export const doorOpen: IconDef = {
  name: 'door-open',
  category: 'realestate',
  tags: ['open door', 'entrance', 'welcome', 'access'],
  motion: 'nudge',
  dir: 'l',
  shapes: [
    'M3.5 20.5h17',
    'M13 4.5h4v16',
    '*~M13 3.5l-6 1.5v15l6 1v-3',
    '!#~o11 12.5 .8',
  ],
};
