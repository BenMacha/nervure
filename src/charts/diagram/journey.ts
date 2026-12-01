import { inkOn, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import { curvePath } from '../../core/path.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { JourneySpec } from '../../specs/diagram.ts';
import { appear, centred, grow, series, tips, trace } from '../shared.ts';
import { scaled } from './scaled.ts';

const MOOD = ['#d1495b', '#e9a23b', '#2a9d8f'];

/** Stages in columns, their touchpoints as cards, and the feeling of the customer as a curve of faces. */
function draw(c0: Ctx, s: JourneySpec): void {
  const n = s.stages.length;
  if (!n) return;
  const c = scaled(c0, n * 92, 260);
  const F = c.theme.font;
  const scores = s.stages.map((d) => (Number.isFinite(d.score) ? d.score : 0));
  const lo = s.min ?? Math.min(1, ...scores);
  const hi = Math.max(s.max ?? Math.max(5, ...scores), lo + 1);
  const w = c.w / n;
  const head = 30;
  const most = Math.max(0, ...s.stages.map((d) => d.touchpoints?.length ?? 0));
  const cardH = 22;
  const cards = Math.min(most, Math.max(0, Math.floor((c.h * 0.42 - head) / (cardH + 5))));
  const curveTop = head + 10 + cards * (cardH + 5) + 14;
  const curveBottom = c.h - 22;
  const y = (v: number) => curveBottom - ((Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo)) * (curveBottom - curveTop);
  const mood = (v: number) => MOOD[Math.max(0, Math.min(2, Math.floor(((v - lo) / (hi - lo)) * 3 - 1e-9)))];
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  svgEl(
    'line',
    { x1: 0, x2: c.w, y1: y((lo + hi) / 2), y2: y((lo + hi) / 2), stroke: c.theme.grid, 'stroke-dasharray': '4 4' },
    back,
  );
  const g = series(c);
  s.stages.forEach((d, i) => {
    const x = i * w;
    const color = c.color(d.name, undefined, i);
    const e = svgEl('g', { 'data-series': d.name }, g);
    if (i) svgEl('line', { x1: x, x2: x, y1: head + 4, y2: c.h, stroke: c.theme.grid }, back);
    svgEl(
      'path',
      {
        d: `M${x + 2} 2H${x + w - 10}L${x + w - 2} ${head / 2}L${x + w - 10} ${head - 2}H${x + 2}${i ? `L${x + 10} ${head / 2}` : ''}Z`,
        fill: color,
      },
      e,
    );
    centred(c, e, d.name, x + w / 2 + 2, head / 2, w - 24, { size: 12, weight: 700, fill: inkOn(color), lines: 1 });
    grow(c, e, x, head / 2, 'X', i * 110, 400);
    (d.touchpoints ?? []).slice(0, cards).forEach((t, j) => {
      const box = svgEl('g', { 'data-touchpoint': t }, g);
      const top = head + 10 + j * (cardH + 5);
      svgEl(
        'rect',
        {
          x: x + 6,
          y: top,
          width: Math.max(0, w - 12),
          height: cardH,
          rx: 6,
          fill: c.theme.surface,
          stroke: c.theme.grid,
        },
        box,
      );
      svgEl('circle', { cx: x + 14, cy: top + cardH / 2, r: 3, fill: color }, box);
      text(c, x + 22, top + cardH / 2 + 4, fit(t, w - 34, 11, F), box, { size: 11, fill: c.theme.label });
      appear(c, box, 300 + i * 110 + j * 60);
      tips(c, box, t, [{ color, name: '', value: d.name }]);
    });
    const more = (d.touchpoints?.length ?? 0) - cards;
    if (more > 0)
      text(c, x + w / 2, head + 10 + cards * (cardH + 5) + 6, `+${more}`, g, {
        anchor: 'middle',
        size: 10,
        fill: c.theme.muted,
      });
  });
  const points = scores.map((v, i): [number, number] => [(i + 0.5) * w, y(v)]);
  const line = svgEl(
    'path',
    { d: curvePath(points, 'smooth'), fill: 'none', stroke: c.theme.strong, 'stroke-width': 2, 'stroke-opacity': 0.55 },
    g,
  );
  trace(c, line, 500, 1000);
  points.forEach(([px, py], i) => {
    const p = { x: px, y: py };
    const v = scores[i];
    const color = mood(v);
    const r = Math.max(8, Math.min(14, w / 7));
    const face = svgEl('g', { 'data-score': v }, g);
    svgEl('circle', { cx: p.x, cy: p.y, r, fill: color, stroke: c.theme.halo, 'stroke-width': 2 }, face);
    svgEl('circle', { cx: p.x - r * 0.35, cy: p.y - r * 0.25, r: r * 0.11, fill: '#ffffff' }, face);
    svgEl('circle', { cx: p.x + r * 0.35, cy: p.y - r * 0.25, r: r * 0.11, fill: '#ffffff' }, face);
    // The mouth bends up with a good score, down with a bad one.
    const bend = ((v - lo) / (hi - lo) - 0.5) * r * 0.9;
    svgEl(
      'path',
      {
        d: `M${p.x - r * 0.42} ${p.y + r * 0.3}Q${p.x} ${p.y + r * 0.3 + bend} ${p.x + r * 0.42} ${p.y + r * 0.3}`,
        fill: 'none',
        stroke: '#ffffff',
        'stroke-width': Math.max(1.2, r * 0.13),
        'stroke-linecap': 'round',
      },
      face,
    );
    grow(c, face, p.x, p.y, '', 700 + i * 120, 400);
    const d = s.stages[i];
    tips(c, face, d.name, [{ color, name: d.note ?? '', value: c.fmt(v) }]);
    if (!d.note || w <= 70) return;
    const note = text(c, p.x, p.y + r + 14 > c.h - 2 ? p.y - r - 6 : p.y + r + 14, fit(d.note, w - 8, 10, F), g, {
      anchor: 'middle',
      size: 10,
      fill: c.theme.muted,
    });
    note.setAttribute('paint-order', 'stroke');
    note.setAttribute('stroke', c.theme.surface);
    note.setAttribute('stroke-width', '3');
  });
}

export const journey: ChartDefinition<JourneySpec> = {
  draw,
  describe: (s) => s.stages.map((d) => `${d.name}${Number.isFinite(d.score) ? ` ${d.score}` : ''}`).join(', '),
  table: (s) => [
    ['Stage', 'Score', 'Touchpoints', 'Note'],
    ...s.stages.map((d) => [
      d.name,
      Number.isFinite(d.score) ? d.score : null,
      (d.touchpoints ?? []).join('; '),
      d.note ?? '',
    ]),
  ],
};
