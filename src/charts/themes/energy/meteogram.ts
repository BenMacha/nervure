import { isNum, legend, text, type Ctx, type Row } from '../../../core/context.ts';
import { svgEl } from '../../../core/dom.ts';
import { curvePath } from '../../../core/path.ts';
import type { ChartDefinition, Cell } from '../../../core/registry.ts';
import { niceDomain } from '../../../core/scale.ts';
import type { MeteogramSpec } from '../../../specs/themes-energy.ts';
import { appear, grow, series, trace } from '../../shared.ts';
import { compass, finite, halo, names, num, plot, scrub } from './kit.ts';

const WARM = '#e0603f';
const FEELS = '#b48ad0';
const RAIN = '#4f8fd8';

function draw(c: Ctx, s: MeteogramSpec): void {
  const data = s.data ?? [];
  const temps = data.map((d) => (isNum(d.temperature) ? d.temperature : null));
  if (!finite(temps).length) return;
  const unit = s.unit ?? '°';
  const wu = s.windUnit ?? 'km/h';
  const hasRain = data.some((d) => isNum(d.rain) && d.rain > 0);
  const hasWind = data.some((d) => isNum(d.wind));
  const feels = (s.feels ?? []).map((v) => (isNum(v) ? v : null));
  const tColor = c.color('Temperature', s.color, 1);
  const lh =
    c.h >= 160
      ? legend(c, [
          { name: 'Temperature', color: tColor },
          ...(finite(feels).length ? [{ name: 'Feels like', color: FEELS }] : []),
          ...(hasRain ? [{ name: 'Rain (mm)', color: RAIN }] : []),
        ])
      : 0;
  const windRow = hasWind && c.h >= 120 ? 34 : 0;
  const yd = niceDomain([...finite(temps), ...finite(feels)], { count: Math.max(2, Math.floor(c.h / 70)) });
  const n = data.length;
  const p = plot(c, names(n), yd, {
    x: (i) => data[i]?.label ?? '',
    y: (v) => `${c.fmt(v)}${unit}`,
    top: 8 + windRow,
    bottom: lh,
    right: hasRain ? 34 : 12,
    xGrid: false,
  });
  const g = series(c);
  const step = (p.R - p.L) / Math.max(1, n);
  // Rain: bars from the bottom, on their own scale on the right, in the lower part of the plot.
  if (hasRain) {
    const rmax = Math.max(2, ...finite(data.map((d) => d.rain)));
    const rd = niceDomain([0, rmax], { zero: true, count: 2 });
    const room = (p.B - p.T) * 0.4;
    const ry = (v: number) => p.B - (v / (rd.max || 1)) * room;
    for (const t of rd.ticks.slice(1)) text(c, p.R + 4, ry(t) + 4, `${c.fmt(t)} mm`, p.back, { size: 10, fill: RAIN });
    const bw = Math.max(1, step * 0.62);
    data.forEach((d, i) => {
      if (!isNum(d.rain) || d.rain <= 0) return;
      const e = svgEl(
        'rect',
        {
          x: p.x(i) - bw / 2,
          y: ry(d.rain),
          width: bw,
          height: p.B - ry(d.rain),
          rx: Math.min(2, bw / 3),
          fill: RAIN,
          'fill-opacity': 0.55,
          'data-series': 'Rain',
        },
        g,
      );
      e.setAttribute('pointer-events', 'none');
      grow(c, e, p.x(i), p.B, 'Y', Math.min(600, i * 15), 400);
    });
  }
  // Wind: an arrow for each step, pointing where the wind goes, its speed under it.
  if (windRow) {
    const every = Math.max(1, Math.ceil(26 / step));
    const w = svgEl('g', { 'data-part': 'wind' }, g);
    const wmax = Math.max(1, ...finite(data.map((d) => d.wind)));
    data.forEach((d, i) => {
      if (i % every || !isNum(d.wind)) return;
      const x = p.x(i);
      const y = 13;
      const size = 6 + 4 * Math.min(1, d.wind / wmax);
      const a = isNum(d.direction) ? d.direction + 180 : 0;
      const arrow = svgEl(
        'path',
        {
          d: `M0 ${-size}L${size * 0.6} ${size * 0.7}L0 ${size * 0.3}L${-size * 0.6} ${size * 0.7}Z`,
          fill: c.theme.label,
          transform: `translate(${x} ${y}) rotate(${a})`,
        },
        w,
      );
      if (!isNum(d.direction)) arrow.setAttribute('opacity', '0.3');
      text(c, x, y + 19, c.fmt(Math.round(d.wind)), w, { anchor: 'middle', size: 10, fill: c.theme.muted });
    });
    text(c, 4, 9, wu, w, { size: 9, fill: c.theme.muted });
    appear(c, w, 500);
  }
  const pts = temps.map((v, i): [number, number] | null => (isNum(v) ? [p.x(i), p.y(v)] : null));
  if (finite(feels).length) {
    const f = svgEl(
      'path',
      {
        d: curvePath(
          feels.map((v, i) => (isNum(v) ? [p.x(i), p.y(v)] : null)),
          'smooth',
        ),
        fill: 'none',
        stroke: FEELS,
        'stroke-width': 1.6,
        'stroke-dasharray': '5 4',
        'data-series': 'Feels like',
      },
      g,
    );
    f.setAttribute('pointer-events', 'none');
    trace(c, f, 300, 1100);
  }
  const line = svgEl(
    'path',
    {
      d: curvePath(pts, 'smooth'),
      fill: 'none',
      stroke: tColor,
      'stroke-width': 2.6,
      'stroke-linecap': 'round',
      'data-series': 'Temperature',
    },
    g,
  );
  line.setAttribute('pointer-events', 'none');
  trace(c, line, 0, 1200);
  // Highest and lowest of the period.
  const t = finite(temps);
  const hi = temps.indexOf(Math.max(...t));
  const lo = temps.indexOf(Math.min(...t));
  if (c.w >= 200)
    for (const [i, above] of [
      [hi, true],
      [lo, false],
    ] as [number, boolean][]) {
      if (i < 0 || (i === lo && lo === hi && !above)) continue;
      const [x, y] = pts[i]!;
      svgEl(
        'circle',
        { cx: x, cy: y, r: 3.5, fill: above ? WARM : RAIN, stroke: c.theme.surface, 'stroke-width': 1.5 },
        g,
      );
      halo(c, x, above ? y - 8 : y + 16, `${c.fmt(temps[i]!)}${unit}`, g, {
        anchor: x < p.L + 20 ? 'start' : x > p.R - 20 ? 'end' : 'middle',
        size: 11,
        weight: 700,
        fill: c.theme.strong,
      });
    }
  scrub(
    c,
    p,
    data.map((_, i) => p.x(i)),
    data.map((_, i) => (pts[i] ? pts[i][1] : p.B)),
    (i) => {
      const d = data[i];
      const rows: Row[] = [];
      if (isNum(d.temperature))
        rows.push({ color: tColor, name: 'Temperature', value: `${c.fmt(d.temperature)}${unit}` });
      if (isNum(feels[i])) rows.push({ color: FEELS, name: 'Feels like', value: `${c.fmt(feels[i])}${unit}` });
      if (isNum(d.rain)) rows.push({ color: RAIN, name: 'Rain', value: `${num(c, d.rain)} mm` });
      if (isNum(d.wind))
        rows.push({
          name: 'Wind',
          value: `${c.fmt(d.wind)} ${wu}${isNum(d.direction) ? ` from ${compass(d.direction)}` : ''}${isNum(d.gust) ? `, gusts ${c.fmt(d.gust)}` : ''}`,
        });
      return { title: d.label, rows };
    },
  );
}

export const meteogram: ChartDefinition<MeteogramSpec> = {
  draw,
  describe: (s) => {
    const t = finite((s.data ?? []).map((d) => d.temperature));
    const rain = finite((s.data ?? []).map((d) => d.rain)).reduce((a, b) => a + b, 0);
    return t.length
      ? `Meteogram, ${t.length} steps, ${Math.min(...t)} to ${Math.max(...t)}${s.unit ?? '°'}, ${Math.round(rain * 10) / 10} mm of rain`
      : 'No forecast';
  },
  table: (s) => [
    ['Time', `Temperature (${s.unit ?? '°'})`, 'Rain (mm)', `Wind (${s.windUnit ?? 'km/h'})`, 'Gusts', 'Direction (°)'],
    ...(s.data ?? []).map((d): Cell[] => [
      d.label,
      d.temperature,
      d.rain ?? null,
      d.wind ?? null,
      d.gust ?? null,
      d.direction ?? null,
    ]),
  ],
};
