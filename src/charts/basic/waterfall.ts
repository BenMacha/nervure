import { addMark, hover, said, text, type Ctx } from '../../core/context.ts';
import { categoryFrame, ticksFor } from '../../core/frame.ts';
import { svgEl } from '../../core/dom.ts';
import { barPath } from '../../core/path.ts';
import { niceDomain } from '../../core/scale.ts';
import { series } from '../shared.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { WaterfallSpec } from '../../types.ts';

function draw(c: Ctx, s: WaterfallSpec): void {
  const n = s.data.length;
  if (!n) return;
  let level = 0;
  const steps = s.data.map((d) => {
    const from = d.total ? 0 : level;
    const to = d.total ? d.value : level + d.value;
    level = to;
    return { ...d, from, to };
  });
  const D = niceDomain(
    steps.flatMap((d) => [d.from, d.to]),
    { zero: true, count: ticksFor(c) },
  );
  const { L, band, y } = categoryFrame(
    c,
    s.data.map((d) => d.name),
    D,
    22,
  );
  const g = series(c);
  steps.forEach((d, i) => {
    const x = L + i * band + band * 0.14;
    const w = band * 0.72;
    const up = d.to >= d.from;
    const top = y(Math.max(d.from, d.to));
    const h = Math.max(1, Math.abs(y(d.from) - y(d.to)));
    const color =
      d.color ?? (d.total ? (s.totalColor ?? c.theme.palette[0]) : up ? (s.up ?? '#2a9d8f') : (s.down ?? '#d1495b'));
    const p = svgEl(
      'path',
      { d: barPath(x, top, w, h, 4, up ? 'top' : 'bottom'), fill: color, 'data-series': d.name },
      g,
    );
    if (c.anim) {
      p.style.transformOrigin = `0 ${y(d.from)}px`;
      c.animate(p, [{ transform: 'scaleY(0)' }, { transform: 'none' }], 450, i * 90);
    }
    const rows = [{ color, name: '', value: `${!d.total && d.value > 0 ? '+' : ''}${c.fmt(d.value)}` }];
    const point = { label: d.name, value: d.value, index: i, item: s.data[i], color };
    addMark(c, { el: p, title: d.name, rows, label: said(d.name, rows), point });
    hover(c, p, (px, py) => c.tip(px, py, d.name, rows, point));
    if (i + 1 < n)
      svgEl(
        'line',
        { x1: x + w, x2: x + band, y1: y(d.to), y2: y(d.to), stroke: c.theme.muted, 'stroke-dasharray': '2 3' },
        g,
      );
    text(c, x + w / 2, top - 6, `${!d.total && d.value > 0 ? '+' : ''}${c.fmt(d.value)}`, g, {
      anchor: 'middle',
      size: 11,
    });
  });
}

export const waterfall: ChartDefinition<WaterfallSpec> = {
  draw,
  describe: (s) => s.data.map((d) => `${d.name} ${d.value}`).join(', '),
  table: (s) => [['Name', 'Value'], ...s.data.map((d) => [d.name, d.value])],
};
