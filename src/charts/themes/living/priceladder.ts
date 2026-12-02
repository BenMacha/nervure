import { clickable, text, type Ctx } from '../../../core/context.ts';
import { fit, nextId, svgEl, textWidth } from '../../../core/dom.ts';
import type { Cell, ChartDefinition } from '../../../core/registry.ts';
import { linear, niceDomain } from '../../../core/scale.ts';
import type { PriceLadderSpec } from '../../../specs/themes-living.ts';
import { appear, grow, series, tips } from '../../shared.ts';
import { ramp } from '../../3d/space.ts';
import { BAD, FAIR, GOOD, HIGH, halo, label, nothing, WATCH } from './kit.ts';

const RAMP = [GOOD, FAIR, WATCH, HIGH, BAD];
const rows = (s: PriceLadderSpec) =>
  (s.data ?? []).filter((d) => Number.isFinite(d.value)).sort((a, b) => b.value - a.value);

/** Spreads label positions at least `gap` apart, inside [lo, hi]. */
function spread(ys: number[], gap: number, lo: number, hi: number): number[] {
  const out = [...ys];
  for (let i = 1; i < out.length; i++) out[i] = Math.max(out[i], out[i - 1] + gap);
  const over = out.length ? out[out.length - 1] - hi : 0;
  if (over > 0) {
    out[out.length - 1] -= over;
    for (let i = out.length - 2; i >= 0; i--) out[i] = Math.min(out[i], out[i + 1] - gap);
  }
  return out.map((y) => Math.max(lo, y));
}

