import { text, type Ctx } from '../../../core/context.ts';
import { fit, svgEl, textWidth } from '../../../core/dom.ts';
import { areaPath, linePath } from '../../../core/path.ts';
import type { Cell, ChartDefinition } from '../../../core/registry.ts';
import { niceDomain } from '../../../core/scale.ts';
import type { HalvingSpec } from '../../../specs/themes-living.ts';
import { appear, series, tips, trace } from '../../shared.ts';
import { plot } from '../../health/kit.ts';
import { clamp, fin, halo, HIGH, label, nothing, num, WATCH } from './kit.ts';

const YEAR = 60 * 24 * 365.25;
const rules = (s: HalvingSpec) => ({
  reward: Math.max(1e-8, fin(s.reward, 50)),
  interval: Math.max(1, Math.round(fin(s.interval, 210000))),
  minutes: Math.max(0.01, fin(s.minutes, 10)),
  start: fin(s.start, 2009),
  eras: clamp(Math.round(fin(s.eras, 8)), 1, 34),
  height: Math.max(0, Math.round(fin(s.height))),
  symbol: s.symbol ?? 'BTC',
});
/** Coins issued once `h` blocks are found. */
export function supplyAt(s: HalvingSpec, h: number): number {
  const r = rules(s);
  let total = 0;
  for (let e = 0; e < 64 && h > 0; e++) {
    const n = Math.min(h, r.interval);
    total += n * (r.reward / 2 ** e);
    h -= n;
  }
  return total;
}
const capOf = (s: HalvingSpec) => rules(s).reward * rules(s).interval * 2;

