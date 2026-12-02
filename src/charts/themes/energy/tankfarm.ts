import { clickable, isNum, type Ctx } from '../../../core/context.ts';
import { fit, svgEl } from '../../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../../core/registry.ts';
import type { TankFarmSpec } from '../../../specs/themes-energy.ts';
import { camera, circle, outline, paint, prism, viewOf, type Box } from '../../3d/space.ts';
import { appear, percent, series, tips } from '../../shared.ts';
import { ALERT, halo, WATCH } from './kit.ts';

const SHELL = '#b8c2c8';
const PRODUCT = ['#5a3b2a', '#d1785b', '#e9b44c', '#4f8fd8', '#6fae4f', '#9b7fcf'];

function draw(c: Ctx, s: TankFarmSpec): void {
  const data = (s.data ?? []).filter((d) => isNum(d.capacity) && d.capacity > 0);
  if (!data.length) return;
  const unit = s.unit ?? 'm³';
  const products = [...new Set(data.map((d) => d.product ?? ''))];
  const colorOf = (d: (typeof data)[number]) =>
    c.color(
      d.product ?? d.name,
      d.color ?? PRODUCT[products.indexOf(d.product ?? '') % PRODUCT.length],
      products.indexOf(d.product ?? ''),
    );
  const n = data.length;
  const cols = Math.max(1, Math.min(n, Math.ceil(Math.sqrt(n * 1.8))));
  const rows = Math.ceil(n / cols);
  const maxCap = Math.max(...data.map((d) => d.capacity));
  const pitch = 3;
  const H = 1.6;
  const tanks = data.map((d, i) => ({
    d,
    x: (i % cols) * pitch,
    y: (rows - 1 - Math.floor(i / cols)) * pitch,
    r: Math.max(0.35, Math.sqrt(d.capacity / maxCap)),
    fill: Math.max(0, Math.min(1, d.volume / d.capacity)),
  }));
  const box: Box = [-1.1, (cols - 1) * pitch + 1.1, -1.1, (rows - 1) * pitch + 1.1, 0, H];
  const label = c.h >= 150 && c.w >= 200 ? 30 : 0;
  const cam = camera(viewOf(c, s, 28, 30), box, {
    x: 6,
    y: 6,
    w: Math.max(1, c.w - 12),
    h: Math.max(1, c.h - 12 - label),
  });
  const g = series(c);
  // The ground.
  const floor = [
    [box[0], box[2]],
    [box[1], box[2]],
    [box[1], box[3]],
    [box[0], box[3]],
  ].map(([x, y]) => cam.at(x, y, 0));
  svgEl('path', { d: outline(floor), fill: c.theme.grid, 'fill-opacity': 0.35 }, g);
  const labels = svgEl('g', { 'data-part': 'labels' }, c.svg);
  labels.setAttribute('pointer-events', 'none');
  const order = [...tanks].sort((a, b) => cam.depth(a.x, a.y, 0) - cam.depth(b.x, b.y, 0));
  order.forEach((t, k) => {
    const color = colorOf(t.d);
    const tg = svgEl('g', { 'data-series': t.d.name }, g);
    const base = circle(t.x, t.y, t.r, 32);
    // The product inside, then the shell over it, half seen through.
    if (t.fill > 0) paint(cam, prism(circle(t.x, t.y, t.r * 0.97, 32), 0.02, Math.max(0.03, H * t.fill)), color, tg);
    paint(
      cam,
      prism(base, 0, H).filter((f) => Math.abs(f.n[2]) < 0.5),
      SHELL,
      tg,
      { 'fill-opacity': 0.3, stroke: 'none' },
    );
    svgEl(
      'path',
      {
        d: outline(base.map(([x, y]) => cam.at(x, y, H))),
        fill: 'none',
        stroke: c.theme.strong,
        'stroke-opacity': 0.6,
        'stroke-width': 1,
      },
      tg,
    );
    // The level, on a ring.
    svgEl(
      'path',
      {
        d: outline(base.map(([x, y]) => cam.at(x, y, Math.max(0.02, H * t.fill)))),
        fill: 'none',
        stroke: t.fill > 0.95 ? ALERT : t.fill < 0.1 ? WATCH : color,
        'stroke-width': 1.2,
      },
      tg,
    );
    appear(c, tg, k * 80, 400);
    const low = base.map(([x, y]) => cam.at(x, y, 0)).reduce((a, b) => (b[1] > a[1] ? b : a));
    const [cx] = cam.at(t.x, t.y, 0);
    if (label) {
      const w = cam.k * t.r * 2.4;
      halo(c, cx, low[1] + 13, fit(t.d.name, Math.max(30, w), 11, c.theme.font), labels, {
        anchor: 'middle',
        size: 11,
        weight: 700,
        fill: c.theme.strong,
      });
      halo(c, cx, low[1] + 26, percent(c, t.d.volume, t.d.capacity), labels, {
        anchor: 'middle',
        size: 10,
        fill: c.theme.muted,
      });
    }
    tips(c, tg, t.d.name, [
      ...(t.d.product ? [{ color, name: 'Product', value: t.d.product }] : []),
      { color, name: 'Volume', value: `${c.fmt(t.d.volume)} ${unit}` },
      { name: 'Capacity', value: `${c.fmt(t.d.capacity)} ${unit}` },
      { name: 'Full', value: percent(c, t.d.volume, t.d.capacity) },
    ]);
    if (s.onItemClick) clickable(tg, t.d.name, () => s.onItemClick!(t.d.name));
  });
}

export const tankfarm: ChartDefinition<TankFarmSpec> = {
  draw,
  describe: (s) => {
    const d = s.data ?? [];
    const v = d.reduce((a, x) => a + (x.volume || 0), 0);
    const cap = d.reduce((a, x) => a + (x.capacity || 0), 0);
    return `Tank farm, ${d.length} tanks, ${cap ? Math.round((v / cap) * 100) : 0} % full`;
  },
  table: (s) => [
    ['Tank', 'Product', `Volume (${s.unit ?? 'm³'})`, `Capacity (${s.unit ?? 'm³'})`],
    ...(s.data ?? []).map((d): Cell[] => [d.name, d.product ?? null, d.volume, d.capacity]),
  ],
};
