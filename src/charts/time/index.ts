import { registerChart } from '../../core/registry.ts';
import { clock } from './clock.ts';
import { gantt } from './gantt.ts';
import { milestones } from './milestones.ts';
import { spiral } from './spiral.ts';

registerChart('spiral', spiral);
registerChart('gantt', gantt);
registerChart('milestones', milestones);
registerChart('clock', clock);
