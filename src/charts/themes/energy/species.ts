import { clickable, isNum, text, type Ctx } from '../../../core/context.ts';
import { fit, nextId, svgEl, textWidth } from '../../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../../core/registry.ts';
import type { SpeciesKind, SpeciesSpec } from '../../../specs/themes-energy.ts';
import { appear, series, tips } from '../../shared.ts';
import { ALERT, OK } from './kit.ts';

/** Small figures drawn in a square of 20. */
const ICON: Record<SpeciesKind, string> = {
  bird: 'M2 11C5 7 9 7 11 9C12 6 15 4 18 5L16 7C17 8 17 10 16 12C14 15 9 16 5 14L1 16L3 12Z',
  butterfly:
    'M10 6C8 2 2 1 2 5C2 8 5 10 8 10C5 11 3 14 5 17C7 18 9 15 10 12C11 15 13 18 15 17C17 14 15 11 12 10C15 10 18 8 18 5C18 1 12 2 10 6Z',
  fish: 'M1 10C4 5 10 4 14 8L19 4V16L14 12C10 16 4 15 1 10ZM5 9.2A1 1 0 1 0 5 9.3Z',
  mammal: 'M3 8L5 3L7 7H12C15 7 17 9 18 12L19 17H16L15 13H8L7 17H4L4.5 12C3 11 2 10 3 8Z',
  amphibian: 'M4 9C4 5 7 4 10 4C13 4 16 5 16 9C18 10 19 13 17 15L19 18H15L13 15H7L5 18H1L3 15C1 13 2 10 4 9Z',
  tree: 'M10 1L16 9H13L17 14H11V19H9V14H3L7 9H4Z',
  bee: 'M6 8C6 5 8 4 10 4C12 4 14 5 14 8L18 6L17 10L14 10C14 15 12 17 10 17C8 17 6 15 6 10L3 10L2 6Z',
};
const KIND_COLOR: Record<SpeciesKind, string> = {
  bird: '#4f8fd8',
  butterfly: '#e9875b',
  fish: '#3fa7c4',
  mammal: '#a07850',
  amphibian: '#6fae4f',
  tree: '#2e8b57',
  bee: '#e9b44c',
};

/** One figure for a round number of things, so that the longest row fits in `slots` figures. */
export function eachFor(max: number, slots: number): number {
  const need = max / Math.max(1, slots);
  for (const p of [1, 10, 100, 1000, 10000, 100000, 1e6]) for (const k of [1, 2, 5]) if (k * p >= need) return k * p;
  return Math.ceil(need);
}

function draw(c: Ctx, s: SpeciesSpec): void {
  const data = (s.data ?? []).filter((d) => isNum(d.count) && d.count >= 0);
  if (!data.length) return;
  const F = c.theme.font;
  const nameW = Math.min(c.w * 0.32, 10 + Math.max(...data.map((d) => textWidth(d.name, 12, F))));
  const right = c.w >= 280 ? 70 : 6;
  const L = nameW + 8;
  const W = Math.max(10, c.w - L - right);
  const step = Math.max(8, Math.min(44, (c.h - 8) / data.length));
  const size = Math.max(5, Math.min(24, step * 0.6));
  const gap = size * 1.12;
  const slots = Math.max(1, Math.floor(W / gap));
  const max = Math.max(1, ...data.map((d) => d.count));
  const each = isNum(s.each) && s.each > 0 ? s.each : eachFor(max, slots);
  const g = series(c);
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  const defs = c.svg.querySelector('defs') ?? svgEl('defs', {}, c.svg);
  const top = Math.max(4, (c.h - 8 - step * data.length) / 2);
  data.forEach((d, i) => {
    const y = top + i * step + step / 2;
    const color = c.color(d.name, d.color ?? KIND_COLOR[d.kind] ?? undefined, i);
    if (step >= 12) text(c, nameW, y + 4, fit(d.name, nameW - 4, 12, F), back, { anchor: 'end' });
    const row = svgEl('g', { 'data-series': d.name }, g);
    svgEl('rect', { x: L - 2, y: y - step / 2, width: W + 4, height: step, fill: 'transparent' }, row);
    const whole = d.count / each;
    const count = Math.min(slots, Math.ceil(whole - 1e-9));
    for (let k = 0; k < count; k++) {
      const part = Math.min(1, whole - k);
      const icon = svgEl(
        'path',
        {
          d: ICON[d.kind] ?? ICON.bird,
          fill: color,
          transform: `translate(${L + k * gap} ${y - size / 2}) scale(${size / 20})`,
        },
        row,
      );
      if (part < 1) {
        const id = nextId();
        svgEl('rect', { x: 0, y: 0, width: 20 * part, height: 20 }, svgEl('clipPath', { id }, defs));
        icon.setAttribute('clip-path', `url(#${id})`);
        const ghost = icon.cloneNode() as SVGPathElement;
        ghost.removeAttribute('clip-path');
        ghost.setAttribute('fill-opacity', '0.18');
        row.insertBefore(ghost, icon);
      }
      appear(c, icon, i * 90 + k * 25, 250);
    }
    if (right > 10) {
      text(c, c.w - right + 8, y + (isNum(d.previous) && step >= 30 ? -1 : 4), c.fmt(d.count), back, {
        size: 12,
        weight: 700,
        fill: c.theme.strong,
      });
      if (isNum(d.previous) && d.previous > 0 && step >= 30) {
        const ch = (d.count - d.previous) / d.previous;
        text(c, c.w - right + 8, y + 13, `${ch >= 0 ? '▲' : '▼'} ${Math.abs(Math.round(ch * 100))} %`, back, {
          size: 10,
          weight: 600,
          fill: ch >= 0 ? OK : ALERT,
        });
      }
    }
    const rows = [
      { color, name: 'Counted', value: c.fmt(d.count) },
      ...(isNum(d.previous) ? [{ name: 'Last survey', value: c.fmt(d.previous) }] : []),
      { name: 'Each figure', value: c.fmt(each) },
    ];
    tips(c, row, d.name, rows);
    if (s.onItemClick) clickable(row, d.name, () => s.onItemClick!(d.name));
  });
}

export const species: ChartDefinition<SpeciesSpec> = {
  draw,
  describe: (s) =>
    `Species count, ${(s.data ?? []).length} species, ${(s.data ?? []).reduce((a, d) => a + (d.count || 0), 0)} counted`,
  table: (s) => [
    ['Species', 'Kind', 'Count', 'Last survey'],
    ...(s.data ?? []).map((d): Cell[] => [d.name, d.kind, d.count, d.previous ?? null]),
  ],
};
