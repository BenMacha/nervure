import type { IconDef } from '../types.ts';

export const hospitalBed: IconDef = {
  name: 'hospital-bed',
  category: 'health',
  tags: ['patient', 'care', 'clinic', 'ward'],
  motion: 'pulse',
  shapes: [
    'M3 19V6',
    'M3 15h18v4',
    '*M7 11.5h14V15H7z',
    '!~M15 4.5v4',
    '!~M13 6.5h4',
  ],
};
