import { isNum, legend, text, type Ctx, type Row } from '../../../core/context.ts';
import { svgEl } from '../../../core/dom.ts';
import { areaPath, linePath } from '../../../core/path.ts';
import type { ChartDefinition, Cell } from '../../../core/registry.ts';
import { niceDomain } from '../../../core/scale.ts';
import type { CrudeSpreadSpec } from '../../../specs/themes-energy.ts';
import { appear, grow, series, trace } from '../../shared.ts';
import { finite, names, num, plot, scrub } from './kit.ts';

const spreadOf = (d: CrudeSpreadSpec['data'][number]) =>
  isNum(d.first) && isNum(d.second) ? d.first - d.second : null;

function draw(c: Ctx, s: CrudeSpreadSpec): void {
  const data = s.data ?? [];
  if (!finite([...data.map((d) => d.first), ...data.map((d) => d.second)]).length) return;
  const [na, nb] = s.names ?? ['Brent', 'WTI'];
  const unit = s.unit ?? '$/bbl';
  const ca = c.color(na, undefined, 0);
  const cb = c.color(nb, undefined, 1);
  const cs = c.color('Spread', undefined, 3);
  const lh =
    c.h >= 170
      ? legend(c, [
          { name: na, color: ca },
          { name: nb, color: cb },
          { name: 'Spread', color: cs },
        ])
      : 0;
  const spreads = data.map(spreadOf);
  const lower = c.h - lh >= 200 && finite(spreads).length ? Math.min(100, (c.h - lh) * 0.3) : 0;
  const yd = niceDomain(finite([...data.map((d) => d.first), ...data.map((d) => d.second)]), {
    count: Math.max(2, Math.floor((c.h - lower) / 60)),
  });
  const p = plot(c, names(data.length), yd, {
    x: (i) => data[i]?.label ?? '',
    bottom: lh + lower,
    xGrid: false,
    yTitle: c.w >= 240 ? unit : undefined,
  });
  const g = series(c);
  const A = data.map((d, i): [number, number] | null => (isNum(d.first) ? [p.x(i), p.y(d.first)] : null));
  const Bp = data.map((d, i): [number, number] | null => (isNum(d.second) ? [p.x(i), p.y(d.second)] : null));
  const band = svgEl(
    'path',
    {
      d: areaPath(
        A.map((q, i) => (q && Bp[i] ? q : null)),
        Bp.map((q, i) => (q && A[i] ? q : null)),
      ),
      fill: cs,
      'fill-opacity': 0.18,
    },
    g,
  );
  band.setAttribute('pointer-events', 'none');
  appear(c, band, 700, 600);
  for (const [pts, color, name] of [
    [Bp, cb, nb],
    [A, ca, na],
  ] as const) {
    const l = svgEl(
      'path',
      {
        d: linePath(pts),
        fill: 'none',
        stroke: color,
        'stroke-width': 2.2,
        'stroke-linejoin': 'round',
        'data-series': name,
      },
      g,
    );
    l.setAttribute('pointer-events', 'none');
    trace(c, l, 0, 1200);
  }
  if (lower) {
    // The spread, as bars around zero.
    const sd = niceDomain(finite(spreads), { zero: true, count: 2 });
    const top = p.B + 40;
    const bot = Math.max(top + 4, c.h - lh - 14);
    const y = (v: number) => bot - ((v - sd.min) / (sd.max - sd.min || 1)) * (bot - top);
    sd.ticks.forEach((t) => {
      svgEl('line', { x1: p.L, x2: p.R, y1: y(t), y2: y(t), stroke: t === 0 ? c.theme.muted : c.theme.grid }, p.back);
      text(c, p.L - 7, y(t) + 4, c.fmt(t), p.back, { anchor: 'end', size: 10, fill: c.theme.muted });
    });
    text(c, p.L, top - 6, `Spread ${na} − ${nb}`, p.back, { size: 11, fill: c.theme.muted });
    const bw = Math.max(1, ((p.R - p.L) / data.length) * 0.6);
    spreads.forEach((v, i) => {
      if (!isNum(v)) return;
      const e = svgEl(
        'rect',
        {
          x: p.x(i) - bw / 2,
          y: Math.min(y(v), y(0)),
          width: bw,
          height: Math.max(0.5, Math.abs(y(v) - y(0))),
          fill: cs,
          'fill-opacity': v >= 0 ? 0.85 : 0.45,
        },
        g,
      );
      e.setAttribute('pointer-events', 'none');
      grow(c, e, p.x(i), y(0), 'Y', i * 10, 400);
    });
  }
  scrub(
    c,
    p,
    data.map((_, i) => p.x(i)),
    data.map((_, i) => (A[i] ?? Bp[i] ?? [0, p.B])[1]),
    (i) => {
      const d = data[i];
      const rows: Row[] = [];
      if (isNum(d.first)) rows.push({ color: ca, name: na, value: `${num(c, d.first, 2)} ${unit}` });
      if (isNum(d.second)) rows.push({ color: cb, name: nb, value: `${num(c, d.second, 2)} ${unit}` });
      if (isNum(spreads[i]))
        rows.push({
          color: cs,
          name: 'Spread',
          value: `${spreads[i] >= 0 ? '+' : '−'}${num(c, Math.abs(spreads[i]), 2)} ${unit}`,
        });
      return { title: d.label, rows };
    },
  );
}

export const crudespread: ChartDefinition<CrudeSpreadSpec> = {
  draw,
  describe: (s) => {
    const sp = finite((s.data ?? []).map(spreadOf));
    const [a, b] = s.names ?? ['Brent', 'WTI'];
    return sp.length
      ? `${a} and ${b}, spread from ${Math.round(Math.min(...sp) * 100) / 100} to ${Math.round(Math.max(...sp) * 100) / 100} ${s.unit ?? '$/bbl'}`
      : 'No prices';
  },
  table: (s) => {
    const [a, b] = s.names ?? ['Brent', 'WTI'];
    return [
      ['Date', a, b, 'Spread'],
      ...(s.data ?? []).map((d): Cell[] => {
        const v = spreadOf(d);
        return [d.label, d.first, d.second, v === null ? null : Math.round(v * 100) / 100];
      }),
    ];
  },
};
