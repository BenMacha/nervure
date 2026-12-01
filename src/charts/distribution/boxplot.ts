import { hover, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { categoryFrame, ticksFor } from '../../core/frame.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import { boxStats, niceDomain } from '../../core/scale.ts';
import type { Box, BoxplotSpec } from '../../specs/distribution.ts';
import { series } from '../shared.ts';

const numbers = (d: Box) => {
  const own = boxStats(d.values ?? []);
  return {
    min: d.min ?? own.min,
    q1: d.q1 ?? own.q1,
    median: d.median ?? own.median,
    q3: d.q3 ?? own.q3,
    max: d.max ?? own.max,
    outliers: d.outliers ?? own.outliers,
  };
};

function draw(c: Ctx, s: BoxplotSpec): void {
  if (!s.data.length) return;
  const boxes = s.data.map((d, i) => ({ name: d.name, color: c.color(d.name, d.color, i), ...numbers(d) }));
  const domain = niceDomain(
    boxes.flatMap((b) => [b.min, b.max, ...b.outliers]),
    { count: ticksFor(c) },
  );
  const { band, y, centre } = categoryFrame(
    c,
    boxes.map((b) => b.name),
    domain,
  );
  const g = series(c);
  const width = Math.min(60, band * 0.5);
  boxes.forEach((b, i) => {
    const x = centre(i);
    const e = svgEl('g', { 'data-series': b.name }, g);
    const line = (x1: number, x2: number, y1: number, y2: number, weight = 1.5) =>
      svgEl('line', { x1, x2, y1, y2, stroke: b.color, 'stroke-width': weight }, e);
    line(x, x, y(b.max), y(b.q3));
    line(x, x, y(b.q1), y(b.min));
    line(x - width / 4, x + width / 4, y(b.max), y(b.max));
    line(x - width / 4, x + width / 4, y(b.min), y(b.min));
    svgEl(
      'rect',
      {
        x: x - width / 2,
        y: y(b.q3),
        width,
        height: Math.max(1, y(b.q1) - y(b.q3)),
        rx: 3,
        fill: b.color,
        'fill-opacity': 0.25,
        stroke: b.color,
        'stroke-width': 1.5,
      },
      e,
    );
    line(x - width / 2, x + width / 2, y(b.median), y(b.median), 2.5);
    b.outliers.forEach((v) => {
      svgEl('circle', { cx: x, cy: y(v), r: 3, fill: 'none', stroke: b.color }, e);
    });
    if (c.anim) {
      e.style.transformOrigin = `0 ${y(b.median)}px`;
      c.animate(
        e,
        [
          { opacity: 0, transform: 'scaleY(0)' },
          { opacity: 1, transform: 'none' },
        ],
        600,
        i * 80,
      );
    }
    hover(c, e, (px, py) => {
      c.tip(
        px,
        py,
        b.name,
        (['max', 'q3', 'median', 'q1', 'min'] as const).map((k) => ({
          color: k === 'median' ? b.color : undefined,
          name: k,
          value: c.fmt(b[k]),
        })),
      );
    });
  });
}

export const boxplot: ChartDefinition<BoxplotSpec> = {
  draw,
  describe: (s) => s.data.map((d) => `${d.name} ${numbers(d).median}`).join(', '),
  table: (s) => [
    ['Name', 'Min', 'Q1', 'Median', 'Q3', 'Max'],
    ...s.data.map((d) => {
      const b = numbers(d);
      return [d.name, b.min, b.q1, b.median, b.q3, b.max];
    }),
  ],
};
