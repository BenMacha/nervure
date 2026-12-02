import { isNum, text, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { areaPath, curvePath } from '../../core/path.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import { niceDomain } from '../../core/scale.ts';
import type { GrowthSpec } from '../../specs/health.ts';
import { appear, series, tips, trace } from '../shared.ts';
import { at, plot } from './kit.ts';

const clean = (s: GrowthSpec) => {
  const ages = (s.ages ?? []).filter(isNum);
  const curves = (s.curves ?? []).filter((k) => k.data?.length >= ages.length && ages.length > 1);
  const child = (s.child ?? []).filter((d) => isNum(d.age) && isNum(d.value)).sort((a, b) => a.age - b.age);
  return { ages, curves, child };
};
/** "18 months" → "1 y 6 m". */
export const age = (m: number): string => {
  const y = Math.floor(m / 12);
  const r = Math.round(m % 12);
  return y ? `${y} y${r ? ` ${r} m` : ''}` : `${r} m`;
};
/** Where a measure sits among the curves: "P50–P85", "below P3". */
export function among(s: GrowthSpec, a: number, v: number): string {
  const { ages, curves } = clean(s);
  const values = curves.map((k) => at(ages, k.data, a));
  if (!values.length || values.some((x) => x === null)) return '';
  const k = values.filter((x) => v >= x!).length;
  return k === 0
    ? `below ${curves[0].name}`
    : k === curves.length
      ? `above ${curves.at(-1)!.name}`
      : `${curves[k - 1].name}–${curves[k].name}`;
}

function draw(c: Ctx, s: GrowthSpec): void {
  const { ages, curves, child } = clean(s);
  const unit = s.unit ?? '';
  const values = [...curves.flatMap((k) => k.data.slice(0, ages.length)), ...child.map((d) => d.value)].filter(isNum);
  if (!values.length) return;
  const span = [...ages, ...child.map((d) => d.age)];
  const xd = niceDomain(span, { count: Math.max(2, Math.floor(c.w / 80)) });
  xd.min = Math.min(...span);
  xd.max = Math.max(...span);
  xd.ticks = xd.ticks.filter((t) => t >= xd.min && t <= xd.max);
  const yd = niceDomain(values, { count: Math.max(2, Math.floor(c.h / 55)) });
  const p = plot(c, xd, yd, {
    xTitle: s.xLabel ?? 'Age (months)',
    yTitle: s.yLabel ?? unit,
    right: c.w > 360 ? 40 : 26,
  });
  const hue = c.color('curves', undefined, 5);
  const line = (k: (typeof curves)[number]) =>
    ages.map((a, i): [number, number] | null => (isNum(k.data[i]) ? [p.x(a), p.y(k.data[i])] : null));
  const mid = Math.floor(curves.length / 2);
  curves.slice(1).forEach((k, i) => {
    const e = svgEl(
      'path',
      {
        d: areaPath(line(k), line(curves[i]), 'smooth'),
        fill: hue,
        'fill-opacity': 0.06 + 0.07 * (1 - Math.abs(i + 0.5 - mid) / Math.max(1, mid)),
      },
      p.back,
    );
    appear(c, e, 0, 600);
  });
  let last = Infinity;
  curves.forEach((k, i) => {
    const e = svgEl(
      'path',
      {
        d: curvePath(line(k), 'smooth'),
        fill: 'none',
        stroke: hue,
        'stroke-width': i === mid ? 2 : 1,
        'stroke-opacity': i === mid ? 0.9 : 0.55,
        'stroke-dasharray': i === mid ? undefined : '4 3',
      },
      p.back,
    );
    trace(c, e, i * 60, 900);
    const v = k.data[ages.length - 1];
    if (!isNum(v)) return;
    const y = Math.min(p.y(v) + 4, last - 11);
    last = y;
    text(c, p.R + 4, y, k.name, p.back, { size: 10, fill: c.theme.muted });
  });
  if (!child.length) return;
  const g = series(c);
  const color = c.color('child', undefined, 1);
  const pts = child.map((d): [number, number] => [p.x(d.age), p.y(Math.max(yd.min, Math.min(yd.max, d.value)))]);
  const path = svgEl(
    'path',
    { d: curvePath(pts, 'linear'), fill: 'none', stroke: color, 'stroke-width': 2.2, 'data-series': 'child' },
    g,
  );
  path.setAttribute('pointer-events', 'none');
  trace(c, path, 500, 900);
  child.forEach((d, i) => {
    const e = svgEl(
      'circle',
      { cx: pts[i][0], cy: pts[i][1], r: 4.5, fill: color, stroke: c.theme.halo, 'stroke-width': 1.5 },
      g,
    );
    appear(c, e, 600 + i * 60, 300);
    const where = among(s, d.age, d.value);
    tips(c, e, age(d.age), [
      { color, name: '', value: `${c.fmt(d.value)}${unit ? ` ${unit}` : ''}` },
      ...(where ? [{ name: where }] : []),
    ]);
  });
}

export const growth: ChartDefinition<GrowthSpec> = {
  draw,
  describe: (s) => {
    const d = clean(s).child.at(-1);
    return d
      ? `${clean(s).child.length} measures; at ${age(d.age)}: ${d.value}${s.unit ? ` ${s.unit}` : ''}, ${among(s, d.age, d.value)}`
      : 'No measure';
  },
  table: (s) => [
    ['Age (months)', 'Value', 'Percentiles'],
    ...clean(s).child.map((d): Cell[] => [d.age, d.value, among(s, d.age, d.value)]),
  ],
};
