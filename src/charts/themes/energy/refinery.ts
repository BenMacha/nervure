import { isNum, text, type Ctx } from '../../../core/context.ts';
import { fit, nextId, svgEl } from '../../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../../core/registry.ts';
import type { RefinerySpec } from '../../../specs/themes-energy.ts';
import { grow, series, tips } from '../../shared.ts';
import { num } from './kit.ts';

/** From light to heavy products. */
const CUTS = ['#9fd3e6', '#f6d743', '#e9b44c', '#e0873b', '#b5562e', '#6b3a2a', '#3b2a24'];
const CRUDE = '#3b2a24';

function draw(c: Ctx, s: RefinerySpec): void {
  const data = (s.data ?? []).filter((d) => isNum(d.share) && d.share > 0);
  if (!data.length) return;
  const unit = s.unit ?? 'bbl/d';
  const all = data.reduce((a, d) => a + d.share, 0);
  const F = c.theme.font;
  const g = series(c);
  const T = 10;
  const B = c.h - 10;
  const colW = Math.max(8, Math.min(70, c.w * 0.14));
  const feed = c.w >= 260 ? Math.min(90, c.w * 0.2) : 8;
  // The column, hot at the bottom and cool at the top.
  const id = nextId();
  const defs = c.svg.querySelector('defs') ?? svgEl('defs', {}, c.svg);
  const grad = svgEl('linearGradient', { id, x1: 0, x2: 0, y1: 0, y2: 1 }, defs);
  svgEl('stop', { offset: 0, 'stop-color': '#9fd3e6' }, grad);
  svgEl('stop', { offset: 0.55, 'stop-color': '#e9b44c' }, grad);
  svgEl('stop', { offset: 1, 'stop-color': '#c2413a' }, grad);
  svgEl(
    'rect',
    {
      x: feed,
      y: T,
      width: colW,
      height: Math.max(1, B - T),
      rx: colW / 2,
      fill: `url(#${id})`,
      'fill-opacity': 0.85,
      stroke: c.theme.strong,
      'stroke-opacity': 0.4,
    },
    g,
  );
  const n = data.length;
  const room = (B - T - colW) / n;
  for (let k = 1; k < n * 2; k++) {
    const y = T + colW / 2 + (k * room) / 2;
    svgEl('line', { x1: feed + 3, x2: feed + colW - 3, y1: y, y2: y, stroke: '#ffffff', 'stroke-opacity': 0.45 }, g);
  }
  // Crude in, at the bottom.
  if (feed > 20) {
    const y = B - colW * 0.6;
    svgEl('path', { d: `M4 ${y}H${feed}`, stroke: CRUDE, 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
    text(c, 4, y - 10, 'Crude', g, { size: 11, weight: 700, fill: c.theme.strong });
    if (isNum(s.input))
      text(c, 4, y + 18, fit(`${c.fmt(s.input)} ${unit}`, feed - 6, 10, F), g, { size: 10, fill: c.theme.muted });
  }
  // Products drawn off, as thick as their share.
  const maxW = Math.max(2, Math.min(room * 0.7, 30));
  const x0 = feed + colW;
  const labelX = Math.min(c.w - 120, x0 + Math.max(30, (c.w - x0) * 0.35));
  data.forEach((d, i) => {
    const y = T + colW / 2 + (i + 0.5) * room;
    const share = d.share / all;
    const color = c.color(d.name, d.color ?? CUTS[Math.round((i * (CUTS.length - 1)) / Math.max(1, n - 1))], i);
    const w = Math.max(1.5, maxW * Math.sqrt(share / Math.max(...data.map((x) => x.share / all))));
    const end = c.w >= 200 ? labelX - 8 : c.w - 6;
    const pipe = svgEl(
      'path',
      {
        d: `M${x0} ${y}H${Math.max(x0 + 2, end)}`,
        stroke: color,
        'stroke-width': w,
        'stroke-linecap': 'butt',
        'data-series': d.name,
      },
      g,
    );
    grow(c, pipe, x0, y, 'X', i * 120, 600);
    if (c.w >= 200) {
      const big = room >= 30;
      text(c, labelX, y + (big ? -2 : 4), fit(d.name, c.w - labelX - 60, 12, F), g, {
        size: 12,
        weight: 700,
        fill: c.theme.strong,
      });
      text(c, c.w - 6, y + (big ? -2 : 4), `${num(c, d.share)} %`, g, {
        anchor: 'end',
        size: 12,
        weight: 700,
        fill: c.theme.strong,
      });
      if (big && isNum(s.input))
        text(c, labelX, y + 13, `${c.fmt(Math.round((s.input * d.share) / 100))} ${unit}`, g, {
          size: 10,
          fill: c.theme.muted,
        });
    }
    const hit = svgEl(
      'rect',
      { x: x0, y: y - Math.max(w, 12) / 2, width: Math.max(1, c.w - x0), height: Math.max(w, 12), fill: 'transparent' },
      g,
    );
    tips(c, hit, d.name, [
      { color, name: 'Share of the barrel', value: `${num(c, d.share)} %` },
      ...(isNum(s.input) ? [{ name: 'Output', value: `${c.fmt(Math.round((s.input * d.share) / 100))} ${unit}` }] : []),
    ]);
  });
}

export const refinery: ChartDefinition<RefinerySpec> = {
  draw,
  describe: (s) => {
    const d = [...(s.data ?? [])].sort((a, b) => b.share - a.share)[0];
    return d ? `Refinery yields, ${(s.data ?? []).length} products, most ${d.name} at ${d.share} %` : 'No yields';
  },
  table: (s) => [
    ['Product', 'Share (%)', ...(isNum(s.input) ? [`Output (${s.unit ?? 'bbl/d'})`] : [])],
    ...(s.data ?? []).map((d): Cell[] => [
      d.name,
      d.share,
      ...(isNum(s.input) ? [Math.round((s.input * d.share) / 100)] : []),
    ]),
  ],
};
