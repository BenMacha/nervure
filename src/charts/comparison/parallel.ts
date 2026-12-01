import { isNum, legend, text, type Ctx, type Row } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import { curvePath } from '../../core/path.ts';
import { linear, niceDomain } from '../../core/scale.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { ParallelSpec } from '../../specs/comparison.ts';
import { series, trace, tips, row } from '../shared.ts';

function draw(c: Ctx, s: ParallelSpec): void {
  const n = s.axes.length;
  if (!n) return;
  const groups = [...new Set(s.data.map((d) => d.group).filter((x): x is string => !!x))];
  const paint = (d: ParallelSpec['data'][number], i: number) =>
    c.color(d.group ?? d.name, d.color, d.group ? groups.indexOf(d.group) : i);
  const bottom =
    groups.length > 1
      ? legend(
          c,
          groups.map((name, i) => ({ name, color: c.color(name, s.data.find((d) => d.group === name)?.color, i) })),
          true,
        )
      : 0;
  const T = 28;
  const B = c.h - bottom - 12;
  const x = (i: number) => (n === 1 ? c.w / 2 : 36 + ((c.w - 72) * i) / (n - 1));
  const domains = s.axes.map((_, i) => niceDomain(s.data.map((d) => d.values[i]).filter(isNum), { count: 4 }));
  const y = domains.map((d) => linear(d, B, T));
  const g = series(c);
  s.data.forEach((d, i) => {
    if (d.group && c.hidden.has(d.group)) return;
    const color = paint(d, i);
    const e = svgEl(
      'path',
      {
        d: curvePath(
          s.axes.map((_, k): [number, number] | null => (isNum(d.values[k]) ? [x(k), y[k](d.values[k])] : null)),
          'smooth',
        ),
        fill: 'none',
        stroke: color,
        'stroke-width': 1.8,
        'stroke-opacity': 0.65,
        'data-series': d.name,
      },
      g,
    );
    trace(c, e, Math.min(700, i * 25));
    tips(
      c,
      e,
      d.name,
      s.axes.flatMap((a, k): Row[] => (isNum(d.values[k]) ? [row(c, k ? undefined : color, a, d.values[k])] : [])),
    );
  });
  s.axes.forEach((a, i) => {
    svgEl('line', { x1: x(i), x2: x(i), y1: T, y2: B, stroke: c.theme.muted }, g);
    text(
      c,
      Math.max(30, Math.min(c.w - 30, x(i))),
      14,
      fit(a, (c.w - 72) / Math.max(1, n - 1) - 6, 11, c.theme.font),
      g,
      { anchor: 'middle', size: 11, weight: 600, fill: c.theme.strong },
    );
    domains[i].ticks.forEach((t) => {
      text(c, x(i) - 6, y[i](t) + 3, c.fmt(t), g, { anchor: 'end', size: 9, fill: c.theme.muted }).setAttribute(
        'style',
        `pointer-events:none;paint-order:stroke;stroke:${c.theme.surface};stroke-width:3px`,
      );
    });
  });
}

export const parallel: ChartDefinition<ParallelSpec> = {
  draw,
  describe: (s) => `${s.data.length} lines, ${s.axes.join(', ')}`,
  table: (s) => [['Name', ...s.axes], ...s.data.map((d) => [d.name, ...s.axes.map((_, i) => d.values[i] ?? null)])],
};
