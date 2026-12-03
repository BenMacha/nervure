import type { IconDef } from '../types.ts';

export const solarPanel: IconDef = {
  name: 'solar-panel',
  category: 'weather',
  tags: ['solar', 'renewable', 'energy', 'sun'],
  motion: 'pulse',
  shapes: [
    '*M4 15.5l2-7h12l2 7z',
    'M5 12h14',
    'M10 8.5l-.5 7',
    'M14 8.5l.5 7',
    'M12 15.5v4.5',
    'M8.5 20h7',
    '!~o18.5 4 1.6',
  ],
};
