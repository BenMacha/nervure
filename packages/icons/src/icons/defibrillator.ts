import type { IconDef } from '../types.ts';

export const defibrillator: IconDef = {
  name: 'defibrillator',
  category: 'facilities',
  tags: ['aed', 'heart', 'emergency', 'first aid'],
  motion: 'flash',
  shapes: [
    '*M12 20.5l-7-7a4.3 4.3 0 0 1 7-5 4.3 4.3 0 0 1 7 5z',
    '!~M12.5 9.5l-2 3.5h3l-2 3.5',
  ],
  colors: ['#2b8a3e', '#fab005', '#d3f9d8', '#c92a2a'],
};
