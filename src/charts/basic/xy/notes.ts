import { isNum, note, refLine, type Ctx } from '../../../core/context.ts';
import type { Plan } from './plan.ts';

/** Reference lines and notes. */
export function drawNotes(c: Ctx, plan: Plan): void {
  const { s, H, L, R, T, B, value, centre } = plan;
  const box = { L, R, T, B };
  c.lines.forEach((l) => {
    const i = l.at === undefined ? -1 : s.categories.indexOf(String(l.at));
    if (i >= 0) refLine(c, l, centre(i), !H, box);
    else if (isNum(l.value) && l.at === undefined && value[l.axis ?? 0])
      refLine(c, l, value[l.axis ?? 0](l.value), H, box);
  });
  c.notes.forEach((x) => {
    const i = s.categories.indexOf(String(x.at));
    const y = value[x.axis ?? 0];
    if (i >= 0 && y) note(c, H ? y(x.value) : centre(i), H ? centre(i) : y(x.value), x);
  });
}
