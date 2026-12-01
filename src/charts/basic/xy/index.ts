import type { Ctx } from '../../../core/context.ts';
import { svgEl } from '../../../core/dom.ts';
import type { ChartDefinition } from '../../../core/registry.ts';
import { isoDate, toTime } from '../../../core/time.ts';
import type { XYSpec } from '../../../types.ts';
import { drawAxes } from './axes.ts';
import { drawBars } from './bars.ts';
import { drawLines } from './lines.ts';
import { drawNotes } from './notes.ts';
import { drawZones } from './zones.ts';
import { makePlan } from './plan.ts';
import { makeReadable } from './reading.ts';

function draw(c: Ctx, spec: XYSpec): void {
  const plan = makePlan(c, spec);
  drawAxes(c, plan);
  drawZones(c, plan);
  const marks = svgEl('g', { 'data-part': 'series' }, c.svg);
  drawBars(c, plan, marks);
  drawLines(c, plan, marks);
  drawNotes(c, plan);
  makeReadable(c, plan);
}

export const xy: ChartDefinition<XYSpec> = {
  draw,
  describe: (s) => `${s.series.map((x) => x.name).join(', ')} (${s.categories.length})`,
  table: (s) => [
    ['', ...s.series.flatMap((x) => (x.kind === 'band' ? [`${x.name} (low)`, x.name] : [x.name]))],
    ...s.categories.map((k, i) => [
      k instanceof Date ? isoDate(toTime(k) ?? 0) : k,
      ...s.series.flatMap((x) => (x.kind === 'band' ? [x.low?.[i] ?? null, x.data[i] ?? null] : [x.data[i] ?? null])),
    ]),
  ],
};
