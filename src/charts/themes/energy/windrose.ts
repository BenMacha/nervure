import { isNum, legend, text, type Ctx } from '../../../core/context.ts';
import { svgEl } from '../../../core/dom.ts';
import { polar, ringPath } from '../../../core/path.ts';
import type { ChartDefinition, Cell } from '../../../core/registry.ts';
import { niceDomain } from '../../../core/scale.ts';
import type { WindRoseSpec } from '../../../specs/themes-energy.ts';
import { grow, series, tips } from '../../shared.ts';
import { num } from './kit.ts';

const RAMP = ['#c7e9f1', '#7fc1e0', '#4f8fd8', '#3f5fb8', '#6b3fa0', '#a3326e'];
const total = (v: number[]) => v.filter(isNum).reduce((a, b) => a + Math.max(0, b), 0);

function draw(c: Ctx, s: WindRoseSpec): void {
  const rows = s.data ?? [];
  const classes = s.classes ?? [];
  if (!rows.length || !classes.length) return;
  const colors = classes.map((name, k) =>
    c.color(name, s.colors?.[k] ?? RAMP[Math.round((k * (RAMP.length - 1)) / Math.max(1, classes.length - 1))], k),
  );
  const lh =
    s.legend !== false && (c.h >= 260 || (c.h >= 160 && c.w >= 400))
      ? legend(
          c,
          classes.map((name, k) => ({ name, color: colors[k] })),
        )
      : 0;
  const cx = c.w / 2;
  const cy = (c.h - lh) / 2;
  const R = Math.max(8, Math.min(c.w / 2 - 22, (c.h - lh) / 2 - 18));
  const r0 = R * 0.12;
  const max = Math.max(1, ...rows.map((d) => total(d.values ?? [])));
  const dom = niceDomain([0, max], { zero: true, count: R > 90 ? 4 : 2 });
  const rad = (v: number) => r0 + (v / (dom.max || 1)) * (R - r0);
  const n = rows.length;
  const slice = (Math.PI * 2) / n;
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  for (const t of dom.ticks.slice(1)) {
    const outer = t === dom.ticks[dom.ticks.length - 1];
    svgEl('circle', { cx, cy, r: rad(t), fill: 'none', stroke: c.theme.grid }, back);
    if (R > 50 && !outer) {
      const [x, y] = polar(cx, cy, rad(t), slice / 2);
      text(c, x + 2, y - 2, `${c.fmt(t)} %`, back, { size: 10, fill: c.theme.muted });
    }
  }
  rows.forEach((d, i) => {
    const a = i * slice;
    const [x1, y1] = polar(cx, cy, r0, a);
    const [x2, y2] = polar(cx, cy, R, a);
    svgEl('line', { x1, y1, x2, y2, stroke: c.theme.grid }, back);
    const every = n > 8 && R < 90 ? 2 : 1;
    if (i % every === 0 && R > 30) {
      const [lx, ly] = polar(cx, cy, R + 11, a);
      text(c, lx, ly + 4, d.direction, back, {
        anchor: 'middle',
        size: 11,
        weight: i % 4 === 0 ? 700 : undefined,
        fill: c.theme.label,
      });
    }
  });
  const g = series(c);
  const pad = slice * 0.08;
  rows.forEach((d, i) => {
    const a = i * slice;
    let acc = 0;
    classes.forEach((name, k) => {
      const v = d.values?.[k];
      if (!isNum(v) || v <= 0) return;
      const from = rad(acc);
      acc += v;
      const e = svgEl(
        'path',
        {
          d: ringPath(cx, cy, from, rad(acc), a - slice / 2 + pad, a + slice / 2 - pad),
          fill: colors[k],
          stroke: c.theme.surface,
          'stroke-width': 0.6,
          'data-series': name,
        },
        g,
      );
      grow(c, e, cx, cy, '', i * 30 + k * 60, 500);
      tips(c, e, `From ${d.direction}`, [
        { color: colors[k], name, value: `${num(c, v)} %` },
        { name: 'All speeds', value: `${num(c, total(d.values ?? []))} %` },
      ]);
    });
  });
  svgEl('circle', { cx, cy, r: r0, fill: c.theme.surface, stroke: c.theme.grid }, g);
  if (isNum(s.calm) && r0 >= 12)
    text(c, cx, cy + 4, `${num(c, s.calm, 0)} %`, g, {
      anchor: 'middle',
      size: Math.min(12, r0 * 0.7),
      weight: 700,
      fill: c.theme.strong,
    });
}

export const windrose: ChartDefinition<WindRoseSpec> = {
  draw,
  describe: (s) => {
    const rows = s.data ?? [];
    if (!rows.length) return 'No wind';
    const top = rows.reduce((b, d) => (total(d.values ?? []) > total(b.values ?? []) ? d : b), rows[0]);
    return `Wind rose, ${rows.length} directions, mostly from ${top.direction}${isNum(s.calm) ? `, calm ${s.calm} %` : ''}`;
  },
  table: (s) => [
    ['Direction', ...(s.classes ?? []).map((k) => `${k} (%)`)],
    ...(s.data ?? []).map((d): Cell[] => [d.direction, ...(s.classes ?? []).map((_, k) => d.values?.[k] ?? null)]),
    ...(isNum(s.calm) ? [['Calm', s.calm] as Cell[]] : []),
  ],
};
