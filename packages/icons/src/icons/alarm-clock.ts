import type { IconDef } from '../types.ts';

export const alarmClock: IconDef = {
  name: 'alarm-clock',
  category: 'ui',
  tags: ['alarm', 'wake up', 'reminder', 'time'],
  motion: 'ring',
  origin: '12 13',
  shapes: [
    '*~o12 13 7.5',
    '~M12 9.5V13l2.5 1.5',
    '~M5 3.5L2.5 6',
    '~M19 3.5L21.5 6',
  ],
};
