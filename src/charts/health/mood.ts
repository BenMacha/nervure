import { isNum, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { curvePath } from '../../core/path.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { MoodSpec } from '../../specs/health.ts';
import { appear, series, tips, trace } from '../shared.ts';
import { ALERT, clamp, face, FAIR, HIGH, names, OK, plot, WATCH } from './kit.ts';

const WORDS = ['Very bad', 'Bad', 'Okay', 'Good', 'Very good'];
const COLORS = [ALERT, HIGH, WATCH, FAIR, OK];
const levelOf = (m: number) => Math.round(clamp(m, 1, 5));

function draw(c: Ctx, s: MoodSpec): void {
  const list = s.data ?? [];
  if (!list.length) return;
  const word = (k: number) => s.labels?.[k - 1] ?? WORDS[k - 1];
  const p = plot(
    c,
    names(list.length),
    { min: 0.5, max: 5.5, ticks: [1, 2, 3, 4, 5] },
    { x: (i) => list[i]?.label ?? '', y: () => '', left: 30, xGrid: false },
  );
  // Faces in place of the numbers of the axis.
  const step = (p.B - p.T) / 5;
  for (let k = 1; k <= 5; k++)
    face(p.back, p.L - 14, p.y(k), Math.max(3, Math.min(8, step * 0.32)), (5 - k) / 4, COLORS[k - 1]);
  const g = series(c);
  const band = (p.R - p.L) / list.length;
  const pts = list.map((d, i): [number, number] | null => (isNum(d.mood) ? [p.x(i), p.y(clamp(d.mood, 1, 5))] : null));
  const line = svgEl(
    'path',
    { d: curvePath(pts, 'smooth'), fill: 'none', stroke: c.theme.muted, 'stroke-width': 2, 'stroke-opacity': 0.5 },
    g,
  );
  line.setAttribute('pointer-events', 'none');
  trace(c, line, 0, 1000);
  const r = Math.max(4, Math.min(band * 0.38, step * 0.42, 16));
  list.forEach((d, i) => {
    if (!isNum(d.mood)) return;
    const k = levelOf(d.mood);
    const e = face(g, pts[i]![0], pts[i]![1], r, (5 - d.mood) / 4, COLORS[k - 1]);
    e.setAttribute('data-series', word(k));
    if (c.anim) {
      e.style.transformOrigin = `${pts[i]![0]}px ${pts[i]![1]}px`;
      c.animate(e, [{ transform: 'scale(0)' }, { transform: 'none' }], 400, 150 + i * 60);
    } else appear(c, e);
    tips(c, e, d.label, [{ color: COLORS[k - 1], name: word(k) }, ...(d.note ? [{ name: d.note }] : [])]);
  });
}

export const mood: ChartDefinition<MoodSpec> = {
  draw,
  describe: (s) => {
    const m = (s.data ?? []).map((d) => d.mood).filter(isNum);
    return m.length
      ? `${m.length} days, mood on average ${WORDS[levelOf(m.reduce((a, b) => a + b, 0) / m.length) - 1].toLowerCase()}`
      : 'No mood';
  },
  table: (s) => [
    ['Day', 'Mood', 'Words', 'Note'],
    ...(s.data ?? []).map((d): Cell[] => [
      d.label,
      isNum(d.mood) ? d.mood : null,
      isNum(d.mood) ? WORDS[levelOf(d.mood) - 1] : '',
      d.note ?? '',
    ]),
  ],
};
