import type { IconDef } from '../types.ts';

export const signalBars: IconDef = {
  name: 'signal-bars',
  category: 'flow',
  tags: ['signal', 'reception', 'strength', 'network'],
  motion: 'grow',
  shapes: [
    '!^M5 20v-3',
    '!^M9.5 20v-6',
    '!^M14 20v-9',
    '!^M18.5 20V5',
  ],
};
