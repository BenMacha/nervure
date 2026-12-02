import { clickable, isNum, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { Turn, WayfindingSpec } from '../../specs/places.ts';
import { scaled } from '../diagram/scaled.ts';
import { appear, series, tips } from '../shared.ts';
import { label } from './kit.ts';

// Turn signs, in a box of 24 around their centre.
const SIGNS: Record<Turn, string> = {
  start: 'M0-5A5 5 0 1 1 0 5A5 5 0 1 1 0-5ZM0-1V1',
  straight: 'M0 9V-8M-6-2L0-8L6-2',
  left: 'M4 9V0Q4-4 0-4H-8M-4-8L-8-4L-4 0',
  right: 'M-4 9V0Q-4-4 0-4H8M4-8L8-4L4 0',
  'slight-left': 'M3 9V2L-5-6M-5 0V-6H1',
  'slight-right': 'M-3 9V2L5-6M5 0V-6H-1',
  back: 'M5 9V-2A5 5 0 0 0-5-2V3M-9-1L-5 4L-1-1',
  'stairs-up': 'M-9 9H-4V4H1V-1H6V-6H10M-8-4L-2-10M-2-10H-6M-2-10V-6',
  'stairs-down': 'M-9 9H-4V4H1V-1H6V-6H10M-8-10L-2-4M-2-4H-6M-2-4V-8',
  lift: 'M-7-10H7V10H-7ZM-4-2L-2-5L0-2M0 2L2 5L4 2',
  arrive: 'M0 10Q-8 1-8-3A8 8 0 0 1 8-3Q8 1 0 10ZM0-6A3 3 0 1 0 0.01-6Z',
};
const metres = (s: WayfindingSpec) =>
  (s.steps ?? []).reduce((t, x) => t + (isNum(x.distance) ? Math.max(0, x.distance) : 0), 0);
const speedOf = (s: WayfindingSpec) => (isNum(s.speed) && s.speed > 0 ? s.speed : 80);
const minutes = (m: number, speed: number) => Math.max(1, Math.round(m / speed));

function draw(c0: Ctx, s: WayfindingSpec): void {
  const steps = s.steps ?? [];
  const n = steps.length;
  if (!n) return;
  const c = scaled(c0, 300, 40 + n * 38);
  const F = c.theme.font;
  const speed = speedOf(s);
  const now = isNum(s.current) ? s.current : -1;
  const accent = c.color('route', undefined, 5);
  const total = metres(s);
  const g = series(c);
  label(c, 14, 20, `${c.fmt(total)} m`, g, { size: 15, weight: 700, fill: c.theme.strong });
  label(c, c.w - 14, 20, `about ${minutes(total, speed)} min on foot`, g, {
    anchor: 'end',
    size: 12,
    fill: c.theme.muted,
  });
  const top = 34;
  const rowH = Math.min(56, (c.h - top - 4) / n);
  const r = Math.min(14, rowH * 0.36);
  const cx = 14 + r;
  svgEl(
    'path',
    {
      d: `M${cx} ${top + rowH / 2}V${top + (n - 0.5) * rowH}`,
      stroke: c.theme.grid,
      'stroke-width': 3,
      'stroke-dasharray': '1 6',
      'stroke-linecap': 'round',
    },
    g,
  );
  steps.forEach((st, i) => {
    const y = top + (i + 0.5) * rowH;
    const done = i < now;
    const here = i === now;
    const e = svgEl('g', { 'data-step': i }, g);
    if (here)
      svgEl(
        'rect',
        { x: 4, y: y - rowH / 2 + 2, width: c.w - 8, height: rowH - 4, rx: 8, fill: accent, 'fill-opacity': 0.12 },
        e,
      );
    const disc = here ? accent : done ? c.theme.grid : c.theme.strong;
    svgEl('circle', { cx, cy: y, r, fill: disc }, e);
    svgEl(
      'path',
      {
        d: SIGNS[st.turn] ?? SIGNS.straight,
        transform: `translate(${cx} ${y}) scale(${(r * 1.25) / 24})`,
        fill: 'none',
        stroke: done ? c.theme.muted : c.theme.surface,
        'stroke-width': 2.4,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      },
      e,
    );
    const right = isNum(st.distance) ? `${c.fmt(st.distance)} m` : '';
    const tx = cx + r + 10;
    const room = c.w - tx - (right ? 60 : 10);
    const two = !!st.landmark && rowH >= 30;
    label(c, tx, y + (two ? -2 : 4), fit(st.text, room, 12, F), e, {
      size: 12,
      weight: here ? 700 : 500,
      fill: done ? c.theme.muted : c.theme.strong,
    });
    if (two) label(c, tx, y + 12, fit(st.landmark!, room, 10, F), e, { size: 10, fill: c.theme.muted });
    if (right) label(c, c.w - 12, y + 4, right, e, { anchor: 'end', size: 11, fill: c.theme.muted });
    appear(c, e, i * 80, 300);
    tips(c, e, `${i + 1}. ${st.text}`, [
      ...(st.landmark ? [{ name: st.landmark }] : []),
      ...(isNum(st.distance)
        ? [
            { name: 'Distance', value: right },
            { name: 'Minutes', value: c.fmt(minutes(st.distance, speed)) },
          ]
        : []),
      ...(here ? [{ color: accent, name: 'You are here' }] : []),
    ]);
    if (s.onItemClick) clickable(e, st.text, () => s.onItemClick?.(String(i)));
  });
}

export const wayfinding: ChartDefinition<WayfindingSpec> = {
  draw,
  describe: (s) =>
    `${(s.steps ?? []).length} steps, ${metres(s)} m, about ${minutes(metres(s), speedOf(s))} min: ` +
    (s.steps ?? []).map((x) => x.text).join(', then '),
  table: (s) => [
    ['Step', 'Turn', 'Text', 'Landmark', 'Metres'],
    ...(s.steps ?? []).map((x, i): Cell[] => [
      i + 1,
      x.turn,
      x.text,
      x.landmark ?? '',
      isNum(x.distance) ? x.distance : null,
    ]),
  ],
};
