import { inkOn, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { IcicleSpec, SunburstNode } from '../../specs/flow.ts';
import { series, grow, tips, percent } from '../shared.ts';

const total = (n: SunburstNode): number =>
  n.children?.length ? n.children.reduce((t, k) => t + total(k), 0) : Math.max(0, n.value ?? 0);
const depth = (n: SunburstNode): number => 1 + Math.max(0, ...(n.children ?? []).map(depth));
const rows = (n: SunburstNode, path: string): Cell[][] => [
  [path + n.name, total(n)],
  ...(n.children ?? []).flatMap((k) => rows(k, `${path}${n.name} / `)),
];

function draw(c: Ctx, s: IcicleSpec): void {
  const all = s.data.reduce((t, n) => t + total(n), 0);
  if (!all) return;
  const levels = Math.max(...s.data.map(depth));
  const w = c.w / levels;
  const g = series(c);
  const block = (n: SunburstNode, level: number, y: number, color: string, path: string): number => {
    const v = total(n);
    const h = (v / all) * c.h;
    if (!v) return y;
    const fill = c.color(n.name, n.color ?? color, 0);
    const name = path ? `${path} / ${n.name}` : n.name;
    const e = svgEl(
      'rect',
      {
        x: level * w + 1,
        y: y + 1,
        width: w - 2,
        height: Math.max(0.5, h - 2),
        rx: 3,
        fill,
        'fill-opacity': Math.max(0.4, 1 - level * 0.2),
        'data-series': n.name,
        'data-level': level,
      },
      g,
    );
    grow(c, e, level * w, y, 'X', level * 180);
    tips(c, e, name, [{ color: fill, name: '', value: `${c.fmt(v)} (${percent(c, v, all)})` }]);
    if (h > 15 && w > 34)
      text(c, level * w + 8, y + Math.min(h / 2, 40) + 4, fit(n.name, w - 14, 11, c.theme.font), g, {
        size: 11,
        fill: level ? c.theme.strong : inkOn(fill),
      }).setAttribute('pointer-events', 'none');
    let at = y;
    for (const kid of n.children ?? []) at = block(kid, level + 1, at, n.color ?? fill, name);
    return y + h;
  };
  let y = 0;
  s.data.forEach((n, i) => {
    y = block(n, 0, y, c.color(n.name, n.color, i), '');
  });
}

export const icicle: ChartDefinition<IcicleSpec> = {
  draw,
  describe: (s) => s.data.map((n) => `${n.name} ${total(n)}`).join(', '),
  table: (s) => [['Path', 'Value'], ...s.data.flatMap((n) => rows(n, ''))],
};
