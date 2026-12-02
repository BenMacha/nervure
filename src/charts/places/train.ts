import { clickable, isNum, legend, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { TrainSpec } from '../../specs/places.ts';
import { scaled } from '../diagram/scaled.ts';
import { appear, series, tips } from '../shared.ts';
import { clamp, FILL_COLORS, FILL_NAMES, fillColor, icon, label, pct, person } from './kit.ts';

const TAGS: Record<string, [string, string]> = {
  first: ['first', 'First class'],
  bike: ['bike', 'Bikes'],
  accessible: ['accessible', 'Wheelchairs'],
  quiet: ['quiet', 'Quiet car'],
};

function draw(c0: Ctx, s: TrainSpec): void {
  const cars = (s.cars ?? []).map((x, i) => ({
    ...x,
    name: x.name ?? String(i + 1),
    load: clamp(isNum(x.load) ? x.load : 0, 0, 1.5),
  }));
  const n = cars.length;
  if (!n) return;
  const used = new Set(cars.map((x) => FILL_COLORS.indexOf(fillColor(x.load))));
  const bottom = legend(
    c0,
    FILL_NAMES.map((name, i) => ({ name, color: FILL_COLORS[i] })).filter((_, i) => used.has(i)),
  );
  const c = scaled({ ...c0, h: Math.max(10, c0.h - bottom) }, Math.max(300, n * 62 + 40), 170);
  const left = (s.direction ?? 'left') === 'left';
  const L = 14;
  const nose = 26;
  const gap = 5;
  const W = Math.max(10, c.w - L * 2 - nose);
  const w = Math.max(4, (W - gap * (n - 1)) / n);
  const h = Math.min(96, Math.max(30, w * 1.15), c.h * 0.5);
  const top = Math.max(26, (c.h - h - 44) / 2 + 14);
  const x0 = L + (left ? nose : 0);
  const g = series(c);
  // Platform and its sectors.
  const py = top + h + 12;
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  svgEl('rect', { x: L, y: py - 3, width: c.w - L * 2, height: 6, rx: 2, fill: c.theme.grid }, back);
  const sectors = s.sectors ?? [];
  sectors.forEach((k, i) => {
    const sx = L + ((i + 0.5) * (c.w - L * 2)) / sectors.length;
    svgEl('rect', { x: sx - 10, y: py + 8, width: 20, height: 18, rx: 4, fill: c.theme.strong }, back);
    label(c, sx, py + 21, k, back, { anchor: 'middle', size: 12, weight: 700, fill: c.theme.surface });
  });
  cars.forEach((car, i) => {
    const x = x0 + i * (w + gap);
    const color = fillColor(car.load);
    const e = svgEl('g', { 'data-series': car.name }, g);
    const front = left ? i === 0 : i === n - 1;
    // The body, with a sloping nose on the first car.
    const r = Math.min(8, w * 0.15);
    const d = front
      ? left
        ? `M${x - nose} ${top + h}V${top + h * 0.55}Q${x - nose * 0.4} ${top} ${x + r} ${top}H${x + w}V${top + h}Z`
        : `M${x} ${top}H${x + w - r}Q${x + w + nose * 0.6} ${top} ${x + w + nose} ${top + h * 0.55}V${top + h}H${x}Z`
      : `M${x + r} ${top}H${x + w - r}Q${x + w} ${top} ${x + w} ${top + r}V${top + h}H${x}V${top + r}Q${x} ${top} ${x + r} ${top}Z`;
    svgEl('path', { d, fill: c.theme.surface, stroke: c.theme.muted, 'stroke-width': 1.5 }, e);
    // The share of places taken, as a level that rises in the car.
    const fh = (h - 6) * Math.min(1, car.load);
    const level = svgEl(
      'rect',
      { x: x + 3, y: top + h - 3 - fh, width: Math.max(0, w - 6), height: fh, rx: 3, fill: color, 'fill-opacity': 0.8 },
      e,
    );
    if (c.anim) {
      level.style.transformOrigin = `0px ${top + h}px`;
      c.animate(level, [{ transform: 'scaleY(0)' }, { transform: 'none' }], 600, 150 + i * 80);
    }
    const people = car.load >= 1 ? 4 : car.load >= 0.8 ? 3 : car.load >= 0.5 ? 2 : 1;
    const ph = Math.min(18, h * 0.34);
    if (w > 30)
      for (let k = 0; k < people; k++)
        person(e, x + w / 2 + (k - (people - 1) / 2) * ph * 0.75, top + h - 6, ph, c.theme.strong).setAttribute(
          'fill-opacity',
          '0.75',
        );
    if (w > 28)
      label(c, x + w / 2, top + 16, pct(car.load), e, {
        anchor: 'middle',
        size: 11,
        weight: 700,
        fill: c.theme.strong,
      });
    label(c, x + 3, top - 6, car.name, e, { size: 11, weight: 700, fill: c.theme.muted });
    (car.tags ?? [])
      .filter((t) => TAGS[t])
      .forEach((t, k) => {
        const ix = x + w - 7 - k * 15;
        if (ix > x + 18) icon(e, TAGS[t][0], ix, top - 10, 13, c.theme.label);
      });
    appear(c, e, i * 70, 300);
    tips(c, e, `Car ${car.name}`, [
      { color, name: 'Full', value: pct(car.load) },
      ...(car.tags ?? []).filter((t) => TAGS[t]).map((t) => ({ name: TAGS[t][1] })),
    ]);
    if (s.onItemClick) clickable(e, `Car ${car.name}`, () => s.onItemClick?.(car.name));
  });
  // Where it goes.
  const ax = left ? L + 4 : c.w - L - 4;
  const head = left ? -1 : 1;
  svgEl(
    'path',
    {
      d: `M${ax - head * 24} 12H${ax}m${-head * 6}-5l${head * 6} 5l${-head * 6} 5`,
      fill: 'none',
      stroke: c.theme.muted,
      'stroke-width': 2,
      'stroke-linecap': 'round',
    },
    back,
  );
}

export const train: ChartDefinition<TrainSpec> = {
  draw,
  describe: (s) =>
    `${(s.cars ?? []).length} cars: ` +
    (s.cars ?? []).map((x, i) => `car ${x.name ?? i + 1} ${pct(isNum(x.load) ? x.load : 0)} full`).join(', '),
  table: (s) => [
    ['Car', 'Full', 'Tags'],
    ...(s.cars ?? []).map((x, i): Cell[] => [
      x.name ?? String(i + 1),
      isNum(x.load) ? x.load : null,
      (x.tags ?? []).join(' '),
    ]),
  ],
};
