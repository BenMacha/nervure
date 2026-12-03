import type { IconDef } from '../types.ts';

export const chargingStation: IconDef = {
  name: 'charging-station',
  category: 'traffic',
  tags: ['ev', 'electric car', 'charge', 'plug'],
  motion: 'flash',
  shapes: [
    'r4 4 9 16.5 1.5',
    'M2.5 20.5h12',
    '*M6 7h5v4H6z',
    'M13 9h2.5a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 0 3 0V8l-2.5-2.5',
    '!~M9 13.5l-1.5 2.5h3L9 18.5',
  ],
};
