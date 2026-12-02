import { isNum, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { LabPanelSpec, LabResult } from '../../specs/health.ts';
import { appear, series, tips } from '../shared.ts';
import { ALERT, clamp, LOW, OK } from './kit.ts';

const valid = (s: LabPanelSpec) =>
  (s.data ?? []).filter((d) => isNum(d.value) && isNum(d.low) && isNum(d.high) && d.high > d.low);
/** 'H' above the range, 'L' below it, '' inside. */
export const flag = (d: LabResult): '' | 'H' | 'L' => (d.value > d.high ? 'H' : d.value < d.low ? 'L' : '');
const WORDS = { '': 'Normal', H: 'High', L: 'Low' };
const COLORS = { '': OK, H: ALERT, L: LOW };

function draw(c: Ctx, s: LabPanelSpec): void {
  const list = valid(s);
  if (!list.length) return;
  const F = c.theme.font;
  const T = 18;
  const rh = Math.min(40, (c.h - T - 2) / list.length);
  const nameW = 8 + Math.min(c.w * 0.3, 150, Math.max(...list.map((d) => textWidth(d.name, 12, F))));
  const values = list.map((d) => `${c.fmt(d.value)}${d.unit ? ` ${d.unit}` : ''}`);
  const valueW = Math.min(c.w * 0.26, 10 + Math.max(...values.map((v) => textWidth(v, 12, F))));
  const x0 = nameW + valueW + 14;
  const x1 = c.w - 22;
  const W = Math.max(10, x1 - x0);
  // The range takes the middle third of the bar.
  const place = (d: LabResult, v: number) =>
    clamp(x0 + W / 3 + ((v - d.low) / (d.high - d.low)) * (W / 3), x0 + 3, x1 - 3);
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  text(c, 4, T - 6, 'Test', back, { size: 10, fill: c.theme.muted });
  text(c, nameW + valueW + 4, T - 6, 'Result', back, { anchor: 'end', size: 10, fill: c.theme.muted });
  text(c, x0 + W / 2, T - 6, 'Reference range', back, { anchor: 'middle', size: 10, fill: c.theme.muted });
  const g = series(c);
  list.forEach((d, i) => {
    const y = T + (i + 0.5) * rh;
    const k = flag(d);
    const color = COLORS[k];
    const row = svgEl('g', { 'data-series': WORDS[k] }, g);
    if (i % 2 === 0)
      svgEl('rect', { x: 0, y: T + i * rh, width: c.w, height: rh, fill: c.theme.grid, 'fill-opacity': 0.35 }, back);
    text(c, 4, y + 4, fit(d.name, nameW - 8, 12, F), row, { size: 12, fill: c.theme.strong });
    text(c, nameW + valueW + 4, y + 4, fit(values[i], valueW, 12, F), row, {
      anchor: 'end',
      size: 12,
      weight: k ? 700 : 400,
      fill: k ? color : c.theme.label,
    });
    svgEl('rect', { x: x0, y: y - 3, width: W, height: 6, rx: 3, fill: c.theme.grid }, row);
    svgEl('rect', { x: x0 + W / 3, y: y - 3, width: W / 3, height: 6, fill: OK, 'fill-opacity': 0.45 }, row);
    if (rh >= 30) {
      text(c, x0 + W / 3, y + 15, c.fmt(d.low), row, { anchor: 'middle', size: 9, fill: c.theme.muted });
      text(c, x0 + (2 * W) / 3, y + 15, c.fmt(d.high), row, { anchor: 'middle', size: 9, fill: c.theme.muted });
    }
    const x = place(d, d.value);
    if (isNum(d.previous)) {
      const px = place(d, d.previous);
      svgEl(
        'circle',
        { cx: px, cy: y, r: 3.5, fill: c.theme.surface, stroke: c.theme.muted, 'stroke-width': 1.5 },
        row,
      );
      if (Math.abs(x - px) > 12)
        svgEl(
          'path',
          {
            d: `M${px + Math.sign(x - px) * 5} ${y - 8}H${x - Math.sign(x - px) * 6}m${-Math.sign(x - px) * 4} -3l${Math.sign(x - px) * 4} 3l${-Math.sign(x - px) * 4} 3`,
            fill: 'none',
            stroke: c.theme.muted,
            'stroke-width': 1.2,
          },
          row,
        );
    }
    const dot = svgEl('circle', { cx: x, cy: y, r: 6, fill: color, stroke: c.theme.halo, 'stroke-width': 1.5 }, row);
    if (c.anim)
      c.animate(
        dot,
        [
          { transform: `translateX(${x0 + W / 2 - x}px)`, opacity: 0 },
          { transform: 'none', opacity: 1 },
        ],
        700,
        150 + i * 70,
        'cubic-bezier(.65,0,.35,1)',
      );
    if (k) appear(c, text(c, c.w - 4, y + 4, k, row, { anchor: 'end', size: 12, weight: 800, fill: color }), 700);
    tips(c, row, d.name, [
      { color, name: WORDS[k], value: values[i] },
      { name: 'Range', value: `${c.fmt(d.low)} – ${c.fmt(d.high)}${d.unit ? ` ${d.unit}` : ''}` },
      ...(isNum(d.previous) ? [{ name: 'Before', value: c.fmt(d.previous) }] : []),
    ]);
  });
}

export const labpanel: ChartDefinition<LabPanelSpec> = {
  draw,
  describe: (s) => {
    const list = valid(s);
    const out = list.filter((d) => flag(d));
    return `${list.length} results, ${out.length ? out.map((d) => `${d.name} ${WORDS[flag(d)].toLowerCase()}`).join(', ') : 'all in range'}`;
  },
  table: (s) => [
    ['Test', 'Value', 'Unit', 'Low', 'High', 'Flag'],
    ...valid(s).map((d): Cell[] => [d.name, d.value, d.unit ?? '', d.low, d.high, flag(d)]),
  ],
};
