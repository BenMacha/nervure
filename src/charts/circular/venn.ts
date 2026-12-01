import { text, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { VennSpec } from '../../specs/circular.ts';
import { series, grow, tips, row, centred } from '../shared.ts';

/** Distance between two circles whose shared area is `area`. */
export function circleDistance(a: number, b: number, area: number): number {
  const shared = (d: number): number => {
    if (d >= a + b) return 0;
    if (d <= Math.abs(a - b)) return Math.PI * Math.min(a, b) ** 2;
    const x = (d * d + a * a - b * b) / (2 * d * a);
    const y = (d * d + b * b - a * a) / (2 * d * b);
    return (
      a * a * Math.acos(x) +
      b * b * Math.acos(y) -
      0.5 * Math.sqrt(Math.max(0, (-d + a + b) * (d + a - b) * (d - a + b) * (d + a + b)))
    );
  };
  let lo = Math.abs(a - b);
  let hi = a + b;
  for (let i = 0; i < 50; i++) {
    const m = (lo + hi) / 2;
    if (shared(m) > area) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
}

function draw(c: Ctx, s: VennSpec): void {
  const sets = s.sets.slice(0, 3).filter((x) => x.value > 0);
  if (!sets.length) return;
  const r = sets.map((x) => Math.sqrt(x.value / Math.PI));
  const over = (i: number, j: number) =>
    s.overlaps?.find((o) => o.of.length === 2 && o.of.includes(i) && o.of.includes(j))?.value ?? 0;
  const d = (i: number, j: number) => circleDistance(r[i], r[j], Math.min(over(i, j), sets[i].value, sets[j].value));
  const at: [number, number][] = [[0, 0]];
  if (sets.length > 1) at.push([d(0, 1), 0]);
  if (sets.length > 2) {
    const [p, q, w] = [d(0, 2), d(1, 2), at[1][0] || 1];
    const x = (p * p - q * q + w * w) / (2 * w);
    at.push([x, Math.sqrt(Math.max(0, p * p - x * x))]);
  }
  const x0 = Math.min(...at.map((p, i) => p[0] - r[i]));
  const x1 = Math.max(...at.map((p, i) => p[0] + r[i]));
  const y0 = Math.min(...at.map((p, i) => p[1] - r[i]));
  const y1 = Math.max(...at.map((p, i) => p[1] + r[i]));
  const k = Math.min((c.w - 12) / (x1 - x0), (c.h - 12) / (y1 - y0));
  const place = (p: [number, number]): [number, number] => [
    c.w / 2 + (p[0] - (x0 + x1) / 2) * k,
    c.h / 2 + (p[1] - (y0 + y1) / 2) * k,
  ];
  const g = series(c);
  const middle = place([at.reduce((t, p) => t + p[0], 0) / at.length, at.reduce((t, p) => t + p[1], 0) / at.length]);
  sets.forEach((x, i) => {
    const color = c.color(x.name, x.color, i);
    const [cx, cy] = place(at[i]);
    const radius = r[i] * k;
    const e = svgEl(
      'circle',
      {
        cx,
        cy,
        r: radius,
        fill: color,
        'fill-opacity': 0.4,
        stroke: color,
        'stroke-width': 1.5,
        'data-series': x.name,
      },
      g,
    );
    grow(c, e, cx, cy, '', i * 150, 600);
    tips(c, e, x.name, [row(c, color, '', x.value)]);
    const away = Math.hypot(cx - middle[0], cy - middle[1]) || 1;
    const push = sets.length > 1 ? radius * 0.45 : 0;
    centred(
      c,
      g,
      `${x.name} ${c.fmt(x.value)}`,
      cx + ((cx - middle[0]) / away) * push,
      cy + ((cy - middle[1]) / away) * push,
      radius,
      { weight: 600, fill: c.theme.strong },
    );
  });
  (s.overlaps ?? []).forEach((o) => {
    const p = o.of.filter((i) => i < at.length).map((i) => place(at[i]));
    if (p.length < 2) return;
    text(
      c,
      p.reduce((t, q) => t + q[0], 0) / p.length,
      p.reduce((t, q) => t + q[1], 0) / p.length + 4,
      c.fmt(o.value),
      g,
      { anchor: 'middle', size: 11, fill: c.theme.strong },
    ).setAttribute('pointer-events', 'none');
  });
}

export const venn: ChartDefinition<VennSpec> = {
  draw,
  describe: (s) => s.sets.map((x) => `${x.name} ${x.value}`).join(', '),
  table: (s) => [
    ['Sets', 'Value'],
    ...s.sets.map((x) => [x.name, x.value]),
    ...(s.overlaps ?? []).map((o) => [o.of.map((i) => s.sets[i]?.name ?? '').join(' + '), o.value]),
  ],
};
