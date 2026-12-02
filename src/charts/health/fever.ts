import { isNum, text, type Ctx } from '../../core/context.ts';
import { nextId, svgEl } from '../../core/dom.ts';
import { areaPath, curvePath } from '../../core/path.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import { niceDomain } from '../../core/scale.ts';
import type { FeverSpec } from '../../specs/health.ts';
import { appear, series, tips, trace } from '../shared.ts';
import { ALERT, band, capsule, LOW, names, OK, one, plot, rule } from './kit.ts';

const thresholdOf = (s: FeverSpec) => s.threshold ?? (s.unit === '°F' ? 100.4 : 38);

function draw(c: Ctx, s: FeverSpec): void {
  const list = s.data ?? [];
  const values = list.map((d) => d.value).filter(isNum);
  if (!values.length) return;
  const unit = s.unit ?? '°C';
  const f = unit === '°F';
  const thr = thresholdOf(s);
  const [n0, n1] = f ? [97, 99] : [36.1, 37.2];
  const yd = niceDomain([...values, thr + (f ? 1 : 0.5), n0], { count: Math.max(2, Math.floor(c.h / 55)) });
  const p = plot(c, names(list.length), yd, { x: (i) => list[i]?.label ?? '', yTitle: unit, xGrid: false });
  band(c, p, n0, n1, OK, 'Normal', 0.13);
  rule(c, p, thr, ALERT, `Fever ${c.fmt(thr)} ${unit}`);
  const g = series(c);
  const pts = list.map((d, i): [number, number] | null => (isNum(d.value) ? [p.x(i), p.y(d.value)] : null));
  // Fill above the fever line only.
  const clip = nextId();
  const defs = c.svg.querySelector('defs') ?? svgEl('defs', {}, c.svg);
  svgEl(
    'rect',
    { x: p.L, y: p.T - 10, width: p.R - p.L, height: Math.max(0, p.y(thr) - p.T + 10) },
    svgEl('clipPath', { id: clip }, defs),
  );
  const base = list.map((_, i): [number, number] => [p.x(i), p.y(Math.max(yd.min, thr))]);
  const area = svgEl(
    'path',
    { d: areaPath(pts, base, 'smooth'), fill: ALERT, 'fill-opacity': 0.22, 'clip-path': `url(#${clip})` },
    g,
  );
  appear(c, area, 600, 500);
  const color = c.color('Temperature', undefined, 0);
  const line = svgEl(
    'path',
    { d: curvePath(pts, 'smooth'), fill: 'none', stroke: color, 'stroke-width': 2.2, 'data-series': 'Temperature' },
    g,
  );
  line.setAttribute('pointer-events', 'none');
  trace(c, line, 0, 1000);
  const peak = values.indexOf(Math.max(...values));
  let n = -1;
  list.forEach((d, i) => {
    if (!isNum(d.value)) return;
    n++;
    const hot = d.value >= thr;
    const e = svgEl(
      'circle',
      {
        cx: pts[i]![0],
        cy: pts[i]![1],
        r: hot ? 4.5 : 3.5,
        fill: hot ? ALERT : color,
        stroke: c.theme.halo,
        'stroke-width': 1.5,
      },
      g,
    );
    appear(c, e, 200 + i * 40, 300);
    tips(c, e, d.label, [{ color: hot ? ALERT : color, name: hot ? 'Fever' : '', value: `${c.fmt(d.value)} ${unit}` }]);
    if (n === peak && hot)
      appear(
        c,
        text(c, pts[i]![0], pts[i]![1] - 10, `${c.fmt(one(d.value))} ${unit}`, g, {
          anchor: 'middle',
          size: 11,
          weight: 700,
          fill: ALERT,
        }),
        900,
      );
  });
  // Doses: a capsule at the bottom of the plot, under their time.
  (s.doses ?? []).forEach((d, i) => {
    const k = list.findIndex((x) => x.label === d.label);
    if (k < 0) return;
    const x = p.x(k);
    const e = svgEl('g', { 'data-part': 'dose' }, g);
    svgEl(
      'line',
      { x1: x, x2: x, y1: p.B - 14, y2: p.T, stroke: LOW, 'stroke-opacity': 0.5, 'stroke-dasharray': '2 3' },
      e,
    );
    capsule(e, x, p.B - 8, 16, 7, LOW, true);
    appear(c, e, 400 + i * 100);
    tips(c, e, d.name, [{ color: LOW, name: d.label }]);
  });
}

export const fever: ChartDefinition<FeverSpec> = {
  draw,
  describe: (s) => {
    const v = (s.data ?? []).map((d) => d.value).filter(isNum);
    if (!v.length) return 'No temperature';
    const thr = thresholdOf(s);
    return `${v.length} temperatures, highest ${Math.max(...v)} ${s.unit ?? '°C'}, ${v.filter((x) => x >= thr).length} above the fever line`;
  },
  table: (s) => [
    ['Time', `Temperature (${s.unit ?? '°C'})`, 'Fever'],
    ...(s.data ?? []).map((d): Cell[] => [
      d.label,
      d.value,
      isNum(d.value) && d.value >= thresholdOf(s) ? 'yes' : 'no',
    ]),
  ],
};
