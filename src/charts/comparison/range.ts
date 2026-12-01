import { legend, text, type Ctx } from '../../core/context.ts';
import { svgEl, textWidth } from '../../core/dom.ts';
import { niceDomain } from '../../core/scale.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { RangeSpec } from '../../specs/comparison.ts';
import { appear, grow, row, rowFrame, series, ticksAcross, tips } from '../shared.ts';

const finite = (d: RangeSpec['data'][number]) => Number.isFinite(d.min) && Number.isFinite(d.max);

function draw(c: Ctx, s: RangeSpec): void {
  const F = c.theme.font;
  const data = s.data.filter(finite);
  const base = c.color('range', s.color, 0);
  const now = s.valueName ?? 'Now';
  const marked = data.some((d) => Number.isFinite(d.value));
  const bottom = marked
    ? legend(c, [
        { name: 'Range', color: base },
        { name: now, color: c.theme.strong },
      ])
    : 0;
  const inner = { ...c, h: Math.max(40, c.h - bottom) };
  const right = 10 + Math.max(0, ...data.map((d) => textWidth(c.fmt(Math.max(d.min, d.max)), 11, F)));
  const f = rowFrame(
    inner,
    data.map((d) => d.name),
    niceDomain(
      data.flatMap((d) => [d.min, d.max, d.value ?? d.min]),
      { count: ticksAcross(c) },
    ),
    { right: Math.min(c.w * 0.18, right) },
  );
  const g = series(c);
  const h = Math.max(2, Math.min(16, f.step * 0.5));
  data.forEach((d, i) => {
    const y = f.middle(i);
    const lo = Math.min(d.min, d.max);
    const hi = Math.max(d.min, d.max);
    const color = c.color(d.name, d.color ?? base, i);
    const e = svgEl('g', { 'data-series': d.name }, g);
    svgEl(
      'rect',
      { x: f.x(lo), y: y - h / 2, width: Math.max(h, f.x(hi) - f.x(lo)), height: h, rx: h / 2, fill: color },
      e,
    );
    grow(c, e, (f.x(lo) + f.x(hi)) / 2, y, 'X', i * 60, 600);
    if (f.step > 13) {
      const t = text(c, f.x(hi) + h / 2 + 4, y + 4, c.fmt(hi), g, { size: 11, fill: c.theme.muted });
      appear(c, t, 400 + i * 60);
      if (f.x(lo) - f.L > textWidth(c.fmt(lo), 11, F) + h / 2 + 10)
        appear(c, text(c, f.x(lo) - h / 2 - 4, y + 4, c.fmt(lo), g, { anchor: 'end', size: 11, fill: c.theme.muted }));
    }
    const rows = [row(c, color, 'Low', lo), row(c, color, 'High', hi)];
    if (d.value !== undefined && Number.isFinite(d.value)) {
      rows.push(row(c, c.theme.strong, now, d.value));
      const m = svgEl(
        'circle',
        {
          cx: f.x(d.value),
          cy: y,
          r: Math.max(2, h / 2 + 1),
          fill: c.theme.strong,
          stroke: c.theme.halo,
          'stroke-width': 2,
          'data-part': 'target',
        },
        g,
      );
      appear(c, m, 500 + i * 60);
      tips(c, m, d.name, rows);
    }
    tips(c, e, d.name, rows);
  });
}

export const range: ChartDefinition<RangeSpec> = {
  draw,
  describe: (s) => s.data.map((d) => `${d.name} ${d.min} to ${d.max}`).join(', '),
  table: (s) => [
    ['Name', 'Min', 'Max', s.valueName ?? 'Now'],
    ...s.data.map((d) => [d.name, d.min, d.max, d.value ?? null]),
  ],
};
