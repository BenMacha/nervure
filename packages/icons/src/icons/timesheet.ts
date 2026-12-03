import type { IconDef } from '../types.ts';

export const timesheet: IconDef = {
  name: 'timesheet',
  category: 'business',
  tags: ['timesheet', 'hours', 'time', 'tracking'],
  motion: 'spin',
  origin: '12 15',
  shapes: [
    '*M14 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8z',
    'M13.5 3.5v5h5',
    '*!~o12 15 3.5',
    '!~M12 13.3V15l1.2.8',
  ],
};
