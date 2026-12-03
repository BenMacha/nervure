import type { IconDef } from '../types.ts';

export const dataCenter: IconDef = {
  name: 'data-center',
  category: 'infra',
  tags: ['datacenter', 'hosting', 'racks', 'infrastructure'],
  motion: 'flash',
  shapes: [
    '*r3 4 8 16 1',
    '*r13 4 8 16 1',
    'M3 9.5h8',
    'M3 14.5h8',
    'M13 9.5h8',
    'M13 14.5h8',
    '!#^o5.5 7 .8',
    '!#^o15.5 7 .8',
    '!#^o5.5 12 .8',
    '!#^o15.5 12 .8',
    'M2 21.5h20',
  ],
};
