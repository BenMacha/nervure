import { clickable, legend, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { LiftSpec } from '../../specs/places.ts';
import { appear, grow, row, series, tips } from '../shared.ts';
import { clamp, fillColor, num, pct } from './kit.ts';

const floors = (s: LiftSpec) =>
  (s.floors ?? []).map((f) => ({ ...f, up: Math.max(0, num(f.up)), down: Math.max(0, num(f.down)) }));

function draw(c: Ctx, s: LiftSpec): void {
  const list = floors(s);
  if (!list.length) return;
  const cars = s.cars ?? [];
  const F = c.theme.font;
  const up = c.color('Up', undefined, 0);
  const down = c.color('Down', undefined, 1);
  const bottom = legend(
    c,
    [
      { name: 'Up', color: up },
      { name: 'Down', color: down },
    ],
    true,
  );
  const T = cars.length ? 18 : 4;
  const B = Math.max(T + 10, c.h - bottom - 4);
  const step = Math.max(1, (B - T) / list.length);
  const L = 8 + Math.min(c.w * 0.2, Math.max(...list.map((f) => textWidth(f.name, 11, F))));
  const sw = Math.max(8, Math.min(30, c.w * 0.07, step * 1.6));
  const S = L + 6;
  const X = S + cars.length * (sw + 4) + 8;
  const R = c.w - 30;
  const most = Math.max(1, ...list.map((f) => Math.max(f.up, f.down)));
  const len = (v: number) => (Math.max(0, R - X) * v) / most;
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  const g = series(c);
  const show = (k: string) => !c.hidden.has(k);
  list.forEach((f, i) => {
    const y = T + i * step;
    svgEl('line', { x1: L - 4, x2: R + 26, y1: y + step, y2: y + step, stroke: c.theme.grid }, back);
    const e = svgEl('g', { 'data-floor': f.name }, g);
    svgEl('rect', { x: 0, y, width: c.w, height: step, fill: 'transparent' }, e);
    text(c, L - 4, y + step / 2 + 4, fit(f.name, L - 6, 11, F), e, { anchor: 'end', size: 11 });
    const both = show('Up') && show('Down');
    const bh = Math.max(1, (step - 4) / (both ? 2 : 1));
    let by = y + 2;
    for (const [k, v, color] of [
      ['Up', f.up, up],
      ['Down', f.down, down],
    ] as const) {
      if (!show(k)) continue;
      const bar = svgEl(
        'rect',
        {
          x: X,
          y: by,
          width: Math.max(0, len(v)),
          height: Math.max(0.5, bh - 1),
          rx: Math.min(2, bh / 3),
          fill: color,
          'data-series': k,
        },
        e,
      );
      grow(c, bar, X, by, 'X', Math.min(800, i * 40), 450);
      if (bh >= 9 && v > 0)
        text(c, X + len(v) + 4, by + bh / 2 + 3.5, c.fmt(v), e, { size: Math.min(10, bh), fill: c.theme.muted });
      by += bh;
    }
    tips(c, e, `Floor ${f.name}`, [row(c, up, 'Up', f.up), row(c, down, 'Down', f.down)]);
    if (s.onItemClick) clickable(e, f.name, () => s.onItemClick?.(f.name));
  });
  cars.forEach((car, k) => {
    const x = S + k * (sw + 4);
    svgEl(
      'rect',
      { x, y: T, width: sw, height: Math.max(0, B - T), fill: c.theme.grid, 'fill-opacity': 0.6, rx: 2 },
      back,
    );
    text(c, x + sw / 2, T - 5, fit(car.name, sw + 4, 10, F), back, {
      anchor: 'middle',
      size: 10,
      weight: 700,
      fill: c.theme.strong,
    });
    const i = list.findIndex((f) => f.name === car.floor);
    if (i < 0) return;
    const y = T + i * step + 1;
    const h = Math.max(1, step - 2);
    const load = clamp(num(car.load), 0, 1);
    const color = fillColor(load);
    const e = svgEl('g', { 'data-series': car.name }, g);
    svgEl(
      'rect',
      {
        x: x + 1,
        y,
        width: sw - 2,
        height: h,
        rx: 2,
        fill: c.theme.surface,
        stroke: c.theme.strong,
        'stroke-width': 1.5,
      },
      e,
    );
    if (load > 0)
      svgEl(
        'rect',
        {
          x: x + 2.5,
          y: y + 1.5 + (h - 3) * (1 - load),
          width: Math.max(0, sw - 5),
          height: Math.max(0, (h - 3) * load),
          fill: color,
        },
        e,
      );
    if (car.going && h > 6) {
      const ax = x + sw / 2;
      const a = Math.min(5, h * 0.35, sw * 0.3);
      const d =
        car.going === 'up'
          ? `M${ax - a} ${y + h / 2 + a / 2}l${a} ${-a}l${a} ${a}`
          : `M${ax - a} ${y + h / 2 - a / 2}l${a} ${a}l${a} ${-a}`;
      svgEl('path', { d, fill: 'none', stroke: c.theme.strong, 'stroke-width': 2, 'stroke-linecap': 'round' }, e);
    }
    appear(c, e, 600, 400);
    tips(c, e, `Lift ${car.name}`, [
      { color, name: `Floor ${car.floor}`, value: car.going ?? 'still' },
      { name: 'Load', value: pct(load) },
    ]);
  });
}

export const lift: ChartDefinition<LiftSpec> = {
  draw,
  describe: (s) => {
    const l = floors(s);
    const top = l.reduce((a, f) => (f.up + f.down > a.up + a.down ? f : a), { name: 'none', up: -1, down: 0 });
    return `${l.length} floors, ${(s.cars ?? []).map((x) => `lift ${x.name} at ${x.floor}`).join(', ') || 'no lift'}; busiest floor ${top.name}`;
  },
  table: (s) => [
    ['Floor', 'Up', 'Down', 'Lifts here'],
    ...floors(s).map((f): Cell[] => [
      f.name,
      f.up,
      f.down,
      (s.cars ?? [])
        .filter((x) => x.floor === f.name)
        .map((x) => x.name)
        .join(' '),
    ]),
  ],
};
