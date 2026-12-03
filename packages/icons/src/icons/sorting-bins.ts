import type { IconDef } from '../types.ts';

export const sortingBins: IconDef = {
  name: 'sorting-bins',
  category: 'facilities',
  tags: ['recycling', 'waste', 'sorting', 'bins'],
  motion: 'pop',
  shapes: [
    '*1^r3 9 5 11 1',
    '*2^r9.5 9 5 11 1',
    '*4^r16 9 5 11 1',
    'M2.5 9h19',
  ],
  colors: ['#fab005', '#2b8a3e', '#e9ecef', '#1c7ed6'],
};
