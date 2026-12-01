import { text, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { categoryFrame, ticksFor } from '../../core/frame.ts';
import { linePath } from '../../core/path.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import { niceDomain } from '../../core/scale.ts';
import type { Candle, VolumeProfileSpec } from '../../specs/finance.ts';
import { grow, row, series, tips, trace } from '../shared.ts';
import { body, DOWN, UP } from './prices.ts';

/** Volume traded in each of `bins` price levels between `lo` and `hi`; a candle shares its volume over its range. */
export function profile(data: Candle[], bins: number, lo: number, hi: number): number[] {
  const out = Array.from({ length: Math.max(1, bins) }, () => 0);
  const step = (hi - lo) / out.length || 1;
  for (const d of data) {
    const v = d.volume ?? 0;
    if (!(v > 0)) continue;
    const a = Math.min(d.low, d.high);
    const b = Math.max(d.low, d.high);
    const first = Math.max(0, Math.min(out.length - 1, Math.floor((a - lo) / step)));
    const last = Math.max(0, Math.min(out.length - 1, Math.floor((b - lo) / step)));
    if (!(b > a) || first === last) {
      out[Math.max(0, Math.min(out.length - 1, Math.floor((d.close - lo) / step)))] += v;
      continue;
    }
    for (let i = first; i <= last; i++) {
      const share = Math.max(0, Math.min(b, lo + (i + 1) * step) - Math.max(a, lo + i * step)) / (b - a);
      out[i] += v * share;
    }
  }
  return out;
}

const valid = (s: VolumeProfileSpec) =>
  (s.data ?? []).filter((d) => [d.open, d.high, d.low, d.close].every(Number.isFinite));

function draw(c: Ctx, s: VolumeProfileSpec): void {
  const data = valid(s);
  if (!data.length) return;
  const domain = niceDomain(
    data.flatMap((d) => [d.low, d.high]),
    { count: ticksFor(c) },
  );
  const f = categoryFrame(
    c,
    data.map((d) => d.label),
    domain,
  );
  const lo = Math.min(...data.map((d) => d.low));
  const hi = Math.max(...data.map((d) => d.high));
  const bins = Math.max(4, Math.min(80, Math.round(s.bins ?? 24)));
  const vol = profile(data, bins, lo, hi);
  const most = Math.max(...vol);
  const poc = vol.indexOf(most);
  const color = c.color('Volume', s.color, 0);
  const step = (hi - lo) / bins || 1;
  // the profile, from the right edge, under the prices
  const room = (f.R - f.L) * 0.3;
  const g = svgEl('g', { 'data-part': 'profile' }, c.svg);
  if (most > 0)
    vol.forEach((v, i) => {
      const top = f.y(lo + (i + 1) * step);
      const w = (v / most) * room;
      const e = svgEl(
        'rect',
        {
          x: f.R - w,
          y: top + 0.5,
          width: w,
          height: Math.max(0.5, f.y(lo + i * step) - top - 1),
          fill: color,
          'fill-opacity': i === poc ? 0.55 : 0.22,
          'data-poc': i === poc ? 'true' : undefined,
        },
        g,
      );
      grow(c, e, f.R, 0, 'X', Math.min(500, i * 15), 500);
      tips(c, e, `${c.fmt(lo + i * step)} – ${c.fmt(lo + (i + 1) * step)}`, [
        row(c, color, i === poc ? 'Volume (point of control)' : 'Volume', Math.round(v)),
      ]);
    });
  const prices = series(c);
  if (s.candles) {
    const width = Math.max(1, Math.min(18, f.band * 0.64));
    data.forEach((d, i) => {
      const e = svgEl('g', { 'data-series': d.label }, prices);
      const rising = d.close >= d.open;
      body(e, d, f.centre(i), width, rising ? (s.up ?? UP) : (s.down ?? DOWN), f.y);
      tips(c, e, d.label, [row(c, undefined, 'Close', d.close), row(c, undefined, 'Volume', d.volume ?? 0)]);
    });
    grow(c, prices, 0, (f.T + f.B) / 2, 'Y', 0, 500);
  } else {
    const e = svgEl(
      'path',
      {
        d: linePath(data.map((d, i) => [f.centre(i), f.y(d.close)])),
        fill: 'none',
        stroke: c.theme.strong,
        'stroke-width': 1.8,
        'stroke-linejoin': 'round',
        'data-series': 'Close',
      },
      prices,
    );
    trace(c, e, 200);
    data.forEach((d, i) => {
      const dot = svgEl(
        'rect',
        { x: f.centre(i) - f.band / 2, y: f.y(d.close) - 6, width: f.band, height: 12, fill: 'transparent' },
        prices,
      );
      tips(c, dot, d.label, [row(c, undefined, 'Close', d.close), row(c, undefined, 'Volume', d.volume ?? 0)]);
    });
  }
  if (most > 0) {
    const y = f.y(lo + (poc + 0.5) * step);
    svgEl(
      'line',
      {
        x1: f.L,
        x2: f.R,
        y1: y,
        y2: y,
        stroke: color,
        'stroke-width': 1.5,
        'stroke-dasharray': '6 4',
        'pointer-events': 'none',
        'data-part': 'poc',
      },
      c.svg,
    );
    const t = text(c, f.L + 4, y - 5, `POC ${c.fmt(lo + (poc + 0.5) * step)}`, c.svg, {
      size: 11,
      fill: color,
      weight: 700,
    });
    t.setAttribute('paint-order', 'stroke');
    t.setAttribute('stroke', c.theme.surface);
    t.setAttribute('stroke-width', '3');
    t.setAttribute('pointer-events', 'none');
  }
}

export const volumeprofile: ChartDefinition<VolumeProfileSpec> = {
  draw,
  describe: (s) => {
    const data = valid(s);
    if (!data.length) return 'Volume profile, no prices';
    const lo = Math.min(...data.map((d) => d.low));
    const hi = Math.max(...data.map((d) => d.high));
    const bins = Math.max(4, Math.min(80, Math.round(s.bins ?? 24)));
    const vol = profile(data, bins, lo, hi);
    const step = (hi - lo) / bins || 1;
    const poc = lo + (vol.indexOf(Math.max(...vol)) + 0.5) * step;
    return `Volume profile of ${data.length} candles, point of control near ${Math.round(poc * 100) / 100}`;
  },
  table: (s) => [
    ['Label', 'Open', 'High', 'Low', 'Close', 'Volume'],
    ...(s.data ?? []).map((d) => [d.label, d.open, d.high, d.low, d.close, d.volume ?? null]),
  ],
};
