import { type Ctx, type Row } from '../../core/context.ts';
import { svgEl, textWidth } from '../../core/dom.ts';
import { linear, niceDomain } from '../../core/scale.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { Candles3DSpec } from '../../specs/3d.ts';
import { appear } from '../shared.ts';
import { camera, clamp, mark, nothing, paint, prism, rect, turnable, viewOf, walls, type Box } from './space.ts';

const UP = '#2a9d8f';
const DOWN = '#d1495b';
const view = (c: Ctx, s: Candles3DSpec) => viewOf(c, s, 20, 18, 5, 80);
const ok = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

function draw(c: Ctx, s: Candles3DSpec): void {
  const data = (s.data ?? [])
    .map((d, i) => ({ ...d, i }))
    .filter((d) => ok(d.open) && ok(d.close) && ok(d.high) && ok(d.low));
  const n = data.length;
  if (!n) {
    nothing(c);
    return;
  }
  const prices = data.flatMap((d) => [d.low, d.high, d.open, d.close]);
  const domain = niceDomain(prices, { count: Math.max(2, Math.min(6, Math.floor(c.h / 50))) });
  const H = clamp(n * 0.3, 2, 16);
  const z = linear(domain, 0, H);
  const Z = (v: number) => clamp(z(v), 0, H);
  const D = clamp(n * 0.12, 1.2, 4);
  const volumes = data.map((d) => (ok(d.volume) ? Math.max(0, d.volume) : 0));
  const loud = Math.max(0, ...volumes);
  // a candle is as deep as its volume, all of the same depth without volumes
  const deep = (i: number) => (loud > 0 ? D * (0.12 + 0.88 * (volumes[i] / loud)) : D * 0.5);
  const box: Box = [0, n, 0, D, 0, H];
  const F = c.theme.font;
  const left = c.w >= 150 ? 10 + Math.max(0, ...domain.ticks.map((t) => textWidth(c.fmt(t), 11, F))) : 4;
  const small = c.w < 150 || c.h < 90;
  const v = view(c, s);
  const cam = camera(
    v,
    box,
    {
      x: left,
      y: small ? 4 : s.rotate ? 30 : 10,
      w: Math.max(1, c.w - left - (small ? 4 : 16)),
      h: Math.max(1, c.h - (small ? 8 : s.rotate ? 58 : 38)),
    },
    !!s.rotate,
  );
  walls(c, cam, box, {
    ticks: domain.ticks.map((t) => ({ z: z(t), label: c.fmt(t) })),
    columns: data.map((d, k) => ({ at: k + 0.5, label: d.label })),
  });
  const g = svgEl('g', { 'data-part': 'series' }, c.svg);
  const up = s.up ?? UP;
  const down = s.down ?? DOWN;
  const w = 0.62;
  const shapes = new Map<number, SVGGElement>();
  const order = data
    .map((d, k) => ({ d, k }))
    .sort((p, q) => cam.depth(p.k + 0.5, D / 2, 0) - cam.depth(q.k + 0.5, D / 2, 0));
  for (const { d, k } of order) {
    const color = d.close >= d.open ? up : down;
    const one = svgEl('g', { 'data-series': d.label }, g);
    const [x0, x1] = [k + 0.5 - w / 2, k + 0.5 + w / 2];
    const half = deep(d.i) / 2;
    const [y0, y1] = [D / 2 - half, D / 2 + half];
    const wick = rect(k + 0.45, D / 2 - 0.05, k + 0.55, D / 2 + 0.05);
    const [lo, hi] = [Math.min(d.open, d.close), Math.max(d.open, d.close)];
    const zl = Z(lo);
    // at least a sliver, when it opens and closes at the same price
    const zh = Math.max(Z(hi), zl + 0.015);
    // the wick under the body, the body, the wick above it: the eye is above
    if (Z(d.low) < zl) paint(cam, prism(wick, Z(d.low), zl), color, one);
    paint(cam, prism(rect(x0, y0, x1, y1), zl, zh), color, one);
    if (Z(d.high) > zh) paint(cam, prism(wick, zh, Z(d.high)), color, one);
    shapes.set(k, one);
    appear(c, one, k * 25, 300);
  }
  data.forEach((d, k) => {
    const color = d.close >= d.open ? up : down;
    const [tx, ty] = cam.at(k + 0.5, D / 2, Z(Math.max(d.open, d.close)));
    const rows: Row[] = [
      { color, name: 'Open', value: c.fmt(d.open) },
      { name: 'High', value: c.fmt(d.high) },
      { name: 'Low', value: c.fmt(d.low) },
      { name: 'Close', value: c.fmt(d.close) },
    ];
    if (ok(d.volume)) rows.push({ name: 'Volume', value: c.fmt(d.volume) });
    mark(c, shapes.get(k)!, {
      label: d.label,
      value: d.close,
      index: k,
      color,
      item: d,
      title: d.label,
      rows,
      x: tx,
      y: ty,
    });
  });
}

export const candles3d: ChartDefinition<Candles3DSpec> = {
  draw: (c, s) => {
    draw(c, s);
    turnable(c, s, view(c, s), 5, 80);
  },
  describe: (s) => `3D candlesticks, ${(s.data ?? []).length} candles`,
  table: (s) => [
    ['', 'Open', 'High', 'Low', 'Close', 'Volume'],
    ...(s.data ?? []).map((d) => [d.label, d.open, d.high, d.low, d.close, d.volume ?? null]),
  ],
};
