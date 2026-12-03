import type { IconDef } from '../types.ts';

export const usbDrive: IconDef = {
  name: 'usb-drive',
  category: 'tools',
  tags: ['usb stick', 'flash drive', 'storage'],
  motion: 'nudge',
  dir: 'u',
  shapes: [
    '*~r8 9 8 12 1.5',
    '~r9.5 3 5 6 .5',
    '!r10.5 4.5 1 1 .2',
    '!r12.5 4.5 1 1 .2',
  ],
};
