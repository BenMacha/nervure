import { text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { SwimRaceSpec } from '../../specs/sport.ts';
import { series, tips } from '../shared.ts';
import { clock, MEDAL } from './kit.ts';

type Swimmer = SwimRaceSpec['swimmers'][number];
const finalOf = (d: Swimmer) => {
  const t = d.splits?.at(-1);
  return t !== undefined && Number.isFinite(t) && t > 0 ? t : Infinity;
};
/** Places from the final times; a swimmer without a time comes last. */
export const placesOf = (list: Swimmer[]): number[] => {
  const order = list.map((d, i) => [finalOf(d), i] as const).sort((a, b) => a[0] - b[0]);
  const place = new Array<number>(list.length);
  order.forEach(([, i], k) => (place[i] = k + 1));
  return place;
};
const time = (t: number) => (Number.isFinite(t) ? clock(t, 2) : 'DNF');

function draw(c: Ctx, s: SwimRaceSpec): void {
  const list = [...s.swimmers].sort((a, b) => (a.lane ?? 0) - (b.lane ?? 0));
  const n = list.length;
  if (!n) return;
  const F = c.theme.font;
  const place = placesOf(list);
  const best = Math.min(...list.map(finalOf));
  const lengths = Math.max(1, ...list.map((d) => d.splits?.length ?? 0));
  const pool = s.pool ?? 50;
  const head = c.h > 100 ? 18 : 2;
  const step = (c.h - head) / n;
  const size = Math.max(8, Math.min(12, step * 0.4));
  const labelW = Math.min(c.w * 0.28, 130);
  const rightW = c.w > 380 ? 132 : 76;
  const L = labelW;
  const R = Math.max(L + 10, c.w - rightW);
  const back = svgEl('g', { 'data-part': 'ground' }, c.svg);
  svgEl('rect', { x: L, y: head, width: R - L, height: step * n, fill: '#2d8bba' }, back);
  svgEl('rect', { x: L, y: head, width: R - L, height: step * n, fill: '#6cc3e6', 'fill-opacity': 0.35 }, back);
  for (let k = 0; k <= lengths; k++) {
    const x = L + ((R - L) * k) / lengths;
    svgEl(
      'line',
      {
        x1: x,
        x2: x,
        y1: head,
        y2: head + step * n,
        stroke: '#ffffff',
        'stroke-opacity': k % lengths ? 0.35 : 0.9,
        'stroke-width': k % lengths ? 1 : 3,
      },
      back,
    );
    if (head > 10 && k && ((R - L) / lengths > 34 || k === lengths))
      text(c, x, 12, `${k * pool} m`, back, { anchor: 'middle', size: 10, fill: c.theme.muted });
  }
  for (let i = 1; i < n; i++)
    svgEl(
      'line',
      {
        x1: L,
        x2: R,
        y1: head + i * step,
        y2: head + i * step,
        stroke: '#ffffff',
        'stroke-width': Math.max(1.5, step * 0.08),
        'stroke-dasharray': '5 3',
        'stroke-opacity': 0.9,
      },
      back,
    );
  const g = series(c);
  list.forEach((d, i) => {
    const y = head + (i + 0.5) * step;
    const color = c.color(d.name, d.color, i);
    const e = svgEl('g', { 'data-series': d.name }, g);
    const t = finalOf(d);
    const p = place[i];
    if (labelW > 40) {
      text(c, 4, y + size * 0.36, String(d.lane ?? i + 1), e, { size, weight: 700, fill: c.theme.muted });
      text(c, 4 + size * 1.4, y + size * 0.36, fit(d.name, labelW - size * 1.4 - 8, size, F), e, {
        size,
        weight: 600,
        fill: c.theme.strong,
      });
    }
    const splits = d.splits ?? [];
    const lap = (k: number) => splits[k] - (splits[k - 1] ?? 0);
    if (step > 22 && (R - L) / lengths > 40)
      splits.forEach((_, k) => {
        if (k === lengths - 1 || !Number.isFinite(lap(k))) return;
        const x = L + ((R - L) * (k + 1)) / lengths;
        text(c, x - 4, y - step * 0.18, clock(lap(k), 2), e, { anchor: 'end', size: 9, fill: '#ffffff' });
      });
    const r = Math.max(3, Math.min(9, step * 0.3));
    const swimmer = svgEl('g', {}, e);
    const end = Number.isFinite(t) ? R - r - 3 : L + ((R - L) * splits.length) / lengths - r - 3;
    svgEl(
      'path',
      {
        d: `M${L} ${y}H${end}`,
        stroke: '#ffffff',
        'stroke-opacity': 0.5,
        'stroke-width': Math.max(1, r * 0.4),
        'stroke-dasharray': '1 4',
        'stroke-linecap': 'round',
      },
      swimmer,
    );
    svgEl('circle', { cx: end, cy: y, r, fill: color, stroke: '#ffffff', 'stroke-width': 1.5 }, swimmer);
    if (c.anim && splits.length) {
      const total = Number.isFinite(t) ? t : splits.at(-1)!;
      c.animate(
        swimmer,
        [
          { transform: `translateX(${L - end}px)`, offset: 0 },
          ...splits.map((v, k) => ({
            transform: `translateX(${L + ((R - L) * (k + 1)) / lengths - r - 3 - end}px)`,
            offset: Math.min(1, Math.max(0, v / total)),
          })),
        ],
        Math.min(6000, 2600 * (total / (Number.isFinite(best) ? best : total))),
        0,
        'linear',
      );
    }
    const rx = R + 8;
    if (p <= 3 && Number.isFinite(t)) {
      svgEl('circle', { cx: rx + size * 0.6, cy: y, r: size * 0.7, fill: MEDAL[p - 1] }, e);
      text(c, rx + size * 0.6, y + size * 0.36, String(p), e, {
        anchor: 'middle',
        size: size * 0.85,
        weight: 700,
        fill: '#ffffff',
      });
    } else text(c, rx + size * 0.6, y + size * 0.36, String(p), e, { anchor: 'middle', size, fill: c.theme.muted });
    text(c, rx + size * 1.7, y + size * 0.36, time(t), e, { size, weight: 700, fill: c.theme.strong });
    if (rightW > 80 && p > 1 && Number.isFinite(t))
      text(c, c.w - 4, y + size * 0.36, `+${(t - best).toFixed(2)}`, e, {
        anchor: 'end',
        size: size - 1,
        fill: c.theme.muted,
      });
    tips(c, e, d.name, [
      { color, name: `place ${p}`, value: time(t) },
      ...splits.map((_, k) => ({ name: `${(k + 1) * pool} m`, value: clock(splits[k], 2) })),
    ]);
  });
}

export const swimrace: ChartDefinition<SwimRaceSpec> = {
  draw,
  describe: (s) => {
    const place = placesOf(s.swimmers);
    return s.swimmers
      .map((d, i) => [place[i], d] as const)
      .sort((a, b) => a[0] - b[0])
      .map(([p, d]) => `${p} ${d.name} ${time(finalOf(d))}`)
      .join(', ');
  },
  table: (s) => {
    const n = Math.max(0, ...s.swimmers.map((d) => d.splits?.length ?? 0));
    const place = placesOf(s.swimmers);
    return [
      ['Place', 'Lane', 'Swimmer', ...Array.from({ length: n }, (_, k) => `${(k + 1) * (s.pool ?? 50)} m`)],
      ...s.swimmers.map((d, i): Cell[] => [
        place[i],
        d.lane ?? null,
        d.name,
        ...Array.from({ length: n }, (_, k) => d.splits?.[k] ?? null),
      ]),
    ];
  },
};
