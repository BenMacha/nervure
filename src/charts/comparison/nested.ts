import { legend, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { categoryFrame, ticksFor } from '../../core/frame.ts';
import { barPath } from '../../core/path.ts';
import { niceDomain } from '../../core/scale.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { NestedSpec } from '../../specs/comparison.ts';
import { grow, percent, row, rowFrame, series, ticksAcross, tips } from '../shared.ts';

const ok = (d: NestedSpec['data'][number]) => Number.isFinite(d.value) && Number.isFinite(d.target);

function draw(c: Ctx, s: NestedSpec): void {
  const data = s.data.filter(ok);
  const names = [s.valueName ?? 'Actual', s.targetName ?? 'Target'];
  const color = c.color(names[0], s.color, 0);
  const bottom = legend(c, [
    { name: names[0], color },
    { name: names[1], color: c.theme.muted },
  ]);
  const inner = { ...c, h: Math.max(40, c.h - bottom) };
  const all = data.flatMap((d) => [d.value, d.target]);
  const H = !!s.horizontal;
  const domain = niceDomain(all, { zero: true, count: H ? ticksAcross(c) : ticksFor(inner) });
  const labels = data.map((d) => d.name);
  // a position along the values, the middle of each category, and the room of one category
  const f = H ? rowFrame(inner, labels, domain) : categoryFrame(inner, labels, domain);
  const at = 'x' in f ? f.x : f.y;
  const centre = 'x' in f ? f.middle : f.centre;
  const band = 'x' in f ? f.step : f.band;
  const zero = at(0);
  const g = series(c);
  data.forEach((d, i) => {
    const m = centre(i);
    const e = svgEl('g', { 'data-series': d.name }, g);
    const parts = [
      { v: d.target, w: band * 0.74, fill: c.theme.muted, opacity: 0.28 },
      { v: d.value, w: band * 0.34, fill: color, opacity: 1 },
    ];
    parts.forEach(({ v, w, fill, opacity }, k) => {
      const p = at(v);
      const len = Math.abs(p - zero);
      const side = v >= 0 ? (H ? 'right' : 'top') : H ? 'left' : 'bottom';
      const bar = svgEl(
        'path',
        {
          d: H
            ? barPath(Math.min(p, zero), m - w / 2, len, w, 3, side)
            : barPath(m - w / 2, Math.min(p, zero), w, len, 3, side),
          fill,
          'fill-opacity': opacity,
          'data-part': k ? undefined : 'target',
        },
        e,
      );
      grow(c, bar, H ? zero : 0, H ? 0 : zero, H ? 'X' : 'Y', i * 50 + k * 250, 600);
    });
    tips(c, e, d.name, [
      row(c, color, names[0], d.value),
      row(c, c.theme.muted, names[1], d.target),
      { name: 'Done', value: percent(c, d.value, d.target) },
    ]);
  });
}

export const nested: ChartDefinition<NestedSpec> = {
  draw,
  describe: (s) => s.data.map((d) => `${d.name} ${d.value} of ${d.target}`).join(', '),
  table: (s) => [
    ['Name', s.valueName ?? 'Actual', s.targetName ?? 'Target'],
    ...s.data.map((d) => [d.name, d.value, d.target]),
  ],
};
