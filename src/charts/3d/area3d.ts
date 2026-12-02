import { isNum, type Ctx, type Row } from '../../core/context.ts';
import { svgEl, textWidth } from '../../core/dom.ts';
import { linear, niceDomain } from '../../core/scale.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { Area3DSpec } from '../../specs/3d.ts';
import { appear, percent } from '../shared.ts';
import { nearest, seriesLegend, solids, type Spot } from './kit.ts';
import { camera, clamp, normalOf, turnable, viewOf, walls, type Box, type Face, type Vec } from './space.ts';

/** A piece of a layer between two categories: a solid with a flat top, bottom and sides. */
function piece(x0: number, x1: number, ya: number, yb: number, lo: [number, number], hi: [number, number]): Face[] {
  const q = (pts: Vec[]): Face => ({ pts, n: normalOf(pts) });
  return [
    q([
      [x0, ya, lo[0]],
      [x1, ya, lo[1]],
      [x1, ya, hi[1]],
      [x0, ya, hi[0]],
    ]),
    q([
      [x1, yb, lo[1]],
      [x0, yb, lo[0]],
      [x0, yb, hi[0]],
      [x1, yb, hi[1]],
    ]),
    q([
      [x0, ya, hi[0]],
      [x1, ya, hi[1]],
      [x1, yb, hi[1]],
      [x0, yb, hi[0]],
    ]),
    q([
      [x0, yb, lo[0]],
      [x1, yb, lo[1]],
      [x1, ya, lo[1]],
      [x0, ya, lo[0]],
    ]),
    q([
      [x0, yb, lo[0]],
      [x0, ya, lo[0]],
      [x0, ya, hi[0]],
      [x0, yb, hi[0]],
    ]),
    q([
      [x1, ya, lo[1]],
      [x1, yb, lo[1]],
      [x1, yb, hi[1]],
      [x1, ya, hi[1]],
    ]),
  ].filter((f) => Math.hypot(...f.n) > 0.5);
}

function draw(c: Ctx, s: Area3DSpec): void {
  const cats = s.categories ?? [];
  const n = cats.length;
  const stacked = !!s.stacked;
  const pct = stacked && !!s.percent;
  const all = (s.series ?? []).map((x, i) => ({ ...x, color: c.color(x.name, x.color, i), at: i }));
  const shown = all.filter((x) => !c.hidden.has(x.name));
  const bottom = seriesLegend(c, s, all);
  if (!n) return;
  const val = (k: number, i: number): number | null => {
    const v = shown[k]?.data?.[i];
    return isNum(v) ? v : null;
  };
  const totals = cats.map((_, i) => shown.reduce((t, _x, k) => t + Math.max(0, val(k, i) ?? 0), 0));
  const tops = pct ? [0, 100] : stacked ? totals : shown.flatMap((_, k) => cats.map((_c, i) => val(k, i) ?? 0));
  const domain = niceDomain(tops, {
    zero: true,
    count: Math.max(2, Math.min(6, Math.floor(c.h / 50))),
    min: stacked ? 0 : s.min,
    max: pct ? 100 : s.max,
  });
  const H = clamp(n * 0.22, 1.2, 3);
  const z = linear(domain, 0, H);
  const base = clamp(z(0), 0, H);
  const m = stacked ? 1 : Math.max(1, shown.length);
  const span = Math.max(1, n - 1);
  // room between two layers: a long series keeps some depth
  const pitch = clamp(span * (stacked ? 0.12 : 0.2), 1, stacked ? 2 : 3);
  const box: Box = [-0.3, span + 0.3, 0, m * pitch, 0, H];
  const unit = (v: number) => (pct ? `${c.fmt(v)} %` : c.fmt(v));
  const small = c.w < 150 || c.h < 90;
  const left = small ? 4 : 10 + Math.max(0, ...domain.ticks.map((t) => textWidth(unit(t), 11, c.theme.font)));
  const v = viewOf(c, s, 32, 28, 5, 80);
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
    columns: cats.map((label, i) => ({ at: n > 1 ? i : span / 2, label })),
  });
  const g = svgEl('g', { 'data-part': 'series' }, c.svg);
  const thick = clamp(s.thickness ?? 0.55, 0.1, 1);
  // where each series starts and ends in each category
  const under = cats.map(() => 0);
  const layers = shown.map((x, k) => {
    const from: number[] = [];
    const to: number[] = [];
    cats.forEach((_, i) => {
      const raw = val(k, i);
      if (!stacked) {
        from.push(base);
        to.push(raw === null ? base : z(raw));
        return;
      }
      const share = Math.max(0, raw ?? 0) * (pct ? 100 / (totals[i] || 1) : 1);
      from.push(z(under[i]));
      under[i] += share;
      to.push(z(under[i]));
    });
    const y = (stacked ? 0.5 : m - 1 - k + 0.5) * pitch;
    return {
      x,
      k,
      from,
      to,
      ya: y - (thick * pitch) / 2,
      yb: y + (thick * pitch) / 2,
      one: svgEl('g', { 'data-series': x.name }, g),
    };
  });
  // one solid for each layer and each stretch between two categories; a single category makes one block
  const list: Parameters<typeof solids>[1] = [];
  for (const L of layers)
    for (let i = 0; i < Math.max(1, n - 1); i++) {
      const j = n > 1 ? i + 1 : 0;
      if (val(L.k, i) === null || val(L.k, j) === null) continue;
      const [x0, x1] = n > 1 ? [i, j] : [span / 2 - 0.3, span / 2 + 0.3];
      // a separating line between the stretches: far ones first, then the layers from the bottom up
      const key = cam.depth((x0 + x1) / 2, (L.ya + L.yb) / 2, 0) * 1e3 + L.k;
      list.push({
        faces: piece(x0, x1, L.ya, L.yb, [L.from[i], L.from[j]], [L.to[i], L.to[j]]),
        color: L.x.color,
        key,
        parent: L.one,
      });
    }
  solids(cam, list);
  for (const L of layers) {
    const near = cam.facing([0, -1, 0]) ? L.ya : L.yb;
    const spots: Spot[] = cats.flatMap((cat, i) => {
      const raw = val(L.k, i);
      if (raw === null) return [];
      const [px, py] = cam.at(n > 1 ? i : span / 2, near, L.to[i]);
      const rows: Row[] = [{ color: L.x.color, name: L.x.name, value: c.fmt(raw) }];
      if (stacked) rows.push({ name: '', value: percent(c, Math.max(0, raw), totals[i]) });
      return [
        { px, py, title: cat, rows, point: { series: L.x.name, label: cat, value: raw, index: i, color: L.x.color } },
      ];
    });
    nearest(c, L.one, spots, L.k);
    c.bind(L.one, { series: L.x.name, label: L.x.name, index: -1, color: L.x.color });
    appear(c, L.one, L.k * 120, 500);
  }
}

export const area3d: ChartDefinition<Area3DSpec> = {
  draw: (c, s) => {
    draw(c, s);
    turnable(c, s, viewOf(c, s, 32, 28, 5, 80), 5, 80);
  },
  describe: (s) =>
    `3D ${s.stacked ? 'stacked ' : ''}area chart, ${(s.series ?? []).length} series over ${(s.categories ?? []).length} categories`,
  table: (s) => [
    ['', ...(s.series ?? []).map((x) => x.name)],
    ...(s.categories ?? []).map((cat, i) => [cat, ...(s.series ?? []).map((x) => x.data?.[i] ?? null)]),
  ],
};
