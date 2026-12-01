import { text, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { areaPath, linePath } from '../../core/path.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { FanSpec } from '../../specs/distribution.ts';
import { appear, grow, series, trace } from '../shared.ts';
import { guide, plot, yDomain } from './plot.ts';

const finite = (v: number) => (Number.isFinite(v) ? v : null);
const levelsOf = (s: FanSpec) => {
  const most = Math.max(0, ...s.forecast.map((f) => f.ranges?.length ?? 0));
  return Array.from({ length: most }, (_, k) => s.levels?.[k] ?? [50, 80, 95][k] ?? 99);
};

/** A history, then the forecast as nested bands that widen with time. */
function draw(c: Ctx, s: FanSpec): void {
  const history = s.history.map(finite);
  const forecast = s.forecast.filter((f) => Number.isFinite(f.value));
  const H = history.length;
  const N = H + forecast.length;
  if (!N) return;
  const color = c.color('fan', s.color, 0);
  const levels = levelsOf(s);
  const name = (i: number) => s.labels?.[i] ?? String(i + 1);
  const all = [
    ...history.filter((v): v is number => v !== null),
    ...forecast.flatMap((f) => [f.value, ...(f.ranges ?? []).flat().filter(Number.isFinite)]),
  ];
  const marks = c.w >= 360 && levels.length > 0;
  const p = plot(
    c,
    { min: 0, max: Math.max(1, N - 1), ticks: Array.from({ length: N }, (_, i) => i) },
    yDomain(c, all),
    { right: marks ? 44 : 14, xText: (i) => name(i) },
  );
  const g = series(c);
  // The forecast starts from the last known value.
  const last = H ? history[H - 1] : null;
  const start = last !== null ? H - 1 : H;
  const at = (k: number, side: 0 | 1) => [
    ...(last !== null ? [[p.x(H - 1), p.y(last)] as [number, number]] : []),
    ...forecast.map((f, i): [number, number] => {
      const range = f.ranges?.[k] ?? [f.value, f.value];
      return [p.x(H + i), p.y(Number.isFinite(range[side]) ? range[side] : f.value)];
    }),
  ];
  if (forecast.length) {
    const divider = svgEl(
      'line',
      { x1: p.x(start), x2: p.x(start), y1: p.T, y2: p.B, stroke: c.theme.muted, 'stroke-dasharray': '3 3' },
      g,
    );
    appear(c, divider, 600);
    if (p.R - p.x(start) > 70) text(c, p.x(start) + 6, p.T + 10, 'Forecast', g, { size: 11, fill: c.theme.muted });
    for (let k = levels.length - 1; k >= 0; k--) {
      const top = at(k, 1);
      const band = svgEl(
        'path',
        { d: areaPath(top, at(k, 0)), fill: color, 'fill-opacity': 0.16, 'data-series': `${levels[k]} %` },
        g,
      );
      grow(c, band, p.x(start), 0, 'X', 700 + (levels.length - k) * 120, 700);
      if (marks) text(c, p.R + 6, top[top.length - 1][1] + 4, `${levels[k]} %`, g, { size: 10, fill: c.theme.muted });
    }
    const middle = svgEl(
      'path',
      {
        d: linePath([
          ...(last !== null ? [[p.x(H - 1), p.y(last)] as [number, number]] : []),
          ...forecast.map((f, i): [number, number] => [p.x(H + i), p.y(f.value)]),
        ]),
        fill: 'none',
        stroke: color,
        'stroke-width': 2,
        'stroke-dasharray': '5 4',
      },
      g,
    );
    grow(c, middle, p.x(start), 0, 'X', 900, 700);
  }
  const past = svgEl(
    'path',
    {
      d: linePath(history.map((v, i) => (v === null ? null : [p.x(i), p.y(v)]))),
      fill: 'none',
      stroke: color,
      'stroke-width': 2.2,
      'stroke-linejoin': 'round',
    },
    g,
  );
  trace(c, past, 0, 800);
  guide(c, p, (v) => {
    const i = Math.max(0, Math.min(N - 1, Math.round(v)));
    if (i < H) {
      const h = history[i];
      return { x: p.x(i), title: name(i), rows: h === null ? [] : [{ color, name: 'value', value: c.fmt(h) }] };
    }
    const f = forecast[i - H];
    return {
      x: p.x(i),
      title: name(i),
      rows: [
        { color, name: 'forecast', value: c.fmt(f.value) },
        ...levels.map((l, k) => {
          const r = f.ranges?.[k];
          return { name: `${l} %`, value: r ? `${c.fmt(r[0])} – ${c.fmt(r[1])}` : '' };
        }),
      ],
    };
  });
}

export const fan: ChartDefinition<FanSpec> = {
  draw,
  describe: (s) => `${s.history.length} values, then a forecast of ${s.forecast.length} periods`,
  table: (s) => {
    const levels = levelsOf(s);
    return [
      ['Period', 'Value', 'Forecast', ...levels.flatMap((l) => [`Low ${l} %`, `High ${l} %`])],
      ...s.history.map((v, i) => [s.labels?.[i] ?? String(i + 1), v, null]),
      ...s.forecast.map((f, i) => [
        s.labels?.[s.history.length + i] ?? String(s.history.length + i + 1),
        null,
        f.value,
        ...levels.flatMap((_, k) => f.ranges?.[k] ?? [null, null]),
      ]),
    ];
  },
};
