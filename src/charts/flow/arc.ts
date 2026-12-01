import { text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { ArcSpec } from '../../specs/flow.ts';
import { series, trace, tips, row } from '../shared.ts';

function draw(c: Ctx, s: ArcSpec): void {
  const names = [...new Set(s.links.flatMap((l) => [l.source, l.target]))];
  const n = names.length;
  if (!n) return;
  const colors = new Map(names.map((name, i) => [name, c.color(name, s.colors?.[name], i)]));
  const most = Math.max(1, ...s.links.map((l) => l.value));
  const base = c.h - 34;
  const x = (name: string) => (n === 1 ? c.w / 2 : 24 + ((c.w - 48) * names.indexOf(name)) / (n - 1));
  const g = series(c);
  s.links.forEach((l, i) => {
    const a = x(l.source);
    const b = x(l.target);
    const r = Math.abs(b - a) / 2;
    if (!r) return;
    const tall = Math.min(r, base - 8);
    const e = svgEl(
      'path',
      {
        d: `M${a} ${base}A${r} ${tall} 0 0 ${a < b ? 1 : 0} ${b} ${base}`,
        fill: 'none',
        stroke: colors.get(l.source),
        'stroke-opacity': 0.55,
        'stroke-width': 1 + (l.value / most) * 9,
        'data-series': l.source,
      },
      g,
    );
    trace(c, e, i * 50);
    tips(c, e, `${l.source} \u2192 ${l.target}`, [row(c, colors.get(l.source), '', l.value)]);
  });
  names.forEach((name) => {
    svgEl(
      'circle',
      { cx: x(name), cy: base, r: 6, fill: colors.get(name), stroke: c.theme.halo, 'stroke-width': 1.5 },
      g,
    );
    text(c, x(name), base + 22, fit(name, (c.w - 48) / Math.max(1, n - 1) - 4, 11, c.theme.font), g, {
      anchor: 'middle',
      size: 11,
    });
  });
}

export const arc: ChartDefinition<ArcSpec> = {
  draw,
  describe: (s) => s.links.map((l) => `${l.source} to ${l.target} ${l.value ?? ''}`.trim()).join(', '),
  table: (s) => [['Source', 'Target', 'Value'], ...s.links.map((l) => [l.source, l.target, l.value ?? null])],
};
