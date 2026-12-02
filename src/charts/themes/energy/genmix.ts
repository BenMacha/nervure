import { isNum, legend, type Ctx, type Row } from '../../../core/context.ts';
import { svgEl } from '../../../core/dom.ts';
import { areaPath, curvePath } from '../../../core/path.ts';
import type { ChartDefinition, Cell } from '../../../core/registry.ts';
import { niceDomain } from '../../../core/scale.ts';
import type { GenerationMixSpec } from '../../../specs/themes-energy.ts';
import { appear, percent, series, trace } from '../../shared.ts';
import { clockTicks, finite, hhmm, minutes, plot, scrub, SOURCE } from './kit.ts';

const steps = (s: GenerationMixSpec) =>
  Math.max(0, ...(s.sources ?? []).map((x) => x.data?.length ?? 0), s.demand?.length ?? 0);

function draw(c: Ctx, s: GenerationMixSpec): void {
  const sources = s.sources ?? [];
  const n = steps(s);
  if (!sources.length || !n) return;
  const every = isNum(s.every) && s.every > 0 ? s.every : 60;
  const start = minutes(s.start) ?? 0;
  const unit = s.unit ?? 'MW';
  const colors = sources.map((x, i) => c.color(x.name, x.color ?? (x.kind ? SOURCE[x.kind] : undefined), i));
  const demandColor = c.theme.strong;
  const lh =
    s.legend !== false && c.h >= 170
      ? legend(
          c,
          [
            ...sources.map((x, i) => ({ name: x.name, color: colors[i] })),
            ...(s.demand ? [{ name: 'Demand', color: demandColor }] : []),
          ],
          true,
        )
      : 0;
  const on = sources.map((x) => !c.hidden.has(x.name));
  const val = (k: number, i: number) => {
    const v = sources[k].data?.[i];
    return on[k] && isNum(v) ? Math.max(0, v) : 0;
  };
  const tops = Array.from({ length: n }, (_, i) => sources.reduce((a, _x, k) => a + val(k, i), 0));
  const demand = (s.demand ?? []).map((v) => (isNum(v) && !c.hidden.has('Demand') ? v : null));
  const yd = niceDomain([...tops, ...finite(demand)], { zero: true, count: Math.max(2, Math.floor(c.h / 60)) });
  const t1 = start + Math.max(1, n - 1) * every;
  const p = plot(c, { min: start, max: t1, ticks: clockTicks(start, t1, c.w - 80) }, yd, {
    x: (m) => hhmm(m),
    bottom: lh,
    yTitle: c.w >= 240 ? unit : undefined,
    xGrid: false,
  });
  const x = (i: number) => p.x(start + i * every);
  const g = series(c);
  const base = new Array<number>(n).fill(0);
  sources.forEach((src, k) => {
    if (!on[k]) return;
    const low = base.map((b, i): [number, number] => [x(i), p.y(b)]);
    const high = base.map((b, i): [number, number] => [x(i), p.y(b + val(k, i))]);
    base.forEach((b, i) => (base[i] = b + val(k, i)));
    const e = svgEl(
      'path',
      {
        d: areaPath(high, low),
        fill: colors[k],
        'fill-opacity': 0.88,
        stroke: c.theme.surface,
        'stroke-width': 0.5,
        'data-series': src.name,
      },
      g,
    );
    e.setAttribute('pointer-events', 'none');
    appear(c, e, k * 90, 500);
  });
  const dp = demand.map((v, i): [number, number] | null => (isNum(v) ? [x(i), p.y(v)] : null));
  if (dp.some(Boolean)) {
    const d = svgEl(
      'path',
      {
        d: curvePath(dp),
        fill: 'none',
        stroke: demandColor,
        'stroke-width': 2,
        'stroke-dasharray': '6 3',
        'data-series': 'Demand',
      },
      g,
    );
    d.setAttribute('pointer-events', 'none');
    trace(c, d, 600, 1100);
  }
  scrub(
    c,
    p,
    Array.from({ length: n }, (_, i) => x(i)),
    tops.map((t) => p.y(t)),
    (i) => {
      const rows: Row[] = [];
      for (let k = sources.length - 1; k >= 0; k--) {
        if (!on[k] || !isNum(sources[k].data?.[i])) continue;
        rows.push({
          color: colors[k],
          name: sources[k].name,
          value: `${c.fmt(val(k, i))} ${unit} · ${percent(c, val(k, i), tops[i])}`,
        });
      }
      rows.push({ name: 'Generation', value: `${c.fmt(tops[i])} ${unit}` });
      if (isNum(demand[i])) rows.push({ color: demandColor, name: 'Demand', value: `${c.fmt(demand[i])} ${unit}` });
      return { title: hhmm(start + i * every), rows };
    },
  );
}

export const genmix: ChartDefinition<GenerationMixSpec> = {
  draw,
  describe: (s) => {
    const totals = (s.sources ?? []).map((x) => ({ name: x.name, v: finite(x.data).reduce((a, b) => a + b, 0) }));
    const all = totals.reduce((a, t) => a + t.v, 0);
    const top = totals.sort((a, b) => b.v - a.v)[0];
    return top && all
      ? `Generation mix, ${(s.sources ?? []).length} sources, ${top.name} first with ${Math.round((top.v / all) * 100)} %`
      : 'No generation';
  },
  table: (s) => {
    const every = isNum(s.every) && s.every > 0 ? s.every : 60;
    const start = minutes(s.start) ?? 0;
    const src = s.sources ?? [];
    return [
      ['Time', ...src.map((x) => `${x.name} (${s.unit ?? 'MW'})`), ...(s.demand ? ['Demand'] : [])],
      ...Array.from({ length: steps(s) }, (_, i): Cell[] => [
        hhmm(start + i * every),
        ...src.map((x) => x.data?.[i] ?? null),
        ...(s.demand ? [s.demand[i] ?? null] : []),
      ]),
    ];
  },
};
