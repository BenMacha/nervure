import { isNum, legend, type Ctx, type Row } from '../../../core/context.ts';
import { svgEl } from '../../../core/dom.ts';
import { areaPath, curvePath } from '../../../core/path.ts';
import type { ChartDefinition, Cell } from '../../../core/registry.ts';
import type { GasStorageSpec } from '../../../specs/themes-energy.ts';
import { appear, series, tips, trace } from '../../shared.ts';
import { ALERT, halo, names, num, OK, plot, scrub } from './kit.ts';

const nums = (l: (number | null)[] | undefined) => (l ?? []).map((v) => (isNum(v) ? v : null));

function draw(c: Ctx, s: GasStorageSpec): void {
  const periods = s.periods ?? [];
  const data = nums(s.data);
  if (!periods.length || !data.some(isNum)) return;
  const name = s.name ?? 'This year';
  const color = c.color(name, s.color, 0);
  const low = nums(s.low);
  const high = nums(s.high);
  const avg = nums(s.average);
  const hasRange = low.some(isNum) && high.some(isNum);
  const lh =
    c.h >= 170
      ? legend(c, [
          { name, color },
          ...(avg.some(isNum) ? [{ name: 'Average of past years', color: c.theme.muted }] : []),
          ...(hasRange ? [{ name: 'Range of past years', color: c.theme.grid }] : []),
        ])
      : 0;
  const p = plot(
    c,
    names(periods.length),
    { min: 0, max: 100, ticks: c.h >= 200 ? [0, 25, 50, 75, 100] : [0, 50, 100] },
    {
      x: (i) => periods[i] ?? '',
      y: (v) => `${v} %`,
      bottom: lh,
      xGrid: false,
    },
  );
  const g = series(c);
  const pt = (l: (number | null)[]) =>
    l.map((v, i): [number, number] | null => (isNum(v) ? [p.x(i), p.y(Math.max(0, Math.min(100, v)))] : null));
  if (hasRange) {
    const lo = pt(low);
    const hi = pt(high);
    const e = svgEl(
      'path',
      {
        d: areaPath(
          hi.map((q, i) => (q && lo[i] ? q : null)),
          lo.map((q, i) => (q && hi[i] ? q : null)),
          'smooth',
        ),
        fill: c.theme.grid,
        'fill-opacity': 0.9,
        'data-series': 'Range',
      },
      g,
    );
    e.setAttribute('pointer-events', 'none');
    appear(c, e, 0, 600);
  }
  if (avg.some(isNum)) {
    const e = svgEl(
      'path',
      {
        d: curvePath(pt(avg), 'smooth'),
        fill: 'none',
        stroke: c.theme.muted,
        'stroke-width': 1.5,
        'stroke-dasharray': '5 4',
        'data-series': 'Average',
      },
      g,
    );
    e.setAttribute('pointer-events', 'none');
  }
  const pts = pt(data);
  const line = svgEl(
    'path',
    {
      d: curvePath(pts, 'smooth'),
      fill: 'none',
      stroke: color,
      'stroke-width': 2.6,
      'stroke-linecap': 'round',
      'data-series': name,
    },
    g,
  );
  line.setAttribute('pointer-events', 'none');
  trace(c, line, 200, 1300);
  // The last reading, and the target.
  const last = data.reduce<number>((b, v, i) => (isNum(v) ? i : b), -1);
  if (last >= 0 && c.w >= 200) {
    const [x, y] = pts[last]!;
    svgEl('circle', { cx: x, cy: y, r: 4.5, fill: color, stroke: c.theme.surface, 'stroke-width': 1.5 }, g);
    halo(c, x + 7, y - 7, `${num(c, data[last]!)} %`, g, {
      anchor: x > p.R - 50 ? 'end' : 'start',
      size: 12,
      weight: 700,
      fill: c.theme.strong,
    });
  }
  const tk = s.target ? periods.indexOf(s.target.period) : -1;
  if (s.target && tk >= 0) {
    const x = p.x(tk);
    const y = p.y(Math.max(0, Math.min(100, s.target.value)));
    const reached = data.some((v) => isNum(v) && v >= s.target!.value);
    const tc = reached ? OK : ALERT;
    const e = svgEl(
      'path',
      {
        d: `M${x} ${y - 7}L${x + 7} ${y}L${x} ${y + 7}L${x - 7} ${y}Z`,
        fill: c.theme.surface,
        stroke: tc,
        'stroke-width': 2,
        'data-part': 'target',
      },
      g,
    );
    appear(c, e, 1200);
    if (c.w >= 240)
      halo(c, x - 10, y + 4, `Target ${s.target.value} %`, g, { anchor: 'end', size: 11, weight: 600, fill: tc });
    tips(c, e, 'Target', [
      { color: tc, name: s.target.period, value: `${s.target.value} %` },
      { name: '', value: reached ? 'Reached' : 'Not reached yet' },
    ]);
  }
  scrub(
    c,
    p,
    periods.map((_, i) => p.x(i)),
    periods.map((_, i) => (pts[i] ? pts[i][1] : isNum(avg[i]) ? p.y(avg[i]) : p.B)),
    (i) => {
      const rows: Row[] = [];
      if (isNum(data[i])) rows.push({ color, name, value: `${num(c, data[i])} %` });
      if (isNum(avg[i])) rows.push({ color: c.theme.muted, name: 'Average', value: `${num(c, avg[i])} %` });
      if (isNum(low[i]) && isNum(high[i]))
        rows.push({ name: 'Past years', value: `${num(c, low[i])} – ${num(c, high[i])} %` });
      return { title: periods[i], rows };
    },
  );
}

export const gasstorage: ChartDefinition<GasStorageSpec> = {
  draw,
  describe: (s) => {
    const d = nums(s.data);
    const last = [...d].reverse().find(isNum);
    return isNum(last)
      ? `Gas storage ${last} % full${s.target ? `, target ${s.target.value} % by ${s.target.period}` : ''}`
      : 'No storage';
  },
  table: (s) => [
    ['Period', `${s.name ?? 'This year'} (%)`, 'Lowest (%)', 'Highest (%)', 'Average (%)'],
    ...(s.periods ?? []).map((p, i): Cell[] => [
      p,
      s.data?.[i] ?? null,
      s.low?.[i] ?? null,
      s.high?.[i] ?? null,
      s.average?.[i] ?? null,
    ]),
  ],
};
