import { text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth, wrap } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { MilestonesSpec } from '../../specs/time.ts';
import { appear, series, tips, trace } from '../shared.ts';

function draw(c: Ctx, s: MilestonesSpec): void {
  const data = s.data ?? [];
  const n = data.length;
  if (!n) return;
  const F = c.theme.font;
  const wide = c.w >= 360;
  const lx = wide ? c.w / 2 : 12;
  const step = Math.max(1, (c.h - 8) / n);
  const y = (i: number) => 4 + (i + 0.5) * step;
  const g = series(c);
  trace(
    c,
    svgEl(
      'path',
      { d: `M${lx} ${y(0)}V${y(n - 1)}`, stroke: c.theme.muted, 'stroke-width': 2, fill: 'none', 'data-part': 'line' },
      g,
    ),
    0,
    700,
  );
  // a card may take the height of two steps when its neighbours stand on the other side
  const tall = Math.max(10, (wide ? step * 2 : step) - 8);
  data.forEach((d, i) => {
    const color = c.color(d.title, d.color, i);
    const left = wide && i % 2 === 0;
    const cw = Math.max(8, wide ? lx - 30 : c.w - lx - 22);
    const cx = left ? lx - 18 - cw : lx + 18;
    const inside = cw - 20;
    const head = wide ? '' : d.date;
    const lines = d.text
      ? wrap(d.text, inside, 11, F, Math.max(0, Math.floor((tall - 34 - (head ? 13 : 0)) / 14)))
      : [];
    const ch = Math.min(tall, 26 + (head ? 13 : 0) + lines.length * 14 + (lines.length ? 2 : 0));
    const cy = Math.max(2, Math.min(c.h - ch - 2, y(i) - ch / 2));
    const e = svgEl('g', { 'data-series': d.title, 'data-done': d.done ? 'true' : 'false' }, g);
    svgEl('line', { x1: left ? cx + cw : cx, x2: lx, y1: y(i), y2: y(i), stroke: color, 'stroke-width': 1.5 }, e);
    svgEl(
      'rect',
      { x: cx, y: cy, width: cw, height: ch, rx: 8, fill: c.theme.surface, stroke: color, 'stroke-width': 1.5 },
      e,
    );
    svgEl(
      'rect',
      { x: left ? cx + cw - 4 : cx, y: cy + 6, width: 4, height: Math.max(0, ch - 12), rx: 2, fill: color },
      e,
    );
    let ty = cy + 17;
    if (head) {
      text(c, cx + 12, ty, fit(head, inside, 10, F), e, { size: 10, weight: 700, fill: color });
      ty += 13;
    }
    if (ch >= 18) text(c, cx + 12, ty, fit(d.title, inside, 12, F), e, { size: 12, weight: 700, fill: c.theme.strong });
    lines.forEach((l, k) => text(c, cx + 12, ty + 16 + k * 14, l, e, { size: 11 }));
    svgEl(
      'circle',
      { cx: lx, cy: y(i), r: 6, fill: d.done ? color : c.theme.surface, stroke: color, 'stroke-width': 2.5 },
      e,
    );
    if (wide) {
      const w = textWidth(d.date, 11, F);
      text(c, left ? lx + 14 : lx - 14 - Math.min(w, lx - 20), y(i) + 4, fit(d.date, lx - 20, 11, F), e, {
        size: 11,
        weight: 700,
        fill: c.theme.strong,
      });
    }
    appear(c, e, 200 + Math.min(900, i * 120));
    tips(c, e, d.title, [
      { color, name: d.date, value: d.done ? 'Done' : 'To come' },
      ...(d.text ? [{ name: d.text }] : []),
    ]);
  });
}

export const milestones: ChartDefinition<MilestonesSpec> = {
  draw,
  describe: (s) =>
    (s.data ?? []).map((d) => `${d.date}: ${d.title}${d.done ? ' (done)' : ''}`).join('; ') || 'No milestone',
  table: (s) => [
    ['Date', 'Title', 'Text', 'Done'],
    ...(s.data ?? []).map((d) => [d.date, d.title, d.text ?? '', d.done ? 'yes' : 'no']),
  ],
};
