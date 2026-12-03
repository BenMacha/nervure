import type { IconDef } from '../types.ts';

export const shipWheel: IconDef = {
  name: 'ship-wheel',
  category: 'infra',
  tags: ['helm', 'orchestrator', 'wheel', 'navigate'],
  motion: 'spin',
  shapes: [
    '~o12 12 7',
    '*~o12 12 2.5',
    '~M12 2.5v7',
    '~M12 14.5v7',
    '~M2.5 12h7',
    '~M14.5 12h7',
    '~M5.3 5.3l5 5',
    '~M13.7 13.7l5 5',
    '~M18.7 5.3l-5 5',
    '~M10.3 13.7l-5 5',
  ],
};