function draw(c: Ctx, s: HalvingSpec): void {
  const r = rules(s);
  if (!(r.reward > 0)) {
    nothing(c);
    return;
  }
  const yearOf = (h: number) => r.start + (h * r.minutes) / YEAR;
  const cap = capOf(s);
  const end = r.eras * r.interval;
  const now = Math.min(r.height, end);
  const roomy = c.w >= 260 && c.h >= 150;
  const head = roomy ? 22 : 0;
  const xd = niceDomain([r.start, yearOf(end)], { count: Math.max(2, Math.floor(c.w / 80)) });
  const yd = niceDomain([0, cap], { zero: true, count: Math.max(2, Math.floor(c.h / 60)) });
  const p = plot(
    c,
    { min: r.start, max: yearOf(end), ticks: xd.ticks.filter((t) => t >= r.start && t <= yearOf(end)) },
    yd,
    {
      x: (v) => String(Math.round(v)),
      y: (v) => num(c, v / (cap >= 1e6 ? 1e6 : 1), 1) + (cap >= 1e6 ? ' M' : ''),
      top: head + 4,
      xGrid: false,
    },
  );
  const g = series(c);
  // the cap, the coins issued, the eras
  const capY = p.y(cap);
  svgEl(
    'line',
    { x1: p.L, x2: p.R, y1: capY, y2: capY, stroke: c.theme.strong, 'stroke-dasharray': '6 4', 'stroke-width': 1.2 },
    p.back,
  );
  if (roomy)
    halo(
      c,
      label(c, p.L + 6, capY - 5, `cap ${num(c, cap)} ${r.symbol}`, p.back, {
        size: 11,
        weight: 700,
        fill: c.theme.strong,
      }),
    );
  const pts: [number, number][] = [];
  for (let e = 0; e <= r.eras; e++) pts.push([p.x(yearOf(e * r.interval)), p.y(supplyAt(s, e * r.interval))]);
  const past = pts.filter(([x]) => x <= p.x(yearOf(now)));
  past.push([p.x(yearOf(now)), p.y(supplyAt(s, now))]);
  const area = svgEl(
    'path',
    {
      d: areaPath(
        past,
        past.map(([x]): [number, number] => [x, p.B]),
      ),
      fill: WATCH,
      'fill-opacity': 0.25,
      'data-series': 'Issued',
    },
    g,
  );
  appear(c, area, 300, 600);
  const line = svgEl(
    'path',
    {
      d: linePath(pts),
      fill: 'none',
      stroke: HIGH,
      'stroke-width': 2.5,
      'stroke-linejoin': 'round',
      'data-series': 'Supply',
    },
    g,
  );
  trace(c, line);
  for (let e = 0; e < r.eras; e++) {
    const x0 = p.x(yearOf(e * r.interval));
    const x1 = p.x(yearOf((e + 1) * r.interval));
    const reward = r.reward / 2 ** e;
    const band = svgEl('g', { 'data-part': 'era' }, g);
    if (e) svgEl('line', { x1: x0, x2: x0, y1: p.T, y2: p.B, stroke: c.theme.grid, 'stroke-dasharray': '2 3' }, band);
    svgEl(
      'rect',
      { x: x0, y: p.T, width: Math.max(0.5, x1 - x0), height: Math.max(0.5, p.B - p.T), fill: 'transparent' },
      band,
    );
    const t = num(c, reward, reward < 1 ? 3 : 2);
    if (x1 - x0 > textWidth(t, 11, c.theme.font) + 6 && roomy)
      label(c, (x0 + x1) / 2, p.B - 8, t, band, { anchor: 'middle', size: 11, weight: 700, fill: c.theme.muted });
    tips(c, band, `Era ${e + 1}: ${Math.floor(yearOf(e * r.interval))} – ${Math.floor(yearOf((e + 1) * r.interval))}`, [
      { color: HIGH, name: 'Reward a block', value: `${num(c, reward, 8)} ${r.symbol}` },
      { name: 'Issued at its end', value: `${num(c, (supplyAt(s, (e + 1) * r.interval) / cap) * 100, 2)} %` },
    ]);
  }
  if (roomy) label(c, p.R - 2, p.B - 22, 'reward a block', g, { anchor: 'end', size: 10, fill: c.theme.muted });
  // now, and the next halving
  const nx = p.x(yearOf(now));
  const ny = p.y(supplyAt(s, now));
  const mark = svgEl('g', { 'data-part': 'now' }, g);
  svgEl('line', { x1: nx, x2: nx, y1: p.T, y2: p.B, stroke: c.theme.strong, 'stroke-width': 1.5 }, mark);
  svgEl('circle', { cx: nx, cy: ny, r: 5, fill: HIGH, stroke: c.theme.surface, 'stroke-width': 2 }, mark);
  const left = r.interval - (now % r.interval);
  const days = (left * r.minutes) / 1440;
  tips(c, mark, 'Now', [
    { color: HIGH, name: 'Issued', value: `${num(c, supplyAt(s, now))} ${r.symbol}` },
    { name: 'Share of the cap', value: `${num(c, (supplyAt(s, now) / cap) * 100, 2)} %` },
    { name: 'Next halving', value: `${num(c, left)} blocks, about ${num(c, days)} days` },
  ]);
  if (roomy) {
    const t = text(
      c,
      4,
      15,
      fit(
        `${num(c, (supplyAt(s, now) / cap) * 100, 1)} % issued · next halving in ${num(c, left)} blocks, about ${num(c, days)} days`,
        c.w - 8,
        12,
        c.theme.font,
      ),
      c.svg,
      { size: 12, weight: 700, fill: c.theme.strong },
    );
    t.setAttribute('data-part', 'summary');
  }
}

export const halving: ChartDefinition<HalvingSpec> = {
  draw,
  describe: (s) => {
    const r = rules(s);
    const left = r.interval - (r.height % r.interval);
    return `${r.symbol} supply: ${Math.round((supplyAt(s, r.height) / capOf(s)) * 1000) / 10} % of ${capOf(s)} issued at block ${r.height}; next halving in ${left} blocks`;
  },
  table: (s) => {
    const r = rules(s);
    return [
      ['Era', 'From block', 'Year', 'Reward', 'Issued at end'],
      ...Array.from({ length: r.eras }, (_, e): Cell[] => [
        e + 1,
        e * r.interval,
        Math.floor(r.start + (e * r.interval * r.minutes) / YEAR),
        r.reward / 2 ** e,
        Math.round(supplyAt(s, (e + 1) * r.interval)),
      ]),
    ];
  },
};
