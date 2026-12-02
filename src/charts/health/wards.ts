import { isNum, legend, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { WardsSpec } from '../../specs/health.ts';
import { appear, percent, series, tips } from '../shared.ts';
import { ALERT, clamp, OK, WATCH } from './kit.ts';

const WORDS = ['Occupied', 'Reserved', 'Free', 'Closed'];
const n = (v: number | undefined) => (isNum(v) ? Math.max(0, Math.round(v)) : 0);
/** Beds of a ward by state: occupied, reserved, free, closed. */
export function beds(d: WardsSpec['data'][number]): [number, number, number, number] {
  const all = Math.min(n(d.beds), 500);
  const closed = Math.min(all, n(d.closed));
  const occupied = Math.min(all - closed, n(d.occupied));
  const reserved = Math.min(all - closed - occupied, n(d.reserved));
  return [occupied, reserved, all - closed - occupied - reserved, closed];
}
/** Occupied beds among the open ones. */
export const rate = (d: WardsSpec['data'][number]): number => {
  const [o, r, f] = beds(d);
  return o + r + f ? o / (o + r + f) : 0;
};
const rateColor = (v: number) => (v >= 0.95 ? ALERT : v >= 0.85 ? WATCH : OK);

function draw(c: Ctx, s: WardsSpec): void {
  const list = s.data ?? [];
  if (!list.length) return;
  const F = c.theme.font;
  const colors = [c.color('Occupied', undefined, 0), WATCH, OK, c.theme.muted];
  const lh = legend(
    c,
    WORDS.map((name, i) => ({ name, color: colors[i] })),
  );
  const W = c.w - 12;
  const H = c.h - lh - 4;
  const counts = list.map(beds);
  const tight = H / list.length < 52;
  const head = tight ? 16 : 20;
  const pad = tight ? 3 : 8;
  // The largest bed that lets every ward fit.
  const fits = (b: number) => {
    const per = Math.max(1, Math.floor(W / (b * 1.25)));
    return (
      counts.reduce(
        (h, k) =>
          h +
          head +
          Math.ceil(
            Math.max(
              1,
              k.reduce((a, x) => a + x, 0),
            ) / per,
          ) *
            b *
            0.8 +
          pad,
        0,
      ) <= H
    );
  };
  let b = 28;
  while (b > 5 && !fits(b)) b -= 1;
  const per = Math.max(1, Math.floor(W / (b * 1.25)));
  const g = series(c);
  let y = 2;
  let k = 0;
  list.forEach((d, j) => {
    const all = counts[j];
    const v = rate(d);
    const row = svgEl('g', { 'data-series': d.name }, g);
    const tag = `${all[0]}/${all[0] + all[1] + all[2]} · ${percent(c, all[0], all[0] + all[1] + all[2])}`;
    text(c, c.w - 6, y + head - 7, tag, row, { anchor: 'end', size: 12, weight: 700, fill: rateColor(v) });
    text(c, 6, y + head - 7, fit(d.name, W - textWidth(tag, 12, F) - 12, 12, F), row, {
      size: 12,
      weight: 600,
      fill: c.theme.strong,
    });
    y += head;
    let i = 0;
    all.forEach((count, state) => {
      for (let m = 0; m < count; m++, i++) {
        const x = 6 + (i % per) * b * 1.25;
        const top = y + Math.floor(i / per) * b * 0.8;
        const bed = svgEl('g', {}, row);
        const color = colors[state];
        const h = b * 0.55;
        if (state === 3) {
          svgEl(
            'rect',
            { x, y: top, width: b, height: h, rx: h * 0.25, fill: 'none', stroke: color, 'stroke-dasharray': '2 2' },
            bed,
          );
        } else {
          svgEl('rect', { x, y: top, width: b, height: h, rx: h * 0.25, fill: color }, bed);
          svgEl(
            'rect',
            {
              x: x + b * 0.08,
              y: top + h * 0.18,
              width: b * 0.22,
              height: h * 0.64,
              rx: h * 0.15,
              fill: '#ffffff',
              'fill-opacity': 0.75,
            },
            bed,
          );
        }
        appear(c, bed, clamp(k++ * 6, 0, 900), 200);
      }
    });
    y += Math.ceil(Math.max(1, i) / per) * b * 0.8 + pad;
    tips(c, row, d.name, [
      ...WORDS.map((name, i) => ({ color: colors[i], name, value: c.fmt(all[i]) })),
      { name: `${percent(c, all[0], all[0] + all[1] + all[2])} occupied` },
    ]);
  });
}

export const wards: ChartDefinition<WardsSpec> = {
  draw,
  describe: (s) => (s.data ?? []).map((d) => `${d.name} ${Math.round(rate(d) * 100)} % occupied`).join(', '),
  table: (s) => [
    ['Ward', ...WORDS, 'Rate'],
    ...(s.data ?? []).map((d): Cell[] => [d.name, ...beds(d), Math.round(rate(d) * 1000) / 10]),
  ],
};
