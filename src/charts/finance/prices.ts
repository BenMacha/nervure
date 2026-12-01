import { hover, isNum, text, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { categoryFrame, ticksFor, type Frame } from '../../core/frame.ts';
import { curvePath } from '../../core/path.ts';
import type { Cell } from '../../core/registry.ts';
import { niceDomain } from '../../core/scale.ts';
import { movingAverage } from '../../core/stats.ts';
import type { Candle } from '../../specs/finance.ts';
import { series, trace } from '../shared.ts';

export const UP = '#2a9d8f';
export const DOWN = '#d1495b';
export interface PriceOptions {
  data: Candle[];
  up?: string;
  down?: string;
  averages?: number[];
  volume?: boolean;
}
/** Draws the candle `d` in `g`, around `x`. */
export type Mark = (
  g: SVGGElement,
  d: Candle,
  x: number,
  width: number,
  color: string,
  y: (v: number) => number,
) => void;

function drawVolume(c: Ctx, o: PriceOptions, f: Frame): void {
  const most = Math.max(1, ...o.data.map((d) => d.volume ?? 0));
  const room = (f.B - f.T) * 0.2;
  const g = svgEl('g', { 'data-part': 'volume' }, c.svg);
  o.data.forEach((d, i) => {
    const h = ((d.volume ?? 0) / most) * room;
    svgEl(
      'rect',
      {
        x: f.centre(i) - f.band * 0.32,
        y: f.B - h,
        width: f.band * 0.64,
        height: h,
        fill: d.close >= d.open ? (o.up ?? UP) : (o.down ?? DOWN),
        'fill-opacity': 0.28,
      },
      g,
    );
  });
}

/** Axes, marks, averages and tooltip, shared by the price charts. */
export function drawPrices(c: Ctx, o: PriceOptions, mark: Mark): void {
  if (!o.data.length) return;
  const domain = niceDomain(
    o.data.flatMap((d) => [d.low, d.high]),
    { count: ticksFor(c) },
  );
  const f = categoryFrame(
    c,
    o.data.map((d) => d.label),
    domain,
  );
  if (o.volume) drawVolume(c, o, f);
  const g = series(c);
  const width = Math.max(1, Math.min(24, f.band * 0.64));
  o.data.forEach((d, i) => {
    const up = d.close >= d.open;
    const e = svgEl('g', { 'data-series': d.label, 'data-direction': up ? 'up' : 'down' }, g);
    mark(e, d, f.centre(i), width, up ? (o.up ?? UP) : (o.down ?? DOWN), f.y);
    if (c.anim) {
      e.style.transformOrigin = `0 ${f.y((d.open + d.close) / 2)}px`;
      c.animate(
        e,
        [
          { opacity: 0, transform: 'scaleY(0)' },
          { opacity: 1, transform: 'none' },
        ],
        450,
        Math.min(700, i * 14),
      );
    }
  });
  const averages = (o.averages ?? []).map((size, k) => ({
    size,
    values: movingAverage(
      o.data.map((d) => d.close),
      size,
    ),
    color: c.color(`MA ${size}`, undefined, k + 3),
  }));
  averages.forEach((a) => {
    const e = svgEl(
      'path',
      {
        d: curvePath(
          a.values.map((v, i) => (isNum(v) ? [f.centre(i), f.y(v)] : null)),
          'smooth',
        ),
        fill: 'none',
        stroke: a.color,
        'stroke-width': 1.6,
        'data-series': `MA ${a.size}`,
      },
      g,
    );
    trace(c, e, 500);
  });
  averages.forEach((a, k) => {
    text(c, f.L + 4 + k * 54, f.T - 2, `MA ${a.size}`, c.svg, { size: 10, fill: a.color, weight: 600 });
  });
  o.data.forEach((d, i) => {
    const zone = svgEl(
      'rect',
      {
        x: f.centre(i) - f.band / 2,
        y: f.T,
        width: f.band,
        height: f.B - f.T,
        fill: 'transparent',
        'data-part': 'hover',
      },
      g,
    );
    const line = (name: string, v: number, color?: string) => ({ name, value: c.fmt(v), color });
    hover(c, zone, (_, py) => {
      c.tip(f.centre(i), py, d.label, [
        line('Open', d.open),
        line('High', d.high),
        line('Low', d.low),
        line('Close', d.close, d.close >= d.open ? (o.up ?? UP) : (o.down ?? DOWN)),
        ...(isNum(d.volume) ? [line('Volume', d.volume)] : []),
        ...averages.flatMap((a) => {
          const v = a.values[i];
          return isNum(v) ? [line(`MA ${a.size}`, v, a.color)] : [];
        }),
      ]);
    });
  });
}

export const body: Mark = (g, d, x, width, color, y) => {
  svgEl('line', { x1: x, x2: x, y1: y(d.high), y2: y(d.low), stroke: color, 'stroke-width': 1.2 }, g);
  svgEl(
    'rect',
    {
      x: x - width / 2,
      y: y(Math.max(d.open, d.close)),
      width,
      height: Math.max(1, Math.abs(y(d.open) - y(d.close))),
      fill: color,
      rx: Math.min(2, width / 4),
    },
    g,
  );
};

export const describePrices = (s: { data: Candle[] }): string => {
  const last = s.data.at(-1);
  return `${s.data.length} candles${last ? `, last ${last.label}: ${last.close}` : ''}`;
};
export const priceTable = (s: { data: Candle[] }): Cell[][] => [
  ['Label', 'Open', 'High', 'Low', 'Close', 'Volume'],
  ...s.data.map((d) => [d.label, d.open, d.high, d.low, d.close, d.volume ?? null]),
];
