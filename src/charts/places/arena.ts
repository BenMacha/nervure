import { clickable, inkOn, legend, text, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { ArenaSection, ArenaSpec } from '../../specs/places.ts';
import { scaled } from '../diagram/scaled.ts';
import { appear, series, tips } from '../shared.ts';
import { FILL_COLORS, FILL_NAMES, fillColor, num, pct, share } from './kit.ts';

const tierOf = (x: ArenaSection) => Math.max(0, Math.min(2, Math.round(num(x.tier))));
const seats = (s: ArenaSpec) =>
  (s.sections ?? []).map((x) => ({ ...x, capacity: Math.max(0, num(x.capacity)), sold: Math.max(0, num(x.sold)) }));

function draw(c0: Ctx, s: ArenaSpec): void {
  const list = seats(s);
  if (!list.length) return;
  const c = scaled(c0, 340, 260);
  const bottom = legend(
    c,
    FILL_NAMES.map((name, i) => ({ name, color: FILL_COLORS[i] })),
  );
  const cx = c.w / 2;
  const H = Math.max(20, c.h - bottom - 6);
  const cy = H / 2 + 3;
  const rx = Math.max(10, Math.min(c.w / 2 - 6, (H / 2 - 4) * 1.5));
  const ry = Math.max(8, Math.min(H / 2 - 4, rx / 1.5));
  const at = (k: number, a: number) => [cx + rx * k * Math.sin(a), cy - ry * k * Math.cos(a)];
  const tiers = Math.max(...list.map(tierOf)) + 1;
  const inner = 0.46;
  const band = (1 - inner) / tiers;
  const g = series(c);
  // The field in the middle.
  const fw = rx * inner * 0.78;
  const fh = ry * inner * 0.62;
  const field = s.field ?? 'pitch';
  const ground = field === 'pitch' ? '#3f8f4f' : field === 'court' ? '#c98a4b' : c.theme.muted;
  svgEl('rect', { x: cx - fw, y: cy - fh, width: fw * 2, height: fh * 2, rx: 3, fill: ground }, g);
  const line = { fill: 'none', stroke: '#ffffff', 'stroke-opacity': 0.7, 'stroke-width': 1 };
  if (field !== 'stage') {
    svgEl(
      'rect',
      { x: cx - fw + 3, y: cy - fh + 3, width: Math.max(0, fw * 2 - 6), height: Math.max(0, fh * 2 - 6), ...line },
      g,
    );
    svgEl('path', { d: `M${cx} ${cy - fh + 3}V${cy + fh - 3}`, ...line }, g);
    svgEl('circle', { cx, cy, r: Math.max(1, fh * 0.3), ...line }, g);
  }
  const all = list.reduce((t, x) => t + x.capacity, 0);
  const sold = list.reduce((t, x) => t + Math.min(x.sold, x.capacity), 0);
  if (fh > 16) {
    const t = text(c, cx, cy + 5, pct(share(sold, all)), g, {
      anchor: 'middle',
      size: Math.min(16, fh * 0.5),
      weight: 700,
      fill: '#ffffff',
    });
    t.setAttribute('pointer-events', 'none');
  }
  let n = 0;
  for (let t = 0; t < tiers; t++) {
    const ring = list.filter((x) => tierOf(x) === t);
    const total = ring.reduce((a, x) => a + Math.max(x.capacity, 1), 0);
    const k0 = inner + t * band + 0.02;
    const k1 = inner + (t + 1) * band - 0.01;
    const gap = Math.min(0.03, (Math.PI * 2) / Math.max(1, ring.length) / 6);
    let a = 0;
    ring.forEach((x) => {
      const span = (Math.max(x.capacity, 1) / total) * Math.PI * 2;
      const a0 = a + gap / 2;
      const a1 = a + span - gap / 2;
      a += span;
      const steps = Math.max(2, Math.ceil((a1 - a0) / 0.08));
      const pts: number[][] = [];
      for (let i = 0; i <= steps; i++) pts.push(at(k1, a0 + ((a1 - a0) * i) / steps));
      for (let i = steps; i >= 0; i--) pts.push(at(k0, a0 + ((a1 - a0) * i) / steps));
      const f = share(x.sold, x.capacity);
      const color = fillColor(x.capacity > 0 ? x.sold / x.capacity : 0);
      const e = svgEl('g', { 'data-series': x.name }, g);
      svgEl(
        'path',
        {
          d: `M${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L')}Z`,
          fill: color,
          stroke: c.theme.surface,
          'stroke-width': 1,
        },
        e,
      );
      const [mx, my] = at((k0 + k1) / 2, (a0 + a1) / 2);
      const wide = Math.hypot(...[0, 1].map((j) => at(k1, a0)[j] - at(k1, a1)[j]));
      const thick = (k1 - k0) * ry;
      if (wide > 20 && thick > 11)
        text(c, mx, my + 4, x.name, e, {
          anchor: 'middle',
          size: Math.min(10, thick * 0.6),
          fill: inkOn(color),
        }).setAttribute('pointer-events', 'none');
      appear(c, e, Math.min(900, n++ * 30), 350);
      tips(c, e, `Section ${x.name}`, [
        { color, name: `${c.fmt(x.sold)} of ${c.fmt(x.capacity)}`, value: pct(f) },
        ...(x.price !== undefined ? [{ name: 'Price', value: c.fmt(x.price) }] : []),
      ]);
      if (s.onItemClick) clickable(e, x.name, () => s.onItemClick?.(x.name));
    });
  }
}

export const arena: ChartDefinition<ArenaSpec> = {
  draw,
  describe: (s) => {
    const l = seats(s);
    const all = l.reduce((t, x) => t + x.capacity, 0);
    const sold = l.reduce((t, x) => t + Math.min(x.sold, x.capacity), 0);
    return `${l.length} sections, ${sold} of ${all} seats sold (${pct(share(sold, all))}), ${l.filter((x) => x.capacity > 0 && x.sold >= x.capacity).length} sold out`;
  },
  table: (s) => [
    ['Section', 'Tier', 'Capacity', 'Sold', 'Share', 'Price'],
    ...seats(s).map((x): Cell[] => [
      x.name,
      tierOf(x) + 1,
      x.capacity,
      x.sold,
      Math.round(share(x.sold, x.capacity) * 1000) / 10,
      x.price ?? null,
    ]),
  ],
};
