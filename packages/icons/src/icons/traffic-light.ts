import type { IconDef } from '../types.ts';

export const trafficLight: IconDef = {
  name: 'traffic-light',
  category: 'traffic',
  tags: ['signal', 'road', 'stop', 'go'],
  motion: 'pop',
  shapes: [
    'r8 2.5 8 19 3',
    '4#^o12 7 1.7',
    '3#^o12 12 1.7',
    '2#^o12 17 1.7',
  ],
  colors: ['#343a40', '#2f9e44', '#fab005', '#e03131'],
};
