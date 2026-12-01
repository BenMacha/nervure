import { gradient, hover, text, type Ctx } from '../../core/context.ts';
import { svgEl, textWidth } from '../../core/dom.ts';
import { categoryFrame, ticksFor } from '../../core/frame.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import { niceDomain } from '../../core/scale.ts';
import type { DrawdownSpec } from '../../specs/finance.ts';
import { appear, grow, series } from '../shared.ts';
import { DOWN } from './prices.ts';

export interface Underwater {
  label: string;
  value: number;
  peak: number;
  /** Fall from the peak, in % (0 or less). */
  drawdown: number;
}
/** How far each value stands below the highest one before it. */
export function underwater(data: { label: string; value: number }[]): Underwater[] {
  let peak = -Infinity;
  return data
    .filter((d) => Number.isFinite(d.value))
    .map((d) => {
      peak = Math.max(peak, d.value);
      const drawdown = peak > 0 ? (d.value / peak - 1) * 100 : 0;
      return { label: d.label, value: d.value, peak, drawdown: Math.min(0, drawdown) };
    });
}
/** The deepest fall: where it starts (the peak), its bottom, and the return to the peak (or -1). */
export function deepest(list: Underwater[]): { from: number; at: number; to: number } {
  let at = 0;
  list.forEach((d, i) => {
    if (d.drawdown < list[at].drawdown) at = i;
  });
  let from = at;
  while (from > 0 && list[from].drawdown < 0) from--;
  let to = at;
  while (to < list.length && list[to].drawdown < 0) to++;
  return { from, at, to: to < list.length ? to : -1 };
}

const share = (c: Ctx, v: number) =>
  `${new Intl.NumberFormat(c.locale, { maximumFractionDigits: Math.abs(v) < 10 ? 1 : 0 }).format(v)} %`;

function draw(c: Ctx, s: DrawdownSpec): void {
  const list = underwater(s.data ?? []);
  if (!list.length) return;
  const color = s.color ?? DOWN;
  const worst = Math.min(...list.map((d) => d.drawdown));
  // the axis writes shares, whatever the format of the values
  const f = categoryFrame(
    { ...c, fmt: (v: number) => share(c, v) },
    list.map((d) => d.label),
    niceDomain([worst * 1.12, 0], { max: 0, count: ticksFor(c), min: worst < 0 ? undefined : -1 }),
    10,
  );
  const deep = deepest(list);
  const g = series(c);
  if (worst < 0) {
    const x0 = f.centre(deep.from);
    const x1 = deep.to < 0 ? f.R : f.centre(deep.to);
    const band = svgEl(
      'rect',
      { x: x0, y: f.T, width: Math.max(0, x1 - x0), height: Math.max(0, f.B - f.T), fill: color, 'fill-opacity': 0.06 },
      g,
    );
    appear(c, band, 700);
  }
  const zero = f.y(0);
  const pts = list.map((d, i) => `${f.centre(i).toFixed(1)} ${f.y(d.drawdown).toFixed(1)}`);
  const water = svgEl('g', { 'data-series': 'Drawdown' }, g);
  svgEl(
    'path',
    {
      d: `M${f.centre(0)} ${zero}L${pts.join('L')}L${f.centre(list.length - 1)} ${zero}Z`,
      fill: gradient(c, color, 0.25, 0.6),
    },
    water,
  );
  svgEl(
    'path',
    { d: `M${pts.join('L')}`, fill: 'none', stroke: color, 'stroke-width': 1.6, 'stroke-linejoin': 'round' },
    water,
  );
  grow(c, water, 0, zero, 'Y', 0, 700);
  svgEl('line', { x1: f.L, x2: f.R, y1: zero, y2: zero, stroke: c.theme.strong, 'stroke-width': 1.2 }, c.svg);
  if (worst < 0) {
    const x = f.centre(deep.at);
    const y = f.y(worst);
    const mark = svgEl('g', { 'data-part': 'max-drawdown' }, c.svg);
    svgEl('circle', { cx: x, cy: y, r: 4.5, fill: color, stroke: c.theme.halo, 'stroke-width': 2 }, mark);
    const label = `Max ${share(c, worst)}`;
    const w = textWidth(label, 11, c.theme.font);
    const t = text(
      c,
      Math.max(f.L + w / 2 + 2, Math.min(f.R - w / 2 - 2, x)),
      y + 18 <= f.B ? y + 18 : Math.max(f.T + 10, y - 9),
      label,
      mark,
      {
        anchor: 'middle',
        size: 11,
        weight: 700,
        fill: c.theme.strong,
      },
    );
    t.setAttribute('paint-order', 'stroke');
    t.setAttribute('stroke', c.theme.surface);
    t.setAttribute('stroke-width', '3');
    appear(c, mark, 700);
  }
  const zone = svgEl(
    'rect',
    {
      x: f.L,
      y: f.T,
      width: Math.max(1, f.R - f.L),
      height: Math.max(1, f.B - f.T),
      fill: 'transparent',
      'data-part': 'hover',
    },
    c.svg,
  );
  hover(c, zone, (px, py) => {
    const i = Math.max(0, Math.min(list.length - 1, Math.floor((px - f.L) / f.band)));
    const d = list[i];
    c.tip(f.centre(i), py, d.label, [
      { color, name: 'Drawdown', value: share(c, d.drawdown) },
      { name: 'Value', value: c.fmt(d.value) },
      { name: 'Peak', value: c.fmt(d.peak) },
    ]);
  });
}

export const drawdown: ChartDefinition<DrawdownSpec> = {
  draw,
  describe: (s) => {
    const list = underwater(s.data ?? []);
    if (!list.length) return 'Drawdown, no values';
    const d = deepest(list);
    const worst = list[d.at];
    return `Drawdown of ${list.length} values; deepest ${Math.round(worst.drawdown * 10) / 10} % at ${worst.label}, from the peak of ${list[d.from].label}${d.to < 0 ? ', not recovered' : `, recovered at ${list[d.to].label}`}`;
  },
  table: (s) => [
    ['Label', 'Value', 'Peak', 'Drawdown %'],
    ...underwater(s.data ?? []).map((d) => [d.label, d.value, d.peak, Math.round(d.drawdown * 100) / 100]),
  ],
};
