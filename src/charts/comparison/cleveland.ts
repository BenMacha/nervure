import { isNum, legend, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { niceDomain } from '../../core/scale.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { ClevelandSpec } from '../../specs/comparison.ts';
import { appear, row, rowFrame, series, ticksAcross, tips } from '../shared.ts';

const rowsOf = (s: ClevelandSpec) => {
  const data = s.data.filter((d) => Number.isFinite(d.value));
  return s.sort === false ? data : [...data].sort((a, b) => b.value - a.value);
};

function draw(c: Ctx, s: ClevelandSpec): void {
  const data = rowsOf(s);
  const two = data.some((d) => isNum(d.before));
  const names = [s.valueName ?? 'Now', s.beforeName ?? 'Before'];
  const colors = names.map((n, i) => (i ? c.theme.muted : c.color(n, undefined, 0)));
  const bottom = two
    ? legend(
        c,
        names.map((name, i) => ({ name, color: colors[i] })),
      )
    : 0;
  const f = rowFrame(
    { ...c, h: Math.max(40, c.h - bottom) },
    data.map((d) => d.name),
    niceDomain(
      data.flatMap((d) => [d.value, d.before ?? d.value]),
      { count: ticksAcross(c) },
    ),
  );
  const g = series(c);
  const r = Math.max(2, Math.min(6, f.step * 0.3));
  data.forEach((d, i) => {
    const y = f.middle(i);
    const e = svgEl('g', { 'data-series': d.name }, g);
    // the dotted line across the row leads the eye from the name to its dot
    svgEl(
      'line',
      { x1: f.L, x2: f.R, y1: y, y2: y, stroke: c.theme.muted, 'stroke-opacity': 0.5, 'stroke-dasharray': '1 3' },
      e,
    );
    const rows = [row(c, colors[0], names[0], d.value)];
    const x = f.x(d.value);
    if (isNum(d.before)) {
      const b = f.x(d.before);
      svgEl('line', { x1: b, x2: x, y1: y, y2: y, stroke: colors[0], 'stroke-width': 2, 'stroke-opacity': 0.35 }, e);
      svgEl('circle', { cx: b, cy: y, r, fill: c.theme.surface, stroke: colors[1], 'stroke-width': 2 }, e);
      rows.push(row(c, colors[1], names[1], d.before));
    }
    const dot = svgEl(
      'circle',
      { cx: x, cy: y, r: r + 1, fill: colors[0], stroke: c.theme.halo, 'stroke-width': 1.5 },
      e,
    );
    appear(c, e, i * 50, 300);
    // the dot travels from where it was to where it is
    if (c.anim && isNum(d.before))
      c.animate(dot, [{ transform: `translateX(${f.x(d.before) - x}px)` }, { transform: 'none' }], 700, 200 + i * 50);
    tips(c, e, d.name, rows);
  });
}

export const cleveland: ChartDefinition<ClevelandSpec> = {
  draw,
  describe: (s) =>
    rowsOf(s)
      .map((d) => `${d.name} ${d.value}${isNum(d.before) ? ` (${d.before} before)` : ''}`)
      .join(', '),
  table: (s) => [
    ['Name', s.valueName ?? 'Now', s.beforeName ?? 'Before'],
    ...rowsOf(s).map((d) => [d.name, d.value, d.before ?? null]),
  ],
};
