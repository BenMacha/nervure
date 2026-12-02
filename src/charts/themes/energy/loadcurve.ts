import { isNum, legend, text, type Ctx, type Row } from '../../../core/context.ts';
import { svgEl, textWidth } from '../../../core/dom.ts';
import { areaPath, curvePath } from '../../../core/path.ts';
import type { ChartDefinition, Cell } from '../../../core/registry.ts';
import { linear, niceDomain } from '../../../core/scale.ts';
import type { LoadCurveSpec } from '../../../specs/themes-energy.ts';
import { appear, series, trace } from '../../shared.ts';
import { clockTicks, finite, halo, hhmm, minutes, plot, scrub } from './kit.ts';

const PEAK = '#e0603f';
const PRICE = '#9b7fcf';

/** Is the minute `m` of the day inside one of the peak periods? */
export function inPeak(m: number, peak: [string, string][] | undefined): boolean {
  return (peak ?? []).some(([a, b]) => {
    const f = minutes(a);
    const t = minutes(b);
    if (f === null || t === null) return false;
    return f <= t ? m >= f && m < t : m >= f || m < t;
  });
}

function draw(c: Ctx, s: LoadCurveSpec): void {
  const data = s.data ?? [];
  if (!finite(data).length) return;
  const every = isNum(s.every) && s.every > 0 ? s.every : 60;
  const unit = s.unit ?? 'MW';
  const pu = s.priceUnit ?? '€/MWh';
  const price = (s.price ?? []).map((v) => (isNum(v) ? v : null));
  const hasPrice = finite(price).length > 0;
  const color = c.color('Load', s.color, 0);
  const lh =
    c.h >= 170
      ? legend(c, [
          { name: `Load (${unit})`, color },
          ...(hasPrice ? [{ name: `Price (${pu})`, color: PRICE }] : []),
          ...(s.peak?.length ? [{ name: 'Peak hours', color: PEAK }] : []),
        ])
      : 0;
  const t1 = Math.max(every, data.length * every);
  const yd = niceDomain(finite(data), { zero: true, count: Math.max(2, Math.floor(c.h / 60)) });
  const pd = hasPrice ? niceDomain(finite(price), { zero: true, count: yd.ticks.length - 1 }) : null;
  const right = pd && c.w >= 200 ? 14 + Math.max(...pd.ticks.map((t) => textWidth(c.fmt(t), 11, c.theme.font))) : 12;
  const p = plot(c, { min: 0, max: t1, ticks: clockTicks(0, t1, c.w - 80) }, yd, {
    x: (m) => hhmm(m),
    top: 16,
    bottom: lh,
    right,
    yTitle: c.w >= 240 ? unit : undefined,
  });
  // Peak periods as shaded columns.
  const g = series(c);
  for (let m = 0; m < t1; m += every) {
    if (!inPeak(m, s.peak)) continue;
    let e = m;
    while (e < t1 && inPeak(e, s.peak)) e += every;
    svgEl(
      'rect',
      {
        x: p.x(m),
        y: p.T,
        width: p.x(e) - p.x(m),
        height: p.B - p.T,
        fill: PEAK,
        'fill-opacity': 0.08,
        'data-part': 'peak',
      },
      p.back,
    );
    svgEl(
      'rect',
      { x: p.x(m), y: p.T - 4, width: p.x(e) - p.x(m), height: 4, fill: PEAK, 'fill-opacity': 0.7 },
      p.back,
    );
    if (p.x(e) - p.x(m) > 40)
      text(c, (p.x(m) + p.x(e)) / 2, p.T - 8, 'Peak', p.back, { anchor: 'middle', size: 10, weight: 600, fill: PEAK });
    m = e - every;
  }
  const xOf = (i: number) => p.x(i * every + every / 2);
  const pts = data.map((v, i): [number, number] | null => (isNum(v) ? [xOf(i), p.y(v)] : null));
  const area = svgEl(
    'path',
    {
      d: areaPath(
        pts,
        pts.map((q) => (q ? [q[0], p.B] : null)),
        'smooth',
      ),
      fill: color,
      'fill-opacity': 0.18,
    },
    g,
  );
  area.setAttribute('pointer-events', 'none');
  appear(c, area, 500, 600);
  const line = svgEl(
    'path',
    { d: curvePath(pts, 'smooth'), fill: 'none', stroke: color, 'stroke-width': 2.4, 'data-series': 'Load' },
    g,
  );
  line.setAttribute('pointer-events', 'none');
  trace(c, line, 0, 1200);
  if (pd) {
    const py = linear(pd, p.B, p.T);
    if (c.w >= 200) pd.ticks.forEach((t) => text(c, p.R + 6, py(t) + 4, c.fmt(t), p.back, { size: 11, fill: PRICE }));
    const steps: ([number, number] | null)[] = [];
    price.forEach((v, i) => {
      if (!isNum(v)) {
        steps.push(null);
        return;
      }
      steps.push([p.x(i * every), py(v)], [p.x((i + 1) * every), py(v)]);
    });
    const pl = svgEl(
      'path',
      { d: curvePath(steps), fill: 'none', stroke: PRICE, 'stroke-width': 1.6, 'data-series': 'Price' },
      g,
    );
    pl.setAttribute('pointer-events', 'none');
    trace(c, pl, 300, 1200);
  }
  const v = finite(data);
  const top = data.indexOf(Math.max(...v));
  if (top >= 0 && c.w >= 200) {
    const [x, y] = pts[top]!;
    svgEl('circle', { cx: x, cy: y, r: 4, fill: color, stroke: c.theme.surface, 'stroke-width': 1.5 }, g);
    halo(c, x > p.R - 80 ? x - 7 : x + 7, Math.max(p.T + 10, y - 6), `Peak ${c.fmt(data[top]!)} ${unit}`, g, {
      anchor: x > p.R - 80 ? 'end' : 'start',
      size: 11,
      weight: 700,
      fill: c.theme.strong,
    });
  }
  scrub(
    c,
    p,
    data.map((_, i) => xOf(i)),
    data.map((_, i) => (pts[i] ? pts[i][1] : p.B)),
    (i) => {
      const rows: Row[] = [];
      const d = data[i];
      if (isNum(d)) rows.push({ color, name: 'Load', value: `${c.fmt(d)} ${unit}` });
      if (isNum(price[i])) rows.push({ color: PRICE, name: 'Price', value: `${c.fmt(price[i])} ${pu}` });
      rows.push({ name: 'Tariff', value: inPeak(i * every, s.peak) ? 'Peak' : 'Off-peak' });
      return { title: `${hhmm(i * every)} – ${hhmm((i + 1) * every)}`, rows };
    },
  );
}

export const loadcurve: ChartDefinition<LoadCurveSpec> = {
  draw,
  describe: (s) => {
    const v = finite(s.data);
    return v.length
      ? `Load curve, peak ${Math.max(...v)} ${s.unit ?? 'MW'}, lowest ${Math.min(...v)} ${s.unit ?? 'MW'}`
      : 'No load';
  },
  table: (s) => {
    const every = isNum(s.every) && s.every > 0 ? s.every : 60;
    return [
      ['Time', `Load (${s.unit ?? 'MW'})`, `Price (${s.priceUnit ?? '€/MWh'})`, 'Tariff'],
      ...(s.data ?? []).map((d, i): Cell[] => [
        hhmm(i * every),
        d,
        s.price?.[i] ?? null,
        inPeak(i * every, s.peak) ? 'Peak' : 'Off-peak',
      ]),
    ];
  },
};
