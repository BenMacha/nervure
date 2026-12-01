import { isNum, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { BarRaceSpec } from '../../specs/domain.ts';
import { series, tips, row } from '../shared.ts';
import { avatar } from './avatar.ts';

function draw(c: Ctx, s: BarRaceSpec): void {
  const n = s.steps.length;
  if (!n || !s.series.length) return;
  const top = Math.max(1, Math.min(s.top ?? 10, s.series.length));
  const F = c.theme.font;
  const L = 12 + Math.min(c.w * 0.32, Math.max(0, ...s.series.map((x) => textWidth(x.name, 12, F))));
  const pictures = s.series.some((x) => x.image);
  const R =
    c.w - 14 - Math.max(0, ...s.series.flatMap((x) => x.values.filter(isNum).map((v) => textWidth(c.fmt(v), 12, F))));
  const T = 6;
  const step = (c.h - T - 6) / top;
  const h = step * 0.74;
  const W = Math.max(10, R - L);
  const g = series(c);
  // A whole number is a step; between two steps, values and ranks are in between.
  const at = (x: (typeof s.series)[number], t: number): number => {
    const i = Math.min(n - 1, Math.floor(t));
    const a = x.values[i] ?? 0;
    const b = x.values[Math.min(n - 1, i + 1)] ?? a;
    return a + (b - a) * (t - i);
  };
  const ranksAt = (i: number) =>
    new Map([...s.series].sort((a, b) => (b.values[i] ?? 0) - (a.values[i] ?? 0)).map((x, k) => [x.name, k]));
  const ranks = s.steps.map((_, i) => ranksAt(i));
  const smooth = (t: number) => t * t * (3 - 2 * t);
  const rows = s.series.map((x, i) => {
    const color = c.color(x.name, x.color, i);
    const e = svgEl('g', { 'data-series': x.name }, g);
    const bar = svgEl('rect', { x: L, y: -h / 2, height: h, width: 0, rx: 3, fill: color }, e);
    text(c, L - 8, 4, fit(x.name, L - 10, 12, F), e, { anchor: 'end' });
    const value = text(c, 0, 4, '', e, { weight: 700, fill: c.theme.strong });
    const face = pictures ? svgEl('g', {}, e) : null;
    if (face) avatar(c, face, 0, 0, Math.max(4, h * 0.46), { name: x.name, image: x.image, color });
    return { x, e, bar, value, face };
  });
  const title = text(c, c.w - 6, c.h - 10, '', g, {
    anchor: 'end',
    size: Math.max(16, Math.min(56, c.h * 0.17)),
    weight: 700,
    fill: c.theme.muted,
  });
  title.setAttribute('fill-opacity', '0.5');
  const paint = (t: number): void => {
    const i = Math.min(n - 1, Math.floor(t));
    const f = smooth(t - i);
    const most = Math.max(1e-9, ...s.series.map((x) => at(x, t)));
    rows.forEach(({ x, e, bar, value, face }) => {
      const a = ranks[i].get(x.name) ?? 0;
      const b = ranks[Math.min(n - 1, i + 1)].get(x.name) ?? a;
      const rank = a + (b - a) * f;
      const v = at(x, t);
      const w = Math.max(0, (Math.max(0, v) / most) * W);
      e.setAttribute('transform', `translate(0 ${(T + (rank + 0.5) * step).toFixed(1)})`);
      e.setAttribute('opacity', Math.max(0, Math.min(1, top - rank)).toFixed(2));
      e.setAttribute('visibility', rank > top ? 'hidden' : 'visible');
      bar.setAttribute('width', w.toFixed(1));
      value.setAttribute('x', (L + w + 6).toFixed(1));
      value.textContent = c.fmt(Number.isInteger(t) ? v : Math.round(v));
      face?.setAttribute('transform', `translate(${(L + w - h * 0.5).toFixed(1)} 0)`);
    });
    title.textContent = s.steps[Math.round(t)];
  };
  // Counting from the first step to the last one is the race; its end is always exact.
  c.count(
    0,
    n - 1,
    (t) => {
      paint(Math.max(0, Math.min(n - 1, t)));
    },
    { duration: (s.pace ?? 900) * Math.max(1, n - 1), linear: true },
  );
  rows.forEach(({ x, e }) => {
    tips(
      c,
      e,
      x.name,
      s.steps.slice(-6).map((k, j) => row(c, undefined, k, x.values[Math.max(0, n - 6) + j] ?? 0)),
    );
  });
}

export const barrace: ChartDefinition<BarRaceSpec> = {
  draw,
  describe: (s) =>
    `${s.steps[0] ?? ''} to ${s.steps.at(-1) ?? ''}: ${[...s.series]
      .sort((a, b) => (b.values.at(-1) ?? 0) - (a.values.at(-1) ?? 0))
      .slice(0, s.top ?? 10)
      .map((x) => `${x.name} ${x.values.at(-1) ?? 0}`)
      .join(', ')}`,
  table: (s) => [
    ['', ...s.series.map((x) => x.name)],
    ...s.steps.map((k, i): Cell[] => [k, ...s.series.map((x) => x.values[i] ?? null)]),
  ],
};
