import type { IconDef } from '../types.ts';

export const pumpkin: IconDef = {
  name: 'pumpkin',
  category: 'events',
  tags: ['pumpkin', 'halloween', 'autumn', 'harvest'],
  motion: 'bounce',
  shapes: [
    '*~M12 7c-4.5 0-8 2.8-8 6.5S7.5 20 12 20s8-2.8 8-6.5S16.5 7 12 7z',
    '~M12 7c-2 1.5-3 4-3 6.5s1 5 3 6.5',
    '~M12 7c2 1.5 3 4 3 6.5s-1 5-3 6.5',
    '!~M12 7c0-1.5.5-2.8 2-3.5',
  ],
  colors: ['#e8590c', '#2f9e44', '#ffc078', '#5c940d'],
};
