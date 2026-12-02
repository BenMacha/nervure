import { isNum, type Ctx, type Row } from '../../../core/context.ts';
import { svgEl } from '../../../core/dom.ts';
import { areaPath, linePath } from '../../../core/path.ts';
import type { ChartDefinition, Cell } from '../../../core/registry.ts';
import { niceDomain } from '../../../core/scale.ts';
import type { RiverLevelSpec } from '../../../specs/themes-energy.ts';
import { appear, series, trace } from '../../shared.ts';
import { ALERT, band, finite, halo, HIGH, names, plot, rule, scrub, WATCH } from './kit.ts';

const LEVELS = [WATCH, HIGH, ALERT, '#9c2f4f'];

function draw(c: Ctx, s: RiverLevelSpec): void {
  const data = s.data ?? [];
  const values = data.map((d) => (isNum(d.level) ? d.level : null));
  if (!finite(values).length) return;
  const unit = s.unit ?? 'm';
  const th = [...(s.thresholds ?? [])].filter((t) => isNum(t.value)).sort((a, b) => a.value - b.value);
  const colors = th.map((t, i) => t.color ?? LEVELS[Math.min(LEVELS.length - 1, i)]);
  const yd = niceDomain([...finite(values), ...th.map((t) => t.value)], {
    zero: true,
    count: Math.max(2, Math.floor(c.h / 60)),
  });
  const p = plot(c, names(data.length), yd, {
    x: (i) => data[i]?.label ?? '',
    y: (v) => `${c.fmt(v)} ${unit}`,
    xGrid: false,
  });
  th.forEach((t, i) => {
    band(c, p, t.value, th[i + 1]?.value ?? yd.max, colors[i], '', 0.1);
    rule(c, p, t.value, colors[i], c.w >= 240 ? t.name : '');
  });
  const g = series(c);
  const color = c.color('Level', s.color ?? '#3d7fc9', 1);
  const fc = isNum(s.forecastFrom) ? Math.max(0, Math.min(data.length, s.forecastFrom)) : data.length;
  const pts = values.map((v, i): [number, number] | null => (isNum(v) ? [p.x(i), p.y(v)] : null));
  const past = pts.map((q, i) => (i < fc ? q : null));
  const next = pts.map((q, i) => (i >= fc - 1 ? q : null));
  const area = svgEl(
    'path',
    {
      d: areaPath(
        past,
        past.map((q) => (q ? [q[0], p.B] : null)),
      ),
      fill: color,
      'fill-opacity': 0.16,
    },
    g,
  );
  area.setAttribute('pointer-events', 'none');
  appear(c, area, 600, 600);
  const line = svgEl(
    'path',
    {
      d: linePath(past),
      fill: 'none',
      stroke: color,
      'stroke-width': 2.4,
      'stroke-linejoin': 'round',
      'data-series': 'Level',
    },
    g,
  );
  line.setAttribute('pointer-events', 'none');
  trace(c, line, 0, 1200);
  if (fc < data.length) {
    const f = svgEl(
      'path',
      {
        d: linePath(next),
        fill: 'none',
        stroke: color,
        'stroke-width': 2,
        'stroke-dasharray': '5 4',
        'data-series': 'Forecast',
      },
      g,
    );
    f.setAttribute('pointer-events', 'none');
    appear(c, f, 1100);
    const x = p.x(fc - 0.5);
    svgEl('line', { x1: x, x2: x, y1: p.T, y2: p.B, stroke: c.theme.muted, 'stroke-dasharray': '2 3' }, p.back);
    if (c.w >= 240) halo(c, x + 4, p.T + 11, 'Forecast', p.back, { size: 10, fill: c.theme.muted });
  }
  const levelOf = (v: number) => {
    let k = -1;
    th.forEach((t, i) => {
      if (v >= t.value) k = i;
    });
    return k;
  };
  const top = finite(values);
  const peak = values.indexOf(Math.max(...top));
  if (peak >= 0 && c.w >= 200) {
    const [x, y] = pts[peak]!;
    const k = levelOf(values[peak]!);
    svgEl(
      'circle',
      { cx: x, cy: y, r: 4.5, fill: k >= 0 ? colors[k] : color, stroke: c.theme.surface, 'stroke-width': 1.5 },
      g,
    );
    halo(c, x > p.R - 50 ? x - 7 : x + 7, Math.max(p.T + 10, y - 7), `${c.fmt(values[peak]!)} ${unit}`, g, {
      anchor: x > p.R - 50 ? 'end' : 'start',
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
      const v = values[i];
      const rows: Row[] = [];
      if (isNum(v)) {
        rows.push({ color, name: i >= fc ? 'Forecast' : 'Level', value: `${c.fmt(v)} ${unit}` });
        const k = levelOf(v);
        if (k >= 0) rows.push({ color: colors[k], name: 'Above', value: th[k].name });
        const nxt = th[k + 1];
        if (nxt)
          rows.push({ name: `Under ${nxt.name}`, value: `${c.fmt(Math.round((nxt.value - v) * 100) / 100)} ${unit}` });
      }
      return { title: data[i].label, rows };
    },
  );
}

export const riverlevel: ChartDefinition<RiverLevelSpec> = {
  draw,
  describe: (s) => {
    const v = finite((s.data ?? []).map((d) => d.level));
    return v.length
      ? `River level, highest ${Math.max(...v)} ${s.unit ?? 'm'}, ${(s.thresholds ?? []).length} flood levels`
      : 'No level';
  },
  table: (s) => [
    ['Time', `Level (${s.unit ?? 'm'})`, 'Forecast'],
    ...(s.data ?? []).map((d, i): Cell[] => [
      d.label,
      d.level,
      isNum(s.forecastFrom) && i >= s.forecastFrom ? 'yes' : '',
    ]),
  ],
};
