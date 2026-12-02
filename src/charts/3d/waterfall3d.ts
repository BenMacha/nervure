import { isNum, legend, type Ctx } from '../../core/context.ts';
import { svgEl, textWidth } from '../../core/dom.ts';
import { linear, niceDomain } from '../../core/scale.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { Waterfall3DSpec } from '../../specs/3d.ts';
import { grow } from '../shared.ts';
import { camera, clamp, line, mark, paint, prism, rect, roomy, turnable, viewOf, walls, type Box } from './space.ts';

function draw(c: Ctx, s: Waterfall3DSpec): void {
  const data = (s.data ?? []).filter((d) => isNum(d.value));
  const n = data.length;
  const up = s.up ?? '#2a9d8f';
  const down = s.down ?? '#d1495b';
  const total = s.totalColor ?? c.theme.palette[0] ?? '#30466b';
  const bottom =
    s.legend !== false && roomy(c) && n
      ? legend(c, [
          { name: 'Increase', color: up },
          { name: 'Decrease', color: down },
          ...(data.some((d) => d.total) ? [{ name: 'Total', color: total }] : []),
        ])
      : 0;
  if (!n) return;
  // where each block starts and ends
  let run = 0;
  const steps = data.map((d) => {
    const from = d.total ? 0 : run;
    run = d.total ? d.value : run + d.value;
    return { d, from, to: run };
  });
  const domain = niceDomain(
    steps.flatMap((x) => [x.from, x.to]),
    { zero: true, count: Math.max(2, Math.min(6, Math.floor(c.h / 50))) },
  );
  const H = clamp(n * 0.4, 1.4, 3.2);
  const z = linear(domain, 0, H);
  const box: Box = [0, n, 0, 1, 0, H];
  const small = c.w < 150 || c.h < 90;
  const left = small ? 4 : 10 + Math.max(0, ...domain.ticks.map((t) => textWidth(c.fmt(t), 11, c.theme.font)));
  const v = viewOf(c, s, 24, 18, 5, 80);
  const cam = camera(
    v,
    box,
    {
      x: left,
      y: small ? 4 : s.rotate ? 30 : 10,
      w: Math.max(1, c.w - left - (small ? 4 : 16)),
      h: Math.max(1, c.h - bottom - (small ? 8 : s.rotate ? 58 : 38)),
    },
    !!s.rotate,
  );
  walls(c, cam, box, {
    ticks: domain.ticks.map((t) => ({ z: z(t), label: c.fmt(t) })),
    columns: data.map((d, i) => ({ at: i + 0.5, label: d.name })),
  });
  const g = svgEl('g', { 'data-part': 'series' }, c.svg);
  const half = clamp(s.width ?? 0.6, 0.2, 1) / 2;
  const [y0, y1] = [0.5 - Math.min(half, 0.42), 0.5 + Math.min(half, 0.42)];
  // the lines between the blocks lie on the floor of the drawing, behind them
  if (s.connectors !== false) {
    const links = svgEl('g', { 'data-part': 'connectors' }, g);
    const back = cam.facing([0, -1, 0]) ? y1 : y0;
    steps.slice(0, -1).forEach((x, i) =>
      svgEl(
        'path',
        {
          d: line([cam.at(i + 0.5 + half, back, z(x.to)), cam.at(i + 1.5 - half, back, z(x.to))]),
          fill: 'none',
          stroke: c.theme.muted,
          'stroke-dasharray': '3 3',
        },
        links,
      ),
    );
  }
  const later: [number, () => void][] = [];
  steps
    .map((x, i) => ({ ...x, i, deep: cam.depth(i + 0.5, 0.5, 0) }))
    .sort((a, b) => a.deep - b.deep)
    .forEach(({ d, from, to, i }) => {
      const color = d.color ?? (d.total ? total : d.value >= 0 ? up : down);
      const [lo, hi] = [Math.min(z(from), z(to)), Math.max(z(from), z(to))];
      const one = svgEl('g', { 'data-series': d.name }, g);
      paint(cam, prism(rect(i + 0.5 - half, y0, i + 0.5 + half, y1), lo, Math.max(hi, lo + 1e-3)), color, one);
      const [tx, ty] = cam.at(i + 0.5, 0.5, hi);
      const rows = d.total
        ? [{ color, name: 'Total', value: c.fmt(to) }]
        : [
            {
              color,
              name: d.value >= 0 ? 'Increase' : 'Decrease',
              value: `${d.value > 0 ? '+' : ''}${c.fmt(d.value)}`,
            },
            { name: 'Running total', value: c.fmt(to) },
          ];
      later.push([
        i,
        () => {
          mark(c, one, { label: d.name, value: d.value, index: i, color, item: d, title: d.name, rows, x: tx, y: ty });
        },
      ]);
      const [bx, by] = cam.at(i + 0.5, 0.5, d.value >= 0 || d.total ? lo : hi);
      grow(c, one, bx, by, 'Y', i * 90, 500);
    });
  later.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f());
}

export const waterfall3d: ChartDefinition<Waterfall3DSpec> = {
  draw: (c, s) => {
    draw(c, s);
    turnable(c, s, viewOf(c, s, 24, 18, 5, 80), 5, 80);
  },
  describe: (s) => `3D waterfall, ${(s.data ?? []).length} steps`,
  table: (s) => [['', 'Value', 'Total'], ...(s.data ?? []).map((d) => [d.name, d.value, d.total ? 'yes' : ''])],
};
