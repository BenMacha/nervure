import { isNum, legend, text, type Ctx, type Row } from '../../../core/context.ts';
import { svgEl, textWidth } from '../../../core/dom.ts';
import { curvePath } from '../../../core/path.ts';
import type { ChartDefinition, Cell } from '../../../core/registry.ts';
import { linear, niceDomain } from '../../../core/scale.ts';
import type { DegreeDaysSpec } from '../../../specs/themes-energy.ts';
import { grow, series, trace } from '../../shared.ts';
import { finite, names, num, plot, scrub } from './kit.ts';

const COLD = '#4f8fd8';
const GAS = '#d1785b';

function draw(c: Ctx, s: DegreeDaysSpec): void {
  const data = s.data ?? [];
  if (!finite(data.map((d) => d.degreeDays)).length) return;
  const unit = s.unit ?? 'kWh';
  const base = s.base ?? 18;
  const hasNormal = data.some((d) => isNum(d.normal));
  const hasUse = data.some((d) => isNum(d.use));
  const cold = c.color('Degree days', s.color ?? COLD, 0);
  const gas = c.color('Gas used', GAS, 1);
  const lh =
    c.h >= 170
      ? legend(c, [
          { name: `Degree days (base ${base} °C)`, color: cold },
          ...(hasNormal ? [{ name: 'Normal', color: c.theme.muted }] : []),
          ...(hasUse ? [{ name: `Gas used (${unit})`, color: gas }] : []),
        ])
      : 0;
  const yd = niceDomain([...finite(data.map((d) => d.degreeDays)), ...finite(data.map((d) => d.normal))], {
    zero: true,
    count: Math.max(2, Math.floor(c.h / 60)),
  });
  const ud = hasUse ? niceDomain(finite(data.map((d) => d.use)), { zero: true, count: yd.ticks.length - 1 }) : null;
  const right = ud && c.w >= 200 ? 14 + Math.max(...ud.ticks.map((t) => textWidth(c.fmt(t), 11, c.theme.font))) : 12;
  const p = plot(c, names(data.length), yd, {
    x: (i) => data[i]?.label ?? '',
    bottom: lh,
    right,
    xGrid: false,
    yTitle: c.w >= 260 ? 'Degree days' : undefined,
  });
  const g = series(c);
  const band = (p.R - p.L) / data.length;
  const bw = Math.max(1, band * (hasNormal ? 0.36 : 0.6));
  data.forEach((d, i) => {
    const x = p.x(i);
    if (hasNormal && isNum(d.normal)) {
      const e = svgEl(
        'rect',
        {
          x: x - bw,
          y: p.y(d.normal),
          width: bw,
          height: Math.max(0, p.B - p.y(d.normal)),
          fill: c.theme.muted,
          'fill-opacity': 0.35,
          'data-series': 'Normal',
        },
        g,
      );
      e.setAttribute('pointer-events', 'none');
      grow(c, e, x, p.B, 'Y', i * 30, 400);
    }
    if (isNum(d.degreeDays)) {
      const e = svgEl(
        'rect',
        {
          x: hasNormal ? x : x - bw / 2,
          y: p.y(d.degreeDays),
          width: bw,
          height: Math.max(0, p.B - p.y(d.degreeDays)),
          fill: cold,
          'data-series': 'Degree days',
        },
        g,
      );
      e.setAttribute('pointer-events', 'none');
      grow(c, e, x, p.B, 'Y', i * 30 + 60, 400);
    }
  });
  if (ud) {
    const uy = linear(ud, p.B, p.T);
    if (c.w >= 200) ud.ticks.forEach((t) => text(c, p.R + 6, uy(t) + 4, c.fmt(t), p.back, { size: 11, fill: gas }));
    const pts = data.map((d, i): [number, number] | null => (isNum(d.use) ? [p.x(i), uy(d.use)] : null));
    const line = svgEl(
      'path',
      { d: curvePath(pts, 'smooth'), fill: 'none', stroke: gas, 'stroke-width': 2.4, 'data-series': 'Gas used' },
      g,
    );
    line.setAttribute('pointer-events', 'none');
    trace(c, line, 500, 1100);
    if (c.w >= 200)
      pts.forEach(
        (q) =>
          q && svgEl('circle', { cx: q[0], cy: q[1], r: 3, fill: gas, stroke: c.theme.surface, 'stroke-width': 1 }, g),
      );
  }
  scrub(
    c,
    p,
    data.map((_, i) => p.x(i)),
    data.map((d) => (isNum(d.degreeDays) ? p.y(d.degreeDays) : p.B)),
    (i) => {
      const d = data[i];
      const rows: Row[] = [{ color: cold, name: 'Degree days', value: c.fmt(d.degreeDays) }];
      if (isNum(d.normal)) {
        const gap = d.normal ? (d.degreeDays - d.normal) / d.normal : 0;
        rows.push({
          color: c.theme.muted,
          name: 'Normal',
          value: `${c.fmt(d.normal)} (${gap >= 0 ? '+' : '−'}${Math.abs(Math.round(gap * 100))} %)`,
        });
      }
      if (isNum(d.use)) {
        rows.push({ color: gas, name: 'Gas used', value: `${c.fmt(d.use)} ${unit}` });
        if (d.degreeDays > 0) rows.push({ name: 'Per degree day', value: `${num(c, d.use / d.degreeDays)} ${unit}` });
      }
      return { title: d.label, rows };
    },
  );
}

export const degreedays: ChartDefinition<DegreeDaysSpec> = {
  draw,
  describe: (s) => {
    const dd = finite((s.data ?? []).map((d) => d.degreeDays)).reduce((a, b) => a + b, 0);
    const n = finite((s.data ?? []).map((d) => d.normal)).reduce((a, b) => a + b, 0);
    return `Heating degree days, ${Math.round(dd)} in all${n ? `, ${Math.round(((dd - n) / n) * 100)} % against the normal` : ''}`;
  },
  table: (s) => [
    ['Period', 'Degree days', 'Normal', `Gas used (${s.unit ?? 'kWh'})`],
    ...(s.data ?? []).map((d): Cell[] => [d.label, d.degreeDays, d.normal ?? null, d.use ?? null]),
  ],
};
