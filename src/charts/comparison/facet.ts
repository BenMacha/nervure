import { gradient, hover, isNum, SIZE, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import { areaPath, barPath, linePath } from '../../core/path.ts';
import { linear, niceDomain } from '../../core/scale.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { FacetSpec } from '../../specs/comparison.ts';
import { grow, row, series, trace } from '../shared.ts';

function draw(c: Ctx, s: FacetSpec): void {
  const F = c.theme.font;
  const panels = s.panels.map((p, i) => ({ ...p, color: c.color(p.name, p.color, i) }));
  const n = panels.length;
  const k = s.categories.length;
  if (!n) return;
  const bars = s.kind === 'bar';
  // the grid with the fewest empty cells, then with panels closest to a usual chart shape
  const fits = (k: number) =>
    (n % k ? k - (n % k) : 0) * 10 + Math.abs(Math.log((c.w / k / (c.h / Math.ceil(n / k))) * 0.55));
  const choices = Array.from({ length: Math.max(1, Math.min(n, Math.floor(c.w / 130))) }, (_, k) => k + 1);
  const cols = Math.max(1, Math.min(n, Math.round(s.columns ?? choices.reduce((a, b) => (fits(b) < fits(a) ? b : a)))));
  const rows = Math.ceil(n / cols);
  const gapY = 12;
  const cellH = Math.max(30, (c.h - 20 - gapY * (rows - 1)) / rows);
  // one scale for every panel, so that they can be compared at a glance
  const domain = niceDomain(
    panels.flatMap((p) => p.data.filter(isNum)),
    {
      zero: bars,
      count: Math.max(2, Math.floor((cellH - 20) / 28)),
    },
  );
  const L = 8 + Math.max(0, ...domain.ticks.map((t) => textWidth(c.fmt(t), 11, F)));
  const gapX = Math.min(14, c.w * 0.04);
  const cellW = Math.max(10, (c.w - L - gapX * (cols - 1) - 4) / cols);
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  const g = series(c);
  panels.forEach((p, i) => {
    const col = i % cols;
    const x0 = L + col * (cellW + gapX);
    const y0 = Math.floor(i / cols) * (cellH + gapY);
    const T = y0 + 20;
    const B = y0 + cellH;
    const y = linear(domain, B, T);
    const band = cellW / Math.max(1, k);
    const x = (j: number) => (bars ? x0 + (j + 0.5) * band : x0 + (k > 1 ? (j * cellW) / (k - 1) : cellW / 2));
    text(c, x0, y0 + 13, fit(p.name, cellW, SIZE, F), back, { weight: 600, fill: c.theme.strong });
    domain.ticks.forEach((t) => {
      svgEl('line', { x1: x0, x2: x0 + cellW, y1: y(t), y2: y(t), stroke: c.theme.grid }, back);
      if (col === 0) text(c, L - 6, y(t) + 4, c.fmt(t), back, { anchor: 'end', size: 11 });
    });
    // the first and the last category under the panels of the last row
    if (i + cols >= n && k)
      [0, k - 1].forEach((j, m) => {
        if (m && k < 2) return;
        const name = fit(s.categories[j], cellW / 2 - 2, 11, F);
        text(c, x0 + (m ? cellW : 0), B + 14, name, back, {
          anchor: m ? 'end' : 'start',
          size: 11,
        });
      });
    const e = svgEl('g', { 'data-series': p.name }, g);
    if (bars) {
      const base = y(Math.max(domain.min, Math.min(domain.max, 0)));
      p.data.forEach((v, j) => {
        if (!isNum(v)) return;
        const w = Math.max(1, band * 0.7);
        const r = svgEl(
          'path',
          {
            d: barPath(x(j) - w / 2, Math.min(base, y(v)), w, Math.abs(base - y(v)), 2, v >= 0 ? 'top' : 'bottom'),
            fill: p.color,
          },
          e,
        );
        grow(c, r, 0, base, 'Y', i * 80 + j * 15, 500);
      });
    } else {
      // the other panels, faint, behind this one
      panels.forEach((o, m) => {
        if (m !== i)
          svgEl(
            'path',
            {
              d: linePath(o.data.map((v, j) => (isNum(v) ? [x(j), y(v)] : null))),
              fill: 'none',
              stroke: c.theme.muted,
              'stroke-opacity': 0.22,
            },
            e,
          );
      });
      const points = p.data.map((v, j): [number, number] | null => (isNum(v) ? [x(j), y(v)] : null));
      svgEl(
        'path',
        {
          d: areaPath(
            points,
            points.map((q) => (q ? [q[0], B] : null)),
          ),
          fill: gradient(c, p.color, 0.22, 0.02),
        },
        e,
      );
      trace(c, svgEl('path', { d: linePath(points), fill: 'none', stroke: p.color, 'stroke-width': 2 }, e), i * 80);
    }
    const zone = svgEl(
      'rect',
      { x: x0, y: T, width: cellW, height: B - T, fill: 'transparent', 'data-part': 'hover' },
      e,
    );
    hover(c, zone, (px, py) => {
      const j = Math.max(0, Math.min(k - 1, Math.round(bars ? (px - x0) / band - 0.5 : ((px - x0) / cellW) * (k - 1))));
      const v = p.data[j];
      if (k) c.tip(px, py, `${p.name} · ${s.categories[j]}`, isNum(v) ? [row(c, p.color, '', v)] : []);
    });
  });
}

export const facet: ChartDefinition<FacetSpec> = {
  draw,
  describe: (s) => `${s.panels.length} panels: ${s.panels.map((p) => p.name).join(', ')}`,
  table: (s) => [
    ['', ...s.panels.map((p) => p.name)],
    ...s.categories.map((k, i) => [k, ...s.panels.map((p) => p.data[i] ?? null)]),
  ],
};
