import type { IconDef } from '../types.ts';

export const sslCertificate: IconDef = {
  name: 'ssl-certificate',
  category: 'security',
  tags: ['ssl', 'tls', 'https', 'certificate'],
  motion: 'pop',
  shapes: [
    '*r3 4 17 12 1.5',
    'M6.5 8h10',
    'M6.5 11h5',
    '*!r14.5 14 6 6 1',
    '!M16 14v-1.5a1.5 1.5 0 0 1 3 0V14',
  ],
};
