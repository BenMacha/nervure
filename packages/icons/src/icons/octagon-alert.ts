import type { IconDef } from '../types.ts';

export const octagonAlert: IconDef = {
  name: 'octagon-alert',
  category: 'status',
  tags: ['alert', 'critical', 'stop', 'incident'],
  motion: 'shake',
  shapes: [
    '*~M8.3 3h7.4L21 8.3v7.4L15.7 21H8.3L3 15.7V8.3z',
    '!~M12 7.5V13',
    '!#~o12 16.5 1.2',
  ],
};
