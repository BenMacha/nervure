import type { IconDef } from '../types.ts';

export const networkSwitch: IconDef = {
  name: 'network-switch',
  category: 'infra',
  tags: ['switch', 'ports', 'network', 'lan'],
  motion: 'flash',
  shapes: [
    '*r2.5 9 19 7 1.5',
    '#^o5.5 12.5 1',
    '!r9 11 2 3 .3',
    '!r12.5 11 2 3 .3',
    '!r16 11 2 3 .3',
    'M6 16v2',
    'M18 16v2',
  ],
};
