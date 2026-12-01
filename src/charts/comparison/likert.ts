import { inkOn, legend, text, type Ctx } from '../../core/context.ts';
import { svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { LikertSpec } from '../../specs/comparison.ts';
import { series, grow, tips, rowFrame } from '../shared.ts';

const SCALE = ['#b5364a', '#e08b97', '#c9c5be', '#7fc4b9', '#22796f'];

function draw(c: Ctx, s: LikertSpec): void {
  const n = s.answers.length;
  const pick = (i: number) => s.colors?.[i] ?? SCALE[n === 1 ? 2 : Math.round((i * (SCALE.length - 1)) / (n - 1))];
  const colors = s.answers.map((a, i) => c.color(a, pick(i), i));
  const bottom = legend(
    c,
    s.answers.map((name, i) => ({ name, color: colors[i] })),
  );
  const inner = { ...c, h: Math.max(20, c.h - bottom) };
  const shares = s.data.map((d) => {
    const t = d.values.reduce((a, v) => a + Math.max(0, v), 0) || 1;
    return s.answers.map((_, i) => Math.max(0, d.values[i] ?? 0) / t);
  });
  // The middle answer, when there is one, is cut in two by the axis.
  const before = (p: number[]) => p.reduce((t, v, i) => t + (i < (n - 1) / 2 ? v : i === (n - 1) / 2 ? v / 2 : 0), 0);
  const left = Math.max(...shares.map(before), 0.01);
  const right = Math.max(...shares.map((p) => 1 - before(p)), 0.01);
  const f = rowFrame(
    inner,
    s.data.map((d) => d.name),
    { min: -left, max: right, ticks: [] },
    { axis: false },
  );
  const g = series(c);
  const h = f.step * 0.66;
  s.data.forEach((d, k) => {
    let at = -before(shares[k]);
    const e = svgEl('g', { 'data-series': d.name }, g);
    shares[k].forEach((v, i) => {
      const x = f.x(at);
      const w = f.x(at + v) - x;
      at += v;
      if (w <= 0) return;
      const b = svgEl(
        'rect',
        { x, y: f.middle(k) - h / 2, width: w, height: h, fill: colors[i], stroke: c.theme.halo },
        e,
      );
      const label = `${Math.round(v * 100)} %`;
      if (w > textWidth(label, 11, c.theme.font) + 6)
        text(c, x + w / 2, f.middle(k) + 4, label, e, {
          anchor: 'middle',
          size: 11,
          fill: inkOn(colors[i]),
        }).setAttribute('pointer-events', 'none');
      tips(c, b, d.name, [{ color: colors[i], name: s.answers[i], value: `${c.fmt(d.values[i] ?? 0)} (${label})` }]);
    });
    grow(c, e, f.x(0), 0, 'X', k * 70);
  });
  svgEl('line', { x1: f.x(0), x2: f.x(0), y1: f.T, y2: f.B, stroke: c.theme.strong, 'stroke-opacity': 0.5 }, g);
}

export const likert: ChartDefinition<LikertSpec> = {
  draw,
  describe: (s) => s.data.map((d) => d.name).join(', '),
  table: (s) => [['', ...s.answers], ...s.data.map((d) => [d.name, ...s.answers.map((_, i) => d.values[i] ?? null)])],
};
