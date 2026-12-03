import type { IconDef } from '../types.ts';

export const windTurbine: IconDef = {
  name: 'wind-turbine',
  category: 'weather',
  tags: ['wind power', 'renewable', 'energy', 'turbine'],
  motion: 'spin',
  origin: '12 11',
  shapes: [
    'M12 11v10',
    'M9 21h6',
    '~M12 11V3.5',
    '~M12 11l6.5 3.75',
    '~M12 11l-6.5 3.75',
    '#o12 11 1.3',
  ],
};