function draw(c: Ctx, s: PriceLadderSpec): void {
  const data = rows(s);
  if (!data.length) {
    nothing(c);
    return;
  }
  const unit = s.unit ?? '/m²';
  const F = c.theme.font;
  const mark = s.mark && Number.isFinite(s.mark.value) ? s.mark : undefined;
  const all = data.flatMap((d) => [d.value, d.low ?? d.value, d.high ?? d.value]).concat(mark ? [mark.value] : []);
  const yd = niceDomain(all, { count: Math.max(2, Math.floor(c.h / 60)) });
  const T = 12;
  const B = c.h - 12;
  const y = linear(yd, B, T);
  const said = (v: number) => `${c.fmt(v)}${unit}`;
  const wide = c.w >= 240;
  const leftW = wide
    ? Math.min(c.w * 0.5, 12 + Math.max(...data.map((d) => textWidth(`${d.name}  ${said(d.value)}`, 12, F))))
    : 0;
  const lane = c.w >= 400 ? 7 : 5;
  const lanes = data.length * lane;
  const tagW = mark ? Math.min(220, textWidth(`${mark.name}  ${said(mark.value)}`, 12, F) + 30) : 0;
  // the whole ladder in the middle of the chart
  const ox = wide ? Math.max(0, (c.w - (leftW + 44 + lanes + 20 + tagW)) / 2) : 0;
  const spine = wide ? ox + leftW + 44 : Math.min(c.w / 2, c.w - lanes - 24);
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  // the spine, from the cheapest (green) to the dearest (red)
  const id = nextId();
  const defs = c.svg.querySelector('defs') ?? svgEl('defs', {}, c.svg);
  const grad = svgEl('linearGradient', { id, x1: 0, x2: 0, y1: 1, y2: 0 }, defs);
  RAMP.forEach((col, i) => svgEl('stop', { offset: i / (RAMP.length - 1), 'stop-color': col }, grad));
  const sw = Math.max(4, Math.min(12, c.w / 30));
  svgEl(
    'rect',
    { x: spine - sw / 2, y: T, width: sw, height: Math.max(1, B - T), rx: sw / 2, fill: `url(#${id})` },
    back,
  );
  for (const t of yd.ticks)
    if (c.w >= 300 && c.h >= 140) {
      svgEl('line', { x1: spine + sw / 2, x2: spine + sw / 2 + 4, y1: y(t), y2: y(t), stroke: c.theme.muted }, back);
    }
  const g = series(c);
  const colorAt = (v: number) => ramp(RAMP, (v - yd.min) / (yd.max - yd.min || 1));
  const at = spread(
    data.map((d) => y(d.value)),
    17,
    T + 6,
    B,
  );
  data.forEach((d, i) => {
    const color = colorAt(d.value);
    const e = svgEl('g', { 'data-series': d.name }, g);
    const vy = y(d.value);
    // the range, as a pipe in its own lane beside the spine
    if (d.low != null && d.high != null && Number.isFinite(d.low) && Number.isFinite(d.high)) {
      const lx = spine + sw / 2 + 8 + i * lane;
      const pipe = svgEl(
        'rect',
        {
          x: lx,
          y: y(Math.max(d.low, d.high)),
          width: 4,
          height: Math.max(1, Math.abs(y(d.low) - y(d.high))),
          rx: 2,
          fill: color,
          opacity: 0.55,
        },
        e,
      );
      grow(c, pipe, lx, vy, 'Y', 200 + i * 50, 500);
      svgEl('circle', { cx: lx + 2, cy: vy, r: 2.5, fill: color }, e);
    }
    svgEl(
      'line',
      { x1: spine - sw / 2 - 5, x2: spine + sw / 2 + 2, y1: vy, y2: vy, stroke: c.theme.strong, 'stroke-width': 2 },
      e,
    );
    if (wide) {
      const ly = at[i];
      svgEl(
        'path',
        {
          d: `M${spine - sw / 2 - 5} ${vy}L${spine - sw / 2 - 14} ${vy}L${ox + leftW + 6} ${ly}H${ox + leftW}`,
          fill: 'none',
          stroke: c.theme.grid,
          'stroke-width': 1,
        },
        e,
      );
      const t = label(c, ox + leftW - 2, ly + 4, '', e, { anchor: 'end', size: 12, fill: c.theme.label });
      svgEl(
        'tspan',
        { 'font-weight': 600, fill: c.theme.strong },
        t,
        fit(d.name, leftW - textWidth(said(d.value), 12, F) - 14, 12, F),
      );
      svgEl('tspan', { fill: color, 'font-weight': 700 }, t, `  ${said(d.value)}`);
      svgEl('rect', { x: ox, y: ly - 9, width: leftW, height: 17, fill: 'transparent' }, e);
    }
    appear(c, e, i * 60, 300);
    tips(c, e, d.name, [
      { color, name: 'Median', value: said(d.value) },
      ...(d.low != null && d.high != null ? [{ name: 'Range', value: `${said(d.low)} – ${said(d.high)}` }] : []),
      ...(mark
        ? [
            {
              name: mark.name,
              value: `${mark.value >= d.value ? '+' : '−'}${Math.round((Math.abs(mark.value - d.value) / (d.value || 1)) * 100)} %`,
            },
          ]
        : []),
    ]);
    if (s.onItemClick) clickable(e, d.name, () => s.onItemClick!(d.name));
  });
  if (!mark) return;
  // the home studied: a dark tag pointing at the spine
  const e = svgEl('g', { 'data-part': 'mark' }, g);
  const my = y(mark.value);
  const tx = wide ? spine + sw / 2 + 12 + lanes : spine + sw / 2 + 9;
  const words = `${mark.name}  ${said(mark.value)}`;
  const room = c.w - tx - 4;
  const tw = room >= 40 ? Math.min(room, textWidth(words, 12, F) + 16) : Math.max(0, Math.min(room, 8));
  svgEl(
    'path',
    { d: `M${spine + sw / 2 + 1} ${my}L${tx} ${my - 11}H${tx + tw}V${my + 11}H${tx}Z`, fill: c.theme.strong },
    e,
  );
  if (tw > 40)
    label(c, tx + 8, my + 4, fit(words, tw - 12, 12, F), e, { size: 12, weight: 700, fill: c.theme.surface });
  const cheaper = data.filter((d) => d.value < mark.value).length;
  if (c.w >= 300 && c.h >= 120 && c.w - tx > 60)
    halo(
      c,
      text(c, tx, my + 26, fit(`dearer than ${cheaper} of ${data.length}`, c.w - tx - 4, 11, F), e, {
        size: 11,
        fill: c.theme.muted,
      }),
    );
  appear(c, e, data.length * 60 + 100, 300);
  tips(c, e, mark.name, [
    { color: colorAt(mark.value), name: 'Price', value: said(mark.value) },
    { name: 'Dearer than', value: `${cheaper} of ${data.length}` },
  ]);
}

export const priceladder: ChartDefinition<PriceLadderSpec> = {
  draw,
  describe: (s) => {
    const d = rows(s);
    if (!d.length) return 'Price ladder, no data';
    return `Price per m² of ${d.length} places, from ${d.at(-1)!.name} (${d.at(-1)!.value}) to ${d[0].name} (${d[0].value})${s.mark ? `; ${s.mark.name} at ${s.mark.value}` : ''}`;
  },
  table: (s) => [
    ['Place', 'Median', 'Low', 'High'],
    ...rows(s).map((d): Cell[] => [d.name, d.value, d.low ?? null, d.high ?? null]),
    ...(s.mark ? [[s.mark.name, s.mark.value, null, null] as Cell[]] : []),
  ],
};
