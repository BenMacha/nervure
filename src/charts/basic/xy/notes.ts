import { isNum, note, refLine, type Ctx } from '../../../core/context.ts';
import type { Plan } from './plan.ts';

/** Reference lines and notes. */
export function drawNotes(c: Ctx, plan: Plan): void {
  const { H, L, R, T, B, value, atX } = plan;
  const box = { L, R, T, B };
  c.lines.forEach((l) => {
    const p = atX(l.at);
    if (p !== null) refLine(c, l, p, !H, box);
    else if (isNum(l.value) && l.at === undefined && value[l.axis ?? 0])
      refLine(c, l, value[l.axis ?? 0](l.value), H, box);
  });
  c.notes.forEach((x) => {
    const p = atX(x.at);
    const y = value[x.axis ?? 0];
    if (p !== null && y) note(c, H ? y(x.value) : p, H ? p : y(x.value), x);
  });
}
