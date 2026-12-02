import { isNum, legend, type Ctx, type Row } from '../../core/context.ts';
import { svgEl, textWidth } from '../../core/dom.ts';
import { linear, niceDomain } from '../../core/scale.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { Columns3DSpec, Stacked3DSpec } from '../../specs/3d.ts';
import { grow, percent } from '../shared.ts';
import {
  camera,
  circle,
  clamp,
  mark,
  paint,
  prism,
  rect,
  turnable,
  viewOf,
  walls,
  type Box,
  type Face,
  roomy,
} from './space.ts';

type Spec = Columns3DSpec | Stacked3DSpec;
const SIDES = 24;

/** A column of the floor between x0 and x1, y0 and y1, from z0 to z1. */
function solid(shape: string, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number): Face[] {
  const [mx, my] = [(x0 + x1) / 2, (y0 + y1) / 2];
  const r = Math.min(x1 - x0, y1 - y0) / 2;
  const up = z1 >= z0;
  const [lo, hi] = up ? [z0, z1] : [z1, z0];
  if (shape === 'cylinder') return prism(circle(mx, my, r, SIDES), lo, hi);
  // a cone or a pyramid below zero points down
  if (shape === 'cone')
    return up ? prism(circle(mx, my, r, SIDES), lo, hi, 0) : prism(circle(mx, my, r, SIDES), lo, hi, 1, 0);
  if (shape === 'pyramid')
    return up
      ? prism(rect(mx - r, my - r, mx + r, my + r), lo, hi, 0)
      : prism(rect(mx - r, my - r, mx + r, my + r), lo, hi, 1, 0);
  return prism(rect(x0, y0, x1, y1), lo, hi);
}

function draw(c: Ctx, s: Spec): void {
  const cats = s.categories ?? [];
  const n = cats.length;
  const stacked = s.type === 'stacked3d';
  const pct = stacked && !!s.percent;
  const all = (s.series ?? []).map((x, i) => ({ ...x, color: c.color(x.name, x.color, i), at: i }));
  const shown = all.filter((x) => !c.hidden.has(x.name));
  const bottom =
    s.legend !== false && roomy(c) && (s.legend || all.length > 1)
      ? legend(
          c,
          all.map((x) => ({ name: x.name, color: x.color })),
          true,
        )
      : 0;
  if (!n) return;
  const value = (k: number, i: number): number | null => {
    const v = shown[k]?.data?.[i];
    return isNum(v) ? v : null;
  };
  const totals = cats.map((_, i) => shown.reduce((t, _x, k) => t + Math.max(0, value(k, i) ?? 0), 0));
  const tops = stacked ? (pct ? [100] : totals) : shown.flatMap((_, k) => cats.map((_c, i) => value(k, i) ?? 0));
  const domain = pct
    ? niceDomain([0, 100], { min: 0, max: 100 })
    : niceDomain(tops, {
        zero: true,
        count: Math.max(2, Math.min(6, Math.floor(c.h / 50))),
        min: stacked ? 0 : s.min,
        max: s.max,
      });
  const H = clamp(n * 0.5, 1.4, 3.2);
  const z = linear(domain, 0, H);
  const zero = clamp(z(0), 0, H);
  const depth = 1;
  const box: Box = [0, n, 0, depth, 0, H];
  const F = c.theme.font;
  const unit = (v: number) => (pct ? `${c.fmt(v)} %` : c.fmt(v));
  const left = c.w >= 150 ? 10 + Math.max(0, ...domain.ticks.map((t) => textWidth(unit(t), 11, F))) : 4;
  const small = c.w < 150 || c.h < 90;
  const v = viewOf(c, s, 28, 20, 5, 80);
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
    ticks: domain.ticks.map((t) => ({ z: z(t), label: unit(t) })),
    columns: cats.map((label, i) => ({ at: i + 0.5, label })),
  });
  const g = svgEl('g', { 'data-part': 'series' }, c.svg);
  const width = clamp(s.width ?? 0.7, 0.2, 1);
  const shape = s.shape ?? 'box';
  const m = stacked ? 1 : Math.max(1, shown.length);
  const slot = width / m;
  interface Column {
    i: number;
    k: number;
    x0: number;
    x1: number;
    deep: number;
  }
  const columns: Column[] = [];
  cats.forEach((_, i) => {
    for (let k = 0; k < m; k++) {
      const x0 = i + (1 - width) / 2 + k * slot + slot * 0.06;
      const x1 = x0 + slot * 0.88;
      columns.push({ i, k, x0, x1, deep: cam.depth((x0 + x1) / 2, depth / 2, 0) });
    }
  });
  // round and pointed columns are as deep as they are wide
  const ys = (x0: number, x1: number): [number, number] => {
    const half = Math.min(0.42, (x1 - x0) / 2);
    return [depth / 2 - half, depth / 2 + half];
  };
  const parts = (col: Column) => {
    if (!stacked) {
      const val = value(col.k, col.i);
      return val === null ? [] : [{ k: col.k, from: zero, to: z(val), val }];
    }
    let at = 0;
    return shown.flatMap((_, k) => {
      const val = value(k, col.i);
      if (val === null || val <= 0) return [];
      const share = pct ? (val / (totals[col.i] || 1)) * 100 : val;
      const from = z(at);
      at += share;
      return [{ k, from, to: z(at), val }];
    });
  };
  const later: [number, () => void][] = [];
  columns
    .sort((a, b) => a.deep - b.deep)
    .forEach((col) => {
      const [y0, y1] = ys(col.x0, col.x1);
      parts(col).forEach((p, step) => {
        const x = shown[p.k];
        const one = svgEl('g', { 'data-series': x.name }, g);
        paint(cam, solid(shape, col.x0, col.x1, y0, y1, p.from, p.to), x.color, one);
        const [tx, ty] = cam.at((col.x0 + col.x1) / 2, depth / 2, Math.max(p.from, p.to));
        const rows: Row[] = [{ color: x.color, name: x.name, value: c.fmt(p.val) }];
        if (stacked) rows.push({ name: '', value: percent(c, p.val, totals[col.i]) });
        later.push([
          col.i * 1e3 + p.k,
          () => {
            mark(
              c,
              one,
              {
                series: x.name,
                label: cats[col.i],
                value: p.val,
                index: col.i,
                color: x.color,
                title: cats[col.i],
                rows,
                x: tx,
                y: ty,
              },
              p.k,
            );
          },
        ]);
        const [bx, by] = cam.at((col.x0 + col.x1) / 2, depth / 2, zero);
        if (!stacked || step === 0) grow(c, one, bx, by, 'Y', col.i * 50 + p.k * 30, 600);
        else if (c.anim) c.animate(one, [{ opacity: 0 }, { opacity: 1 }], 300, 400 + col.i * 50 + step * 80);
      });
    });
  // marks are read in the order of the categories, not in the order they are drawn
  later.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f());
}

const definition = (kind: string): ChartDefinition<Spec> => ({
  draw: (c, s) => {
    draw(c, s);
    turnable(c, s, viewOf(c, s, 28, 20, 5, 80), 5, 80);
  },
  describe: (s) => `${kind}, ${(s.categories ?? []).length} categories, ${(s.series ?? []).length} series`,
  table: (s) => [
    ['', ...(s.series ?? []).map((x) => x.name)],
    ...(s.categories ?? []).map((cat, i) => [cat, ...(s.series ?? []).map((x) => x.data?.[i] ?? null)]),
  ],
});
export const columns3d = definition('3D columns') as ChartDefinition<Columns3DSpec>;
export const stacked3d = definition('3D stacked columns') as ChartDefinition<Stacked3DSpec>;
