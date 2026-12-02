import { addMark, hover, legend, said, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import { marker } from '../../core/marker.ts';
import { polar, linePath } from '../../core/path.ts';
import { niceDomain } from '../../core/scale.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { RadarSpec } from '../../types.ts';

function draw(c: Ctx, input: RadarSpec): void {
  const all = input.series.map((x, i) => ({ ...x, color: c.color(x.name, x.color, i) }));
  const s = { ...input, series: all.filter((x) => !c.hidden.has(x.name)) };
  const n = s.indicators.length;
  if (!n) return;
  const shapeOf = (x: (typeof all)[number]) => (typeof x.dots === 'object' ? (x.dots.shape ?? 'circle') : undefined);
  const bottom =
    all.length > 1 && s.legend !== false
      ? legend(
          c,
          all.map((x) => ({ name: x.name, color: x.color, shape: shapeOf(x) })),
          true,
        )
      : 0;
  const cx = c.w / 2;
  const cy = (c.h - bottom) / 2;
  const r = Math.max(10, Math.min(c.w / 2 - 80, cy - 26));
  c.area = { x: cx - r, y: cy - r, width: 2 * r, height: 2 * r };
  const max = niceDomain([...s.series.flatMap((x) => x.values), ...s.indicators.map((i) => i.max ?? 0)], {
    zero: true,
    count: 4,
    min: 0,
  });
  const at = (i: number, v: number) => polar(cx, cy, (v / (max.max || 1)) * r, (i / n) * Math.PI * 2);
  const ring = (f: (i: number) => number) => `${linePath(s.indicators.map((_, i) => at(i, f(i))))}Z`;
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  max.ticks
    .filter((t) => t > 0)
    .forEach((t) => {
      svgEl('path', { d: ring(() => t), fill: 'none', stroke: c.theme.grid }, back);
      if (t < max.max) text(c, cx + 4, cy - (t / max.max) * r - 3, c.fmt(t), back, { size: 10, fill: c.theme.muted });
    });
  s.indicators.forEach((ind, i) => {
    const [x, y] = at(i, max.max);
    svgEl('line', { x1: cx, y1: cy, x2: x, y2: y, stroke: c.theme.grid }, back);
    const [lx, ly] = polar(cx, cy, r + 12, (i / n) * Math.PI * 2);
    const dx = lx - cx;
    const anchor = Math.abs(dx) < 8 ? 'middle' : dx > 0 ? 'start' : 'end';
    const t = text(
      c,
      lx,
      ly + 4,
      fit(ind.name, anchor === 'middle' ? 160 : anchor === 'start' ? c.w - lx - 4 : lx - 4, 11, c.theme.font),
      back,
      { anchor, size: 11 },
    );
    if (t.textContent !== ind.name) svgEl('title', {}, t, ind.name);
  });
  const marks = svgEl('g', { 'data-part': 'series' }, c.svg);
  s.series.forEach((x, k) => {
    const p = svgEl(
      'path',
      {
        d: ring((i) => x.values[i] ?? 0),
        fill: x.color,
        'fill-opacity': 0.2,
        stroke: x.color,
        'stroke-width': 2,
        'stroke-linejoin': 'round',
      },
      marks,
    );
    const dots = x.dots ? svgEl('g', { 'data-series': x.name }, marks) : null;
    if (dots) {
      const style = typeof x.dots === 'object' ? x.dots : {};
      const size = Number.isFinite(style.size) ? Math.max(1, Math.min(20, style.size!)) : 4;
      s.indicators.forEach((_, i) => {
        const [px, py] = at(i, x.values[i] ?? 0);
        marker(style.shape, px, py, size, { fill: x.color, stroke: c.theme.halo, 'stroke-width': 1.5 }, dots);
      });
    }
    if (c.anim)
      for (const e of dots ? [p, dots] : [p]) {
        e.style.transformOrigin = `${cx}px ${cy}px`;
        c.animate(e, [{ transform: 'scale(0)' }, { transform: 'none' }], 800, k * 120);
      }
  });
  const zone = svgEl('circle', { cx, cy, r: r + 10, fill: 'transparent', 'data-part': 'hover' }, c.svg);
  const rowsAt = (i: number) =>
    s.series.map((x) => ({ color: x.color, name: x.name, value: c.fmt(x.values[i] ?? 0, x.name) }));
  const pointOf = (i: number, k = 0) => {
    const x = s.series[k] as (typeof s.series)[number] | undefined;
    return { series: x?.name, label: s.indicators[i].name, value: x?.values[i], index: i, color: x?.color };
  };
  hover(c, zone, (px, py) => {
    const i = ((Math.round((Math.atan2(px - cx, cy - py) / (Math.PI * 2)) * n) % n) + n) % n;
    // the series whose point is nearest to the pointer
    const d = s.series.map((x) => Math.hypot(...at(i, x.values[i] ?? 0).map((v, j) => v - (j ? py : px))));
    c.tip(px, py, s.indicators[i].name, rowsAt(i), pointOf(i, d.indexOf(Math.min(...d))));
  });
  s.series.forEach((x, k) =>
    s.indicators.forEach((ind, i) => {
      const [mx, my] = at(i, x.values[i] ?? 0);
      const rows = [{ color: x.color, name: x.name, value: c.fmt(x.values[i] ?? 0, x.name) }];
      addMark(c, { x: mx, y: my, title: ind.name, rows, label: said(ind.name, rows), point: pointOf(i, k) }, k);
    }),
  );
}

export const radar: ChartDefinition<RadarSpec> = {
  draw,
  describe: (s) => s.series.map((x) => x.name).join(', '),
  table: (s) => [
    ['', ...s.series.map((x) => x.name)],
    ...s.indicators.map((d, i) => [d.name, ...s.series.map((x) => x.values[i] ?? null)]),
  ],
};
