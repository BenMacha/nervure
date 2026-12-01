import { inkOn, isNum, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { EnergySpec } from '../../specs/places.ts';
import { scaled } from '../diagram/scaled.ts';
import { appear, grow, series, tips } from '../shared.ts';
import { label } from './kit.ts';

export const CLASSES = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
/** Colours of the energy classes, from A to G. */
export const ENERGY_COLORS = ['#009c6d', '#52b153', '#9acd5a', '#f4e70f', '#f0b50f', '#eb8235', '#d7221f'];
const GAS_COLORS = ['#e4d6f5', '#cdb6ea', '#b294dc', '#9673cb', '#7953b5', '#5c3a96', '#3f2470'];
const ENERGY_BOUNDS = [70, 110, 180, 250, 330, 420];
const GAS_BOUNDS = [6, 11, 30, 50, 70, 100];
const UNIT = 'kWh/m²·year';
const GAS_UNIT = 'kg CO₂/m²·year';

/** Index of the class of a value, from 0 (A) to 6 (G). */
export const classOf = (v: number, bounds: number[]): number => {
  const i = bounds.slice(0, 6).findIndex((b) => v <= b);
  return i < 0 ? 6 : i;
};
const bounds = (given: number[] | undefined, fallback: number[]) =>
  given?.length === 6 && given.every(isNum) ? given : fallback;
const range = (b: number[], i: number) => (i === 0 ? `≤ ${b[0]}` : i === 6 ? `> ${b[5]}` : `${b[i - 1] + 1} – ${b[i]}`);
const grade = (s: EnergySpec) => {
  const e = isNum(s.value) ? classOf(s.value, bounds(s.bounds, ENERGY_BOUNDS)) : -1;
  const g = isNum(s.gas) ? classOf(s.gas, bounds(s.gasBounds, GAS_BOUNDS)) : -1;
  return { e, g, all: Math.max(e, g) };
};

function scale(
  c: Ctx,
  g: SVGGElement,
  x: number,
  y: number,
  w: number,
  h: number,
  o: { title: string; colors: string[]; b: number[]; value?: number; unit: string; delay: number },
): void {
  const head = text(c, x, y + 12, o.title, g, { size: 12, weight: 700, fill: c.theme.strong });
  const room0 = w - textWidth(o.title, 12, c.theme.font) - 8;
  if (room0 > 30)
    svgEl(
      'tspan',
      { 'font-weight': 400, fill: c.theme.muted, 'font-size': 10 },
      head,
      `  ${fit(o.unit, room0, 10, c.theme.font)}`,
    );
  const top = y + 22;
  const step = (h - 22) / 7;
  const mark = 74;
  const room = Math.max(20, w - mark);
  const at = isNum(o.value) ? classOf(o.value, o.b) : -1;
  CLASSES.forEach((k, i) => {
    const bw = room * (0.34 + (0.66 * i) / 6);
    const by = top + i * step + 1;
    const bh = Math.max(2, step - 3);
    const color = o.colors[i];
    const e = svgEl('g', { 'data-series': k }, g);
    const tip = Math.min(bh / 2, 9);
    svgEl(
      'path',
      { d: `M${x} ${by}H${x + bw - tip}L${x + bw} ${by + bh / 2}L${x + bw - tip} ${by + bh}H${x}Z`, fill: color },
      e,
    );
    if (at === i)
      svgEl(
        'path',
        {
          d: `M${x} ${by}H${x + bw - tip}L${x + bw} ${by + bh / 2}L${x + bw - tip} ${by + bh}H${x}Z`,
          fill: 'none',
          stroke: c.theme.strong,
          'stroke-width': 2,
        },
        e,
      );
    const size = Math.min(13, bh * 0.75);
    const ink = inkOn(color);
    label(c, x + bw - tip - 4, by + bh / 2 + size * 0.36, k, e, { anchor: 'end', size, weight: 800, fill: ink });
    if (bw > textWidth(range(o.b, i), Math.min(10, size), c.theme.font) + size + tip + 14)
      label(c, x + 5, by + bh / 2 + 3.5, range(o.b, i), e, { size: Math.min(10, size), fill: ink });
    grow(c, e, x, by, 'X', o.delay + i * 60, 400);
    tips(c, e, `Class ${k}`, [{ color, name: range(o.b, i), value: o.unit }]);
  });
  if (at < 0 || !isNum(o.value)) return;
  // The pointer: a dark tag on the row of the class.
  const by = top + at * step + 1;
  const bh = Math.max(2, step - 3);
  const bw = room * (0.34 + (0.66 * at) / 6);
  const mx = x + bw + 4;
  const e = svgEl('g', { 'data-part': 'value' }, g);
  const th = Math.max(bh, 22);
  const ty = by + bh / 2 - th / 2;
  svgEl(
    'path',
    { d: `M${mx} ${by + bh / 2}L${mx + 8} ${ty}H${mx + mark - 4}V${ty + th}H${mx + 8}Z`, fill: c.theme.strong },
    e,
  );
  label(c, mx + 8 + (mark - 12) / 2, ty + th / 2 + 4.5, c.fmt(o.value), e, {
    anchor: 'middle',
    size: 13,
    weight: 700,
    fill: c.theme.surface,
  });
  appear(c, e, o.delay + 520, 300);
  tips(c, e, `Class ${CLASSES[at]}`, [{ color: o.colors[at], name: o.title, value: `${c.fmt(o.value)} ${o.unit}` }]);
}

function draw(c0: Ctx, s: EnergySpec): void {
  const two = isNum(s.gas);
  const c = scaled(c0, two ? 390 : 250, 230);
  const g = series(c);
  const { all } = grade(s);
  const head = all >= 0 ? 26 : 0;
  if (all >= 0) {
    const t = text(c, 4, 16, `Class ${CLASSES[all]}`, g, { size: 15, weight: 800, fill: c.theme.strong });
    t.setAttribute('data-part', 'class');
    if (two) text(c, 84, 16, 'the worse of the two scales', g, { size: 11, fill: c.theme.muted });
  }
  const H = Math.max(40, c.h - head - 6);
  const gap = 18;
  const w1 = two ? (c.w - gap) * 0.55 : c.w;
  scale(c, g, 2, head, w1 - 4, H, {
    title: 'Energy',
    colors: ENERGY_COLORS,
    b: bounds(s.bounds, ENERGY_BOUNDS),
    value: s.value,
    unit: UNIT,
    delay: 0,
  });
  if (two)
    scale(c, g, w1 + gap, head, c.w - w1 - gap - 2, H, {
      title: 'Greenhouse gas',
      colors: GAS_COLORS,
      b: bounds(s.gasBounds, GAS_BOUNDS),
      value: s.gas,
      unit: GAS_UNIT,
      delay: 200,
    });
}

export const energy: ChartDefinition<EnergySpec> = {
  draw,
  describe: (s) => {
    const { e, g, all } = grade(s);
    if (all < 0) return 'Energy label, no value';
    return [
      e >= 0 ? `energy ${CLASSES[e]}, ${s.value} ${UNIT}` : '',
      g >= 0 ? `greenhouse gas ${CLASSES[g]}, ${s.gas} ${GAS_UNIT}` : '',
    ]
      .filter(Boolean)
      .join('; ')
      .replace(/^/, `Energy class ${CLASSES[all]}: `);
  },
  table: (s) => {
    const { e, g, all } = grade(s);
    const rows: Cell[][] = [['Scale', 'Value', 'Unit', 'Class']];
    rows.push(['Energy', isNum(s.value) ? s.value : null, UNIT, e >= 0 ? CLASSES[e] : '']);
    if (isNum(s.gas)) rows.push(['Greenhouse gas', s.gas, GAS_UNIT, CLASSES[g]]);
    rows.push(['Overall', null, '', all >= 0 ? CLASSES[all] : '']);
    return rows;
  },
};
