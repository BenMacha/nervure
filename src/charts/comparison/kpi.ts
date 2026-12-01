import { gradient, isNum, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import { areaPath, curvePath } from '../../core/path.ts';
import { linear } from '../../core/scale.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { KpiSpec } from '../../specs/comparison.ts';
import { series, trace } from '../shared.ts';

function draw(c: Ctx, s: KpiSpec): void {
  const F = c.theme.font;
  const value = `${c.fmt(s.value)}${s.unit ?? ''}`;
  const big = Math.max(18, Math.min(46, c.h * 0.3, (c.w - 12) / Math.max(1, value.length * 0.58)));
  const color = c.color(s.label, s.color, 0);
  const g = series(c);
  text(c, 0, 16, fit(s.label, c.w, 13, F), g, { size: 13, fill: c.theme.muted });
  text(c, 0, 24 + big, value, g, { size: big, weight: 700, fill: c.theme.strong });
  let y = 24 + big;
  if (s.previous !== undefined && s.previous !== 0) {
    const f = (s.value - s.previous) / Math.abs(s.previous);
    const good = s.lowerIsBetter ? f <= 0 : f >= 0;
    y += 22;
    text(c, 0, y, `${f >= 0 ? '+' : '\u2212'}${c.fmt(Math.abs(Math.round(f * 1000) / 10))} %`, g, {
      size: 13,
      weight: 600,
      fill: good ? '#22796f' : '#b5364a',
    }).setAttribute('data-direction', f >= 0 ? 'up' : 'down');
  }
  const trend = s.trend?.filter(isNum) ?? [];
  if (trend.length < 2 || c.h - y < 26) return;
  const lo = Math.min(...trend);
  const hi = Math.max(...trend);
  const Y = linear({ min: lo, max: hi === lo ? lo + 1 : hi, ticks: [] }, c.h - 4, y + 12);
  const points = trend.map((v, i): [number, number] => [2 + ((c.w - 4) * i) / (trend.length - 1), Y(v)]);
  svgEl(
    'path',
    {
      d: areaPath(
        points,
        points.map(([x]): [number, number] => [x, c.h]),
        'smooth',
      ),
      fill: gradient(c, color, 0.25, 0.02),
    },
    g,
  );
  trace(c, svgEl('path', { d: curvePath(points, 'smooth'), fill: 'none', stroke: color, 'stroke-width': 2 }, g));
}

export const kpi: ChartDefinition<KpiSpec> = {
  draw,
  describe: (s) => `${s.label} ${s.value}${s.unit ?? ''}`,
  table: (s) => [
    ['Label', 'Value', 'Previous'],
    [s.label, s.value, s.previous ?? null],
  ],
};
