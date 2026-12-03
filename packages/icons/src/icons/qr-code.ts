import type { IconDef } from '../types.ts';

export const qrCode: IconDef = {
  name: 'qr-code',
  category: 'commerce',
  tags: ['scan', 'code', 'link', 'pay'],
  motion: 'pop',
  shapes: [
    '*r3.5 3.5 7 7 1.5',
    '*r13.5 3.5 7 7 1.5',
    '*r3.5 13.5 7 7 1.5',
    '!#^r14 14 2.5 2.5 .5',
    '!#^r17.5 17.5 2.5 2.5 .5',
    '!#^r14 17.5 2.5 2.5 .5',
    '!#^r17.5 14 2.5 2.5 .5',
  ],
};
