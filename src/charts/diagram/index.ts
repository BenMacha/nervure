import { registerChart } from '../../core/registry.ts';
import { cycle } from './cycle.ts';
import { er } from './er.ts';
import { events } from './events.ts';
import { fishbone } from './fishbone.ts';
import { kanban } from './kanban.ts';
import { flowchart } from './flowchart.ts';
import { mindmap } from './mindmap.ts';
import { orgchart } from './orgchart.ts';
import { quadrant } from './quadrant.ts';
import { sequence } from './sequence.ts';
import { steps } from './steps.ts';
import { triangle } from './triangle.ts';
// diagrams, batch D
import { decision } from './decision.ts';
import { journey } from './journey.ts';
import { pyramid } from './pyramid.ts';
import { roadmap } from './roadmap.ts';
import { swimlane } from './swimlane.ts';
import { swot } from './swot.ts';
import { wbs } from './wbs.ts';

registerChart('cycle', cycle);
registerChart('er', er);
registerChart('events', events);
registerChart('fishbone', fishbone);
registerChart('flowchart', flowchart);
registerChart('kanban', kanban);
registerChart('mindmap', mindmap);
registerChart('orgchart', orgchart);
registerChart('quadrant', quadrant);
registerChart('sequence', sequence);
registerChart('steps', steps);
registerChart('triangle', triangle);

// diagrams, batch D
registerChart('decision', decision);
registerChart('journey', journey);
registerChart('pyramid', pyramid);
registerChart('roadmap', roadmap);
registerChart('swimlane', swimlane);
registerChart('swot', swot);
registerChart('wbs', wbs);
