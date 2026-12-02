import { inkOn, isNum, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { BmiSpec } from '../../specs/health.ts';
import { appear, counted, grow, series, tips } from '../shared.ts';
import { ALERT, DEEP, HIGH, LOW, OK, one, WATCH } from './kit.ts';

const NAMES = ['Underweight', 'Healthy weight', 'Overweight', 'Obese class I', 'Obese class II', 'Obese class III'];
const COLORS = [LOW, OK, WATCH, HIGH, ALERT, DEEP];
const EDGES = [18.5, 25, 30, 35, 40];
/** Index from the spec: given, or weight / height². */
export function bmiOf(s: BmiSpec): number | null {
  if (isNum(s.value)) return s.value;
  if (isNum(s.weight) && isNum(s.height) && s.height > 0) return one(s.weight / (s.height / 100) ** 2);
  return null;
}
/** Category of an index, from 0 (underweight) to 5 (obese class III). */
export const bmiLevel = (v: number): number => EDGES.filter((e) => v >= e).length;

function draw(c: Ctx, s: BmiSpec): void {
  const v = bmiOf(s);
  if (v === null) return;
  const F = c.theme.font;
  const name = (k: number) => s.labels?.[k] ?? NAMES[k];
  const k = bmiLevel(v);
  const min = Math.min(15, Math.floor(v - 1));
  const max = Math.max(45, Math.ceil(v + 1));
  const L = 10;
  const R = c.w - 10;
  const x = (u: number) => L + ((Math.max(min, Math.min(max, u)) - min) / (max - min)) * (R - L);
  const size = Math.round(Math.max(18, Math.min(42, c.h * 0.17, c.w * 0.12)));
  const bar = Math.max(10, Math.min(22, c.h * 0.09));
  const block = size + 22 + 18 + bar + 18;
  const y0 = Math.max(4, (c.h - block) / 2);
  const g = series(c);
  // Figure and category.
  const figure = text(c, c.w / 2, y0 + size * 0.85, '', g, {
    anchor: 'middle',
    size,
    weight: 700,
    fill: c.theme.strong,
  });
  counted(c, figure, v, '', min);
  const delta = isNum(s.previous) ? one(v - s.previous) : null;
  const line = `${name(k)}${delta !== null ? `  ${delta > 0 ? '+' : delta < 0 ? '−' : '±'}${c.fmt(Math.abs(delta))}` : ''}`;
  appear(
    c,
    text(c, c.w / 2, y0 + size + 18, fit(line, c.w - 8, 13, F), g, {
      anchor: 'middle',
      size: 13,
      weight: 700,
      fill: COLORS[k],
    }),
    600,
  );
  // The scale, one block for each category.
  const by = y0 + size + 22 + 18;
  const edges = [min, ...EDGES.filter((e) => e > min && e < max), max];
  edges.slice(0, -1).forEach((a, i) => {
    const b = edges[i + 1];
    const level = bmiLevel(a);
    const e = svgEl(
      'rect',
      {
        x: x(a) + 1,
        y: by,
        width: Math.max(1, x(b) - x(a) - 2),
        height: bar,
        rx: Math.min(4, bar / 3),
        fill: COLORS[level],
        'data-series': name(level),
      },
      g,
    );
    grow(c, e, x(a), by, 'X', i * 70, 300);
    tips(c, e, name(level), [{ color: COLORS[level], name: `${c.fmt(a)} – ${c.fmt(b)}` }]);
    const w = x(b) - x(a) - 6;
    const label = fit(name(level), w, 10, F);
    if (bar >= 14 && label === name(level))
      text(c, (x(a) + x(b)) / 2, by + bar / 2 + 3.5, label, g, {
        anchor: 'middle',
        size: 10,
        fill: inkOn(COLORS[level]),
      }).setAttribute('pointer-events', 'none');
    if (i > 0 && textWidth('18.5', 10, F) < x(b) - x(a))
      text(c, x(a), by + bar + 14, c.fmt(a), g, { anchor: 'middle', size: 10, fill: c.theme.muted });
  });
  // Pointers: an earlier index, faint, then this one.
  const pointer = (u: number, solid: boolean) => {
    const px = x(u);
    const p = svgEl(
      'path',
      {
        d: `M${px} ${by - 2}l-7 -10h14z`,
        fill: solid ? c.theme.strong : 'none',
        stroke: c.theme.strong,
        'stroke-width': solid ? 0 : 1.5,
        'stroke-opacity': 0.6,
      },
      g,
    );
    if (solid && c.anim)
      c.animate(
        p,
        [{ transform: `translateX(${x(min) - px}px)` }, { transform: 'none' }],
        1000,
        200,
        'cubic-bezier(.65,0,.35,1)',
      );
  };
  if (isNum(s.previous)) pointer(s.previous, false);
  pointer(v, true);
}

export const bmi: ChartDefinition<BmiSpec> = {
  draw,
  describe: (s) => {
    const v = bmiOf(s);
    return v === null ? 'No body mass index' : `Body mass index ${v}: ${NAMES[bmiLevel(v)]}`;
  },
  table: (s) => {
    const v = bmiOf(s);
    return [
      ['Index', 'Category', 'Previous'],
      [v, v === null ? '' : NAMES[bmiLevel(v)], s.previous ?? null],
    ];
  },
};
