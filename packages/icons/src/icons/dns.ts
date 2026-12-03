import type { IconDef } from '../types.ts';

export const dns: IconDef = {
  name: 'dns',
  category: 'infra',
  tags: ['dns', 'domain', 'name server', 'resolve'],
  motion: 'pulse',
  shapes: [
    '*o12 7.5 4.5',
    'M7.5 7.5h9',
    'M12 3c1.3 1.3 1.8 2.8 1.8 4.5s-.5 3.2-1.8 4.5',
    'M12 3c-1.3 1.3-1.8 2.8-1.8 4.5s.5 3.2 1.8 4.5',
    'M12 12v3.5',
    '*!r4 15.5 16 5 1.5',
    '!#^o7 18 .8',
    'M10 18h7',
  ],
};
