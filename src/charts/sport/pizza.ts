import { legend, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import { polar, ringPath } from '../../core/path.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { PizzaSpec } from '../../specs/sport.ts';
import { grow, series, tips } from '../shared.ts';
import { clamp } from './kit.ts';

function draw(c: Ctx, s: PizzaSpec): void {
  const data = s.data.filter((d) => Number.isFinite(d.value));
  const n = data.length;
  if (!n) return;
  const F = c.theme.font;
  const groups = [...new Set(data.map((d) => d.group ?? ''))];
  const colorOf = new Map(groups.map((name, i) => [name, c.color(name || 'Value', s.colors?.[name], i)]));
  const bottom =
    groups.length > 1 && c.h > 160
      ? legend(
          c,
          groups.map((name) => ({ name, color: colorOf.get(name)! })),
        )
      : 0;
  const head = s.player && c.h > 140 ? 20 : 0;
  if (head) text(c, c.w / 2, 14, s.player!, c.svg, { anchor: 'middle', size: 13, weight: 700, fill: c.theme.strong });
  const labels = Math.min(c.w, c.h) > 180;
  const room = labels ? Math.min(90, Math.max(...data.map((d) => textWidth(d.name, 10, F))) + 10) : 4;
  const R = Math.max(10, Math.min((c.w - room * 2) / 2, (c.h - head - bottom - (labels ? 34 : 8)) / 2));
  const cx = c.w / 2;
  const cy = head + (c.h - head - bottom) / 2;
  const r0 = R * 0.1;
  const step = (2 * Math.PI) / n;
  const pad = Math.min(0.03, step * 0.1);
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  [25, 50, 75, 100].forEach((p) =>
    svgEl(
      'circle',
      {
        cx,
        cy,
        r: r0 + ((R - r0) * p) / 100,
        fill: 'none',
        stroke: c.theme.grid,
        'stroke-dasharray': p < 100 ? '3 3' : undefined,
      },
      back,
    ),
  );
  const g = series(c);
  data.forEach((d, i) => {
    const color = colorOf.get(d.group ?? '')!;
    const a0 = i * step + pad;
    const a1 = (i + 1) * step - pad;
    const v = clamp(d.value, 0, 100);
    const r = r0 + ((R - r0) * v) / 100;
    svgEl('path', { d: ringPath(cx, cy, r0, R, a0, a1), fill: color, 'fill-opacity': 0.12 }, back);
    const e = svgEl('g', { 'data-series': d.name }, g);
    const slice = svgEl(
      'path',
      {
        d: ringPath(cx, cy, r0, Math.max(r0 + 0.5, r), a0, a1),
        fill: color,
        stroke: c.theme.surface,
        'stroke-width': 1,
      },
      e,
    );
    grow(c, slice, cx, cy, '', 100 + i * 50, 700);
    const mid = (a0 + a1) / 2;
    if (R > 70) {
      const [bx, by] = polar(cx, cy, Math.max(r0 + 12, r - 2), mid);
      const t = String(Math.round(v));
      const w = textWidth(t, 10, F) + 8;
      const badge = svgEl('g', {}, e);
      svgEl(
        'rect',
        { x: bx - w / 2, y: by - 8, width: w, height: 16, rx: 5, fill: c.theme.surface, stroke: color },
        badge,
      );
      text(c, bx, by + 4, t, badge, { anchor: 'middle', size: 10, weight: 700, fill: c.theme.strong });
      grow(c, badge, bx, by, '', 600 + i * 50, 300);
    }
    if (labels) {
      const [lx, ly] = polar(cx, cy, R + 8, mid);
      const side = Math.sin(mid);
      const anchor = Math.abs(side) < 0.2 ? 'middle' : side > 0 ? 'start' : 'end';
      const room2 = anchor === 'middle' ? room * 1.6 : side > 0 ? c.w - lx - 2 : lx - 2;
      text(c, lx, ly + 4 + (Math.cos(mid) > 0.6 ? -4 : Math.cos(mid) < -0.6 ? 6 : 0), fit(d.name, room2, 10, F), e, {
        anchor,
        size: 10,
        fill: c.theme.label,
      });
    }
    tips(c, e, d.name, [
      { color, name: d.group ? `${d.group}, percentile` : 'percentile', value: String(Math.round(v)) },
      ...(d.raw ? [{ name: 'figure', value: d.raw }] : []),
    ]);
  });
  svgEl('circle', { cx, cy, r: r0, fill: c.theme.surface, stroke: c.theme.grid }, g);
}

export const pizza: ChartDefinition<PizzaSpec> = {
  draw,
  describe: (s) =>
    `${s.player ? `${s.player}, ` : ''}percentiles: ${s.data.map((d) => `${d.name} ${Math.round(d.value)}`).join(', ')}`,
  table: (s) => [
    ['Figure', 'Group', 'Percentile', 'Value'],
    ...s.data.map((d): Cell[] => [d.name, d.group ?? null, d.value, d.raw ?? null]),
  ],
};
