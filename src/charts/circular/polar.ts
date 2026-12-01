import { hover, legend, text, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { polar as point } from '../../core/path.ts';
import { niceDomain } from '../../core/scale.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { PolarSpec } from '../../specs/circular.ts';
import { series, grow, row } from '../shared.ts';

function draw(c: Ctx, s: PolarSpec): void {
  const all = s.series.map((x, i) => ({ ...x, color: c.color(x.name, x.color, i) }));
  const list = all.filter((x) => !c.hidden.has(x.name));
  const bottom = all.length > 1 ? legend(c, all, true) : 0;
  const n = s.categories.length;
  if (!n) return;
  const cx = c.w / 2;
  const cy = (c.h - bottom) / 2;
  const r = Math.max(20, Math.min(cx, cy) - 24);
  const domain = niceDomain(
    list.flatMap((x) => x.data),
    { zero: true, count: 4, min: 0 },
  );
  const at = (i: number, v: number) => point(cx, cy, (Math.max(0, v) / domain.max) * r, (i / n) * Math.PI * 2);
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  const g = series(c);
  domain.ticks
    .filter((t) => t > 0)
    .forEach((t) => {
      svgEl('circle', { cx, cy, r: (t / domain.max) * r, fill: 'none', stroke: c.theme.grid }, back);
      text(c, cx + 3, cy - (t / domain.max) * r - 3, c.fmt(t), back, { size: 9, fill: c.theme.muted });
    });
  const every = Math.max(1, Math.ceil((n * 26) / (Math.PI * 2 * r)));
  s.categories.forEach((k, i) => {
    if (i % every) return;
    const [x, y] = point(cx, cy, r + 13, (i / n) * Math.PI * 2);
    text(c, x, y + 4, k, back, { anchor: 'middle', size: 10 });
  });
  list.forEach((m, k) => {
    const points = Array.from({ length: n + 1 }, (_, i) => at(i % n, m.data[i % n] ?? 0));
    const d = `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;
    const e = svgEl(
      'path',
      {
        d,
        fill: m.color,
        'fill-opacity': 0.14,
        stroke: m.color,
        'stroke-width': 2,
        'stroke-linejoin': 'round',
        'data-series': m.name,
      },
      g,
    );
    grow(c, e, cx, cy, '', k * 120, 700);
  });
  const zone = svgEl('circle', { cx, cy, r: r + 8, fill: 'transparent', 'data-part': 'hover' }, c.svg);
  hover(c, zone, (px, py) => {
    const i = ((Math.round((Math.atan2(px - cx, cy - py) / (Math.PI * 2)) * n) % n) + n) % n;
    c.tip(
      px,
      py,
      s.categories[i],
      list.map((m) => row(c, m.color, m.name, m.data[i] ?? 0)),
    );
  });
}

export const polar: ChartDefinition<PolarSpec> = {
  draw,
  describe: (s) => s.series.map((x) => x.name).join(', '),
  table: (s) => [
    ['', ...s.series.map((x) => x.name)],
    ...s.categories.map((k, i) => [k, ...s.series.map((x) => x.data[i] ?? null)]),
  ],
};
