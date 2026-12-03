import type { IconDef } from '../types.ts';

export const donut: IconDef = {
  name: 'donut',
  category: 'food',
  tags: ['donut', 'doughnut', 'sweet', 'snack'],
  motion: 'spin',
  shapes: [
    '*~o12 12 8',
    '~o12 12 2.5',
    '!^M8 7.5l1 .5',
    '!^M15.5 8l.8-.6',
    '!^M16.5 14l.8.6',
    '!^M7 14.5l.9-.4',
  ],
  colors: ['#c2255c', '#fab005', '#fcc2d7', '#1c7ed6'],
};
