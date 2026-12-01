import { text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import { polar, ringPath } from '../../core/path.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { ChordSpec } from '../../specs/circular.ts';
import { series, appear, tips, row } from '../shared.ts';

function draw(c: Ctx, s: ChordSpec): void {
  const n = s.names.length;
  const v = (i: number, j: number) => Math.max(0, s.matrix[i]?.[j] ?? 0);
  const sums = s.names.map((_, i) => s.names.reduce((t, _2, j) => t + v(i, j), 0));
  const total = sums.reduce((a, b) => a + b, 0);
  if (!total) return;
  const cx = c.w / 2;
  const cy = c.h / 2;
  const r = Math.max(20, Math.min(cx, cy) - 26);
  const inner = r - 12;
  const pad = Math.min(0.05, 1 / n);
  const k = (Math.PI * 2 - pad * n) / total;
  const g = series(c);
  const colors = s.names.map((name, i) => c.color(name, s.colors?.[i], i));
  let a = 0;
  const starts = sums.map((x) => {
    const from = a;
    a += x * k + pad;
    return from;
  });
  const part = s.names.map((_, i) => {
    let at = starts[i];
    return s.names.map((_2, j) => {
      const from = at;
      at += v(i, j) * k;
      return [from, at] as const;
    });
  });
  for (let i = 0; i < n; i++)
    for (let j = i; j < n; j++) {
      if (!v(i, j) && !v(j, i)) continue;
      const [a0, a1] = part[i][j];
      const [b0, b1] = part[j][i];
      const p = (t: number) =>
        polar(cx, cy, inner, t)
          .map((x) => x.toFixed(1))
          .join(' ');
      const big = (x: number, y: number) => (y - x > Math.PI ? 1 : 0);
      const from = v(i, j) >= v(j, i) ? i : j;
      const e = svgEl(
        'path',
        {
          d: `M${p(a0)}A${inner} ${inner} 0 ${big(a0, a1)} 1 ${p(a1)}Q${cx} ${cy} ${p(b0)}A${inner} ${inner} 0 ${big(b0, b1)} 1 ${p(b1)}Q${cx} ${cy} ${p(a0)}Z`,
          fill: colors[from],
          'fill-opacity': 0.45,
          stroke: colors[from],
          'stroke-opacity': 0.5,
          'data-series': s.names[from],
        },
        g,
      );
      appear(c, e, 200 + (i + j) * 60);
      tips(
        c,
        e,
        i === j ? s.names[i] : `${s.names[i]}, ${s.names[j]}`,
        i === j
          ? [row(c, colors[i], '', v(i, i))]
          : [
              row(c, colors[i], `${s.names[i]} \u2192 ${s.names[j]}`, v(i, j)),
              row(c, colors[j], `${s.names[j]} \u2192 ${s.names[i]}`, v(j, i)),
            ],
      );
    }
  s.names.forEach((name, i) => {
    const end = starts[i] + sums[i] * k;
    const e = svgEl(
      'path',
      {
        d: ringPath(cx, cy, inner + 2, r, starts[i], Math.max(starts[i] + 0.002, end)),
        fill: colors[i],
        'data-series': name,
      },
      g,
    );
    appear(c, e, i * 60);
    tips(c, e, name, [row(c, colors[i], '', sums[i])]);
    const mid = (starts[i] + end) / 2;
    const [x, y] = polar(cx, cy, r + 9, mid);
    const side = Math.sin(mid);
    text(c, x, y + 4, fit(name, Math.max(24, side > 0.15 ? c.w - x : side < -0.15 ? x : 100), 11, c.theme.font), g, {
      anchor: Math.abs(side) < 0.15 ? 'middle' : side > 0 ? 'start' : 'end',
      size: 11,
    });
  });
}

export const chord: ChartDefinition<ChordSpec> = {
  draw,
  describe: (s) => s.names.join(', '),
  table: (s) => [
    ['', ...s.names],
    ...s.names.map((name, i) => [name, ...s.names.map((_, j) => s.matrix[i]?.[j] ?? null)]),
  ],
};
