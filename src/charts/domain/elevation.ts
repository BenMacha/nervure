import { hover, isNum, text, type Ctx } from '../../core/context.ts';
import { svgEl, textWidth } from '../../core/dom.ts';
import { linePath } from '../../core/path.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import { linear, niceDomain } from '../../core/scale.ts';
import type { ElevationSpec } from '../../specs/domain.ts';
import { appear, grow, series, trace } from '../shared.ts';

/** Colour of a slope in %, up or down: green, yellow, orange, red, dark red. */
export const slopeColor = (grade: number): string => {
  const a = Math.abs(grade);
  return a < 3 ? '#7cb342' : a < 6 ? '#e9c23b' : a < 9 ? '#ee8a35' : a < 12 ? '#d1495b' : '#8e2438';
};
/** Metres climbed and descended. */
export function climb(data: { elevation: number }[]): [number, number] {
  let up = 0;
  let down = 0;
  for (let i = 1; i < data.length; i++) {
    const d = data[i].elevation - data[i - 1].elevation;
    if (d > 0) up += d;
    else down -= d;
  }
  return [up, down];
}
const grade = (a: { distance: number; elevation: number }, b: { distance: number; elevation: number }) =>
  b.distance > a.distance ? (b.elevation - a.elevation) / ((b.distance - a.distance) * 10) : 0;

function draw(c: Ctx, s: ElevationSpec): void {
  const list = s.data.filter((d) => isNum(d.distance) && isNum(d.elevation)).sort((a, b) => a.distance - b.distance);
  if (list.length < 2) return;
  const F = c.theme.font;
  const yd = niceDomain(
    list.map((d) => d.elevation),
    { count: Math.max(3, Math.floor(c.h / 60)) },
  );
  const xd = niceDomain(
    list.map((d) => d.distance),
    { count: Math.max(2, Math.floor(c.w / 90)), min: list[0].distance },
  );
  const L = 12 + Math.max(...yd.ticks.map((t) => textWidth(`${c.fmt(t)} m`, 11, F)));
  const R = c.w - 8;
  const T = 30;
  const B = c.h - 22;
  const x = linear({ ...xd, max: list[list.length - 1].distance }, L, R);
  const y = linear(yd, B, T);
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  yd.ticks.forEach((t) => {
    svgEl('line', { x1: L, x2: R, y1: y(t), y2: y(t), stroke: c.theme.grid }, back);
    text(c, L - 6, y(t) + 4, `${c.fmt(t)} m`, back, { anchor: 'end', size: 11 });
  });
  xd.ticks
    .filter((t) => t <= list[list.length - 1].distance)
    .forEach((t) => {
      const label = `${c.fmt(t)} km`;
      const half = textWidth(label, 11, F) / 2;
      text(c, Math.min(c.w - half - 1, x(t)), B + 16, label, back, { anchor: 'middle', size: 11 });
    });
  const g = series(c);
  const ground = svgEl('g', {}, g);
  for (let i = 1; i < list.length; i++) {
    const [a, b] = [list[i - 1], list[i]];
    svgEl(
      'path',
      {
        d: `M${x(a.distance)} ${B}L${x(a.distance)} ${y(a.elevation)}L${x(b.distance)} ${y(b.elevation)}L${x(b.distance)} ${B}Z`,
        fill: slopeColor(grade(a, b)),
        stroke: slopeColor(grade(a, b)),
        'stroke-width': 0.5,
        'data-series': 'profile',
      },
      ground,
    );
  }
  grow(c, ground, 0, B, 'Y', 0, 900);
  const top = svgEl(
    'path',
    {
      d: linePath(list.map((d) => [x(d.distance), y(d.elevation)])),
      fill: 'none',
      stroke: c.theme.strong,
      'stroke-width': 1.6,
      'stroke-linejoin': 'round',
    },
    g,
  );
  trace(c, top, 500, 900);
  // The highest point is named even without a label.
  const high = list.reduce((m, d) => (d.elevation > m.elevation ? d : m), list[0]);
  const near = list.some((d) => d.label && Math.abs(x(d.distance) - x(high.distance)) < 60);
  const named = list.filter((d) => !!d.label || (d === high && !near));
  named.forEach((d, i) => {
    const px = x(d.distance);
    const py = y(d.elevation);
    const mark = svgEl('g', { 'data-part': 'note' }, g);
    svgEl('line', { x1: px, x2: px, y1: py, y2: py - 10, stroke: c.theme.strong }, mark);
    svgEl('circle', { cx: px, cy: py, r: 3, fill: c.theme.surface, stroke: c.theme.strong, 'stroke-width': 1.5 }, mark);
    const label = `${d.label ? `${d.label} ` : ''}${c.fmt(d.elevation)} m`;
    const w = textWidth(label, 11, F);
    const t = text(c, Math.max(L + w / 2, Math.min(R - w / 2, px)), py - 14, label, mark, {
      anchor: 'middle',
      size: 11,
      weight: 600,
      fill: c.theme.strong,
    });
    t.setAttribute('paint-order', 'stroke');
    t.setAttribute('stroke', c.theme.surface);
    t.setAttribute('stroke-width', '3');
    appear(c, mark, 1100 + i * 100);
  });
  const [up, down] = climb(list);
  const length = list[list.length - 1].distance - list[0].distance;
  const sum = text(c, L, 14, '', back, { size: 12, weight: 700, fill: c.theme.strong });
  sum.textContent = `↑ ${c.fmt(Math.round(up))} m · ↓ ${c.fmt(Math.round(down))} m · ${c.fmt(Math.round(length * 10) / 10)} km`;
  // Reading along the route.
  const zone = svgEl(
    'rect',
    { x: L, y: T, width: Math.max(0, R - L), height: Math.max(0, B - T), fill: 'transparent' },
    g,
  );
  const cursor = svgEl('line', { y1: T, y2: B, stroke: c.theme.strong, 'stroke-dasharray': '3 3', opacity: 0 }, g);
  cursor.setAttribute('pointer-events', 'none');
  hover(
    c,
    zone,
    (mx, my) => {
      const k = (mx - L) / (R - L || 1);
      const at = list[0].distance + k * length;
      const i = Math.max(
        1,
        list.findIndex((d) => d.distance >= at),
      );
      const [a, b] = [list[i - 1], list[i] ?? list[i - 1]];
      const f = b.distance > a.distance ? (at - a.distance) / (b.distance - a.distance) : 0;
      const e = a.elevation + (b.elevation - a.elevation) * f;
      cursor.setAttribute('x1', String(x(at)));
      cursor.setAttribute('x2', String(x(at)));
      cursor.setAttribute('opacity', '0.6');
      c.tip(mx, my, `${c.fmt(Math.round(at * 10) / 10)} km`, [
        { color: slopeColor(grade(a, b)), name: '', value: `${c.fmt(Math.round(e))} m` },
        { name: 'slope', value: `${c.fmt(Math.round(grade(a, b) * 10) / 10)} %` },
      ]);
    },
    () => cursor.setAttribute('opacity', '0'),
  );
}

export const elevation: ChartDefinition<ElevationSpec> = {
  draw,
  describe: (s) => {
    const [up, down] = climb(s.data);
    const top = Math.max(...s.data.map((d) => d.elevation));
    return `${s.data.length} points, highest ${Number.isFinite(top) ? top : 0} m, ${Math.round(up)} m up, ${Math.round(down)} m down`;
  },
  table: (s) => [
    ['Distance', 'Elevation', 'Label'],
    ...s.data.map((d): Cell[] => [d.distance, d.elevation, d.label ?? '']),
  ],
};
