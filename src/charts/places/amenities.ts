import { isNum, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import { polar } from '../../core/path.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { AmenitiesSpec } from '../../specs/places.ts';
import { scaled } from '../diagram/scaled.ts';
import { appear, grow, series, tips } from '../shared.ts';
import { clamp, icon, label } from './kit.ts';

const TURN = Math.PI * 2;
const list = (s: AmenitiesSpec) =>
  (s.data ?? []).filter((d) => isNum(d.score)).map((d) => ({ ...d, score: clamp(d.score, 0, 10) }));
const mean = (s: AmenitiesSpec) => {
  const l = list(s);
  return l.length ? l.reduce((t, d) => t + d.score, 0) / l.length : 0;
};
const one = (c: Ctx, v: number) => new Intl.NumberFormat(c.locale, { maximumFractionDigits: 1 }).format(v);

function draw(c0: Ctx, s: AmenitiesSpec): void {
  const data = list(s);
  if (!data.length) return;
  const c = scaled(c0, 400, 320);
  const cx = c.w / 2;
  const cy = c.h / 2;
  const R = Math.max(30, Math.min(c.w / 2 - 92, c.h / 2 - 60));
  const r0 = R * 0.3;
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  for (const k of [5, 10])
    svgEl(
      'circle',
      { cx, cy, r: r0 + ((R - r0) * k) / 10, fill: 'none', stroke: c.theme.grid, 'stroke-dasharray': '3 4' },
      back,
    );
  const g = series(c);
  const slot = TURN / data.length;
  const half = Math.min(slot * 0.42, 0.7);
  data.forEach((d, i) => {
    const a = i * slot;
    const color = c.color(d.name, d.color, i);
    const rt = r0 + ((R - r0) * d.score) / 10;
    const e = svgEl('g', { 'data-series': d.name }, g);
    if (rt > r0 + 1) {
      const p = (r: number, da: number) =>
        polar(cx, cy, r, a + da)
          .map((v) => Math.round(v * 10) / 10)
          .join(' ');
      const len = rt - r0;
      const petal = svgEl(
        'path',
        {
          d: `M${p(r0 * 0.85, 0)}C${p(r0 + len * 0.3, -half)} ${p(r0 + len * 0.9, -half * 0.6)} ${p(rt, 0)}C${p(r0 + len * 0.9, half * 0.6)} ${p(r0 + len * 0.3, half)} ${p(r0 * 0.85, 0)}Z`,
          fill: color,
          'fill-opacity': 0.8,
          stroke: c.theme.surface,
          'stroke-width': 1.5,
        },
        e,
      );
      grow(c, petal, cx, cy, '', i * 90, 600);
    }
    // Icon in a ring at the end of the scale, then the name and the walk.
    const [ix, iy] = polar(cx, cy, R + 14, a);
    svgEl('circle', { cx: ix, cy: iy, r: 12, fill: color }, e);
    icon(e, d.icon ?? 'school', ix, iy, 15, '#ffffff');
    const [lx, ly] = polar(cx, cy, R + 32, a);
    const sin = Math.sin(a);
    const anchor = sin > 0.3 ? 'start' : sin < -0.3 ? 'end' : 'middle';
    const cos = Math.cos(a);
    const y = ly + (cos > 0.5 ? -10 : cos < -0.5 ? 10 : 0);
    label(c, lx, y, fit(d.name, 90, 12, c.theme.font), e, { anchor, size: 12, weight: 700, fill: c.theme.strong });
    label(c, lx, y + 14, `${one(c, d.score)}${isNum(d.minutes) ? ` · ${d.minutes} min` : ''}`, e, {
      anchor,
      size: 11,
      fill: c.theme.muted,
    });
    appear(c, e, i * 90, 300);
    tips(c, e, d.name, [
      { color, name: 'Score', value: `${one(c, d.score)} / 10` },
      ...(isNum(d.minutes) ? [{ name: 'Nearest on foot', value: `${d.minutes} min` }] : []),
    ]);
  });
  svgEl('circle', { cx, cy, r: r0 * 0.85, fill: c.theme.surface, stroke: c.theme.grid }, g);
  const score = text(c, cx, cy + 4, one(c, mean(s)), g, {
    anchor: 'middle',
    size: Math.min(22, r0 * 0.6),
    weight: 800,
    fill: c.theme.strong,
  });
  score.setAttribute('pointer-events', 'none');
  c.count(0, mean(s), (v) => {
    score.textContent = one(c, v);
  });
  label(c, cx, cy + 16, 'out of 10', g, { anchor: 'middle', size: 9, fill: c.theme.muted });
  if (s.name)
    text(c, 4, 15, fit(s.name, c.w / 2 - 70, 13, c.theme.font), c.svg, { size: 13, weight: 700, fill: c.theme.strong });
}

export const amenities: ChartDefinition<AmenitiesSpec> = {
  draw,
  describe: (s) =>
    list(s).length
      ? `${s.name ? `${s.name}: ` : ''}score ${Math.round(mean(s) * 10) / 10} out of 10; ${list(s)
          .map((d) => `${d.name} ${d.score}${isNum(d.minutes) ? `, ${d.minutes} min` : ''}`)
          .join('; ')}`
      : 'Neighbourhood score, no data',
  table: (s) => [
    ['Place', 'Score', 'Minutes on foot'],
    ...list(s).map((d) => [d.name, d.score, isNum(d.minutes) ? d.minutes : null]),
  ],
};
