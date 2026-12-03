import type { IconDef } from '../types.ts';

export const signpost: IconDef = {
  name: 'signpost',
  category: 'traffic',
  tags: ['directions', 'sign', 'way', 'crossroads'],
  motion: 'swing',
  origin: '12 21',
  shapes: [
    'M12 21V3',
    '*~M12 5h6.5l2 2-2 2H12',
    '*~M12 11H5.5l-2 2 2 2H12',
  ],
};
