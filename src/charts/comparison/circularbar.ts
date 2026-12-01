import { text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import { polar, ringPath } from '../../core/path.ts';
import { niceDomain } from '../../core/scale.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { CircularBarSpec } from '../../specs/comparison.ts';
import { centred, grow, row, series, tips } from '../shared.ts';

function draw(c: Ctx, s: CircularBarSpec): void {
  const F = c.theme.font;
  const base = c.color('circularbar', s.color, 0);
  const data = s.data
    .filter((d) => Number.isFinite(d.value))
    .map((d, i) => ({ ...d, color: c.color(d.name, d.color ?? base, i) }));
  if (s.sort) data.sort((a, b) => b.value - a.value);
  const n = data.length;
  if (!n) return;
  const cx = c.w / 2;
  const cy = c.h / 2;
  const half = Math.min(cx, cy);
  const room = Math.min(half * 0.4, 8 + Math.max(0, ...data.map((d) => textWidth(d.name, 11, F))));
  const r = Math.max(16, half - room - 4);
  const hole = r * Math.max(0, Math.min(0.9, s.inner ?? 0.3));
  const domain = niceDomain(
    data.map((d) => d.value),
    { zero: true, count: 3 },
  );
  const at = (v: number) => hole + ((r - hole) * Math.max(0, v)) / (domain.max || 1);
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  domain.ticks.forEach((t) => {
    svgEl('circle', { cx, cy, r: at(t), fill: 'none', stroke: c.theme.grid }, back);
  });
  const g = series(c);
  const step = (Math.PI * 2) / n;
  const gap = Math.min(step * 0.25, 0.08);
  data.forEach((d, i) => {
    const a = i * step;
    const e = svgEl(
      'path',
      { d: ringPath(cx, cy, hole, at(d.value), a + gap, a + step - gap), fill: d.color, 'data-series': d.name },
      g,
    );
    grow(c, e, cx, cy, '', i * 40, 600);
    tips(c, e, d.name, [row(c, d.color, '', d.value)]);
    // names follow their bar outwards, upright on both halves
    const mid = a + step / 2;
    if (step * (r + 8) < 9) return;
    const [x, y] = polar(cx, cy, at(d.value) + 6, mid);
    const left = mid > Math.PI;
    const deg = (mid * 180) / Math.PI - 90 + (left ? 180 : 0);
    const t = text(c, 0, 0, fit(d.name, Math.max(0, r + room - at(d.value) - 6), 11, F), g, {
      anchor: left ? 'end' : 'start',
      size: 11,
    });
    t.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${deg.toFixed(1)}) translate(0 4)`);
    t.setAttribute('pointer-events', 'none');
  });
  if (s.center && hole > 24) centred(c, g, s.center, cx, cy, hole * 1.6, { weight: 700, fill: c.theme.strong });
}

export const circularbar: ChartDefinition<CircularBarSpec> = {
  draw,
  describe: (s) => s.data.map((d) => `${d.name} ${d.value}`).join(', '),
  table: (s) => [['Name', 'Value'], ...s.data.map((d) => [d.name, d.value])],
};
