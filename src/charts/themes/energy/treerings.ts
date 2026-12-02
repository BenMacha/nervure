import { isNum, text, type Ctx } from '../../../core/context.ts';
import { svgEl } from '../../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../../core/registry.ts';
import type { TreeRingsSpec } from '../../../specs/themes-energy.ts';
import { appear, series, tips } from '../../shared.ts';
import { ALERT, num } from './kit.ts';

const EARLY = '#ecd3a8';
const LATE = '#b07d4b';
const BARK = '#6b4a2f';

const shape = (cx: number, cy: number, r: number, k: number): string => {
  const pts: string[] = [];
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const q = r * (1 + 0.035 * Math.sin(3 * a + 0.7) + 0.02 * Math.sin(5 * a + 2.1) * Math.min(1, k * 3));
    pts.push(`${(cx + q * Math.cos(a)).toFixed(2)} ${(cy + q * Math.sin(a)).toFixed(2)}`);
  }
  return `M${pts.join('L')}Z`;
};

function draw(c: Ctx, s: TreeRingsSpec): void {
  const data = (s.data ?? []).filter((d) => isNum(d.year) && isNum(d.width) && d.width > 0);
  if (!data.length) return;
  const sum = data.reduce((a, d) => a + d.width, 0);
  const events = (s.events ?? []).filter((e) => data.some((d) => d.year === e.year));
  const side = events.length && c.w > 300 ? Math.min(170, c.w * 0.36) : 0;
  const R = Math.max(4, Math.min((c.w - side) / 2 - 10, c.h / 2 - 10) / 1.06);
  const cx = (c.w - side) / 2;
  const cy = c.h / 2;
  const g = series(c);
  const pith = R * 0.03;
  const radius = (w: number) => pith + (w / sum) * (R - pith);
  const sorted = [...data.map((d) => d.width)].sort((a, b) => a - b);
  const median = sorted[sorted.length >> 1];
  svgEl('path', { d: shape(cx, cy, R * 1.05, 1), fill: BARK }, g);
  let acc = 0;
  const outer: number[] = [];
  data.forEach((d, i) => {
    const r0 = radius(acc);
    acc += d.width;
    const r1 = radius(acc);
    outer.push(r1);
    const k = r1 / R;
    const narrow = d.width < median * 0.55;
    const e = svgEl(
      'path',
      {
        d: `${shape(cx, cy, r1, k)}${r0 > 0.5 ? shape(cx, cy, r0, r0 / R) : ''}`,
        'fill-rule': 'evenodd',
        fill: EARLY,
        stroke: narrow ? '#8a4f2a' : LATE,
        'stroke-width': Math.max(0.4, Math.min(2, (r1 - r0) * 0.35)),
        'data-year': d.year,
      },
      g,
    );
    appear(c, e, Math.min(1200, i * 12), 300);
    tips(c, e, String(d.year), [
      { color: LATE, name: 'Growth', value: `${num(c, d.width, 2)} mm` },
      ...(narrow
        ? [{ color: ALERT, name: 'Narrow ring', value: `${Math.round((d.width / median) * 100)} % of the median` }]
        : []),
      ...events.filter((v) => v.year === d.year).map((v) => ({ name: '', value: v.name })),
    ]);
  });
  svgEl('circle', { cx, cy, r: Math.max(0.5, pith), fill: BARK }, g);
  // Events: a dot on their ring and their name on the side.
  if (side) {
    const lab = svgEl('g', { 'data-part': 'events' }, g);
    const x0 = c.w - side + 6;
    text(c, x0, 16, `${data.length} years, ${data[0].year}–${data[data.length - 1].year}`, lab, {
      size: 11,
      fill: c.theme.muted,
    });
    const step = Math.min(34, (c.h - 40) / events.length);
    events.forEach((v, i) => {
      const k = data.findIndex((d) => d.year === v.year);
      const r = outer[k];
      const a = -Math.PI / 2 + ((i + 0.5) / events.length) * Math.PI;
      const x = cx + r * Math.cos(a) * 0.98;
      const y = cy + r * Math.sin(a) * 0.98;
      const ty = 34 + i * step + step / 2;
      svgEl(
        'path',
        { d: `M${x} ${y}L${x0 - 6} ${ty - 4}`, fill: 'none', stroke: c.theme.strong, 'stroke-width': 1 },
        lab,
      );
      svgEl('circle', { cx: x, cy: y, r: 3, fill: ALERT, stroke: c.theme.surface, 'stroke-width': 1 }, lab);
      text(c, x0, ty - 6, String(v.year), lab, { size: 11, weight: 700, fill: c.theme.strong });
      text(c, x0, ty + 8, v.name, lab, { size: 11, fill: c.theme.label });
    });
    appear(c, lab, 1300);
  }
}

export const treerings: ChartDefinition<TreeRingsSpec> = {
  draw,
  describe: (s) => {
    const d = s.data ?? [];
    return d.length ? `Tree rings, ${d[0].year} to ${d[d.length - 1].year}, ${d.length} years` : 'No rings';
  },
  table: (s) => [
    ['Year', 'Growth (mm)', 'Event'],
    ...(s.data ?? []).map((d): Cell[] => [
      d.year,
      d.width,
      (s.events ?? []).find((e) => e.year === d.year)?.name ?? '',
    ]),
  ],
};
