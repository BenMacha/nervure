import type { IconDef } from '../types.ts';

export const barcodeScan: IconDef = {
  name: 'barcode-scan',
  category: 'commerce',
  tags: ['scanner', 'checkout', 'product code'],
  motion: 'pulse',
  shapes: [
    'M3.5 8V5.5a2 2 0 0 1 2-2H8',
    'M16 3.5h2.5a2 2 0 0 1 2 2V8',
    'M20.5 16v2.5a2 2 0 0 1-2 2H16',
    'M8 20.5H5.5a2 2 0 0 1-2-2V16',
    'M8 8.5v7',
    'M11 8.5v7',
    'M13.5 8.5v7',
    'M16 8.5v7',
    '!~M2.5 12h19',
  ],
};
