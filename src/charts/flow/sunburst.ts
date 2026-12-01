import { hover, inkOn, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import { polar, ringPath } from '../../core/path.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { SunburstNode, SunburstSpec } from '../../specs/flow.ts';
import { series } from '../shared.ts';

const total = (n: SunburstNode): number =>
  n.children?.length ? n.children.reduce((t, k) => t + total(k), 0) : Math.max(0, n.value ?? 0);
const depth = (n: SunburstNode): number => 1 + Math.max(0, ...(n.children ?? []).map(depth));
const rows = (n: SunburstNode, path: string): [string, number][] => [
  [path + n.name, total(n)],
  ...(n.children ?? []).flatMap((k) => rows(k, `${path}${n.name} / `)),
];

function draw(c: Ctx, s: SunburstSpec): void {
  const all = s.data.reduce((t, n) => t + total(n), 0);
  if (!all) return;
  const g = series(c);
  const cx = c.w / 2;
  const cy = c.h / 2;
  const r = Math.max(20, Math.min(cx, cy) - 6);
  const levels = Math.max(...s.data.map(depth));
  const hole = r * 0.28;
  const ring = (r - hole) / levels;
  const slice = (n: SunburstNode, level: number, from: number, color: string, path: string): number => {
    const value = total(n);
    const to = from + (value / all) * Math.PI * 2;
    if (!value) return from;
    const r0 = hole + level * ring;
    const name = path ? `${path} / ${n.name}` : n.name;
    const fill = c.color(n.name, n.color ?? color, 0);
    const e = svgEl(
      'path',
      {
        d: ringPath(cx, cy, r0, r0 + ring, from, to),
        fill,
        'fill-opacity': Math.max(0.35, 1 - level * 0.22),
        stroke: c.theme.halo,
        'stroke-width': 1.5,
        'data-series': n.name,
        'data-level': level,
      },
      g,
    );
    if (c.anim) {
      e.style.transformOrigin = `${cx}px ${cy}px`;
      c.animate(
        e,
        [
          { opacity: 0, transform: 'scale(.8)' },
          { opacity: 1, transform: 'none' },
        ],
        500,
        level * 160,
      );
    }
    hover(
      c,
      e,
      (x, y) => {
        e.setAttribute('opacity', '0.8');
        c.tip(x, y, name, [
          { color: fill, name: '', value: `${c.fmt(value)} (${c.fmt(Math.round((value / all) * 1000) / 10)} %)` },
        ]);
      },
      () => {
        e.removeAttribute('opacity');
      },
    );
    const mid = (from + to) / 2;
    const room = (to - from) * (r0 + ring / 2);
    const label = fit(n.name, Math.min(room, ring * 1.4) - 6, 10, c.theme.font);
    if (room > 26 && (label === n.name || label.length > 3) && textWidth(label, 10, c.theme.font) < room) {
      const [x, y] = polar(cx, cy, r0 + ring / 2, mid);
      text(c, x, y + 3, label, g, {
        anchor: 'middle',
        size: 10,
        fill: level === 0 ? inkOn(fill) : c.theme.strong,
      }).setAttribute('pointer-events', 'none');
    }
    let at = from;
    for (const kid of n.children ?? []) at = slice(kid, level + 1, at, n.color ?? fill, name);
    return to;
  };
  let at = 0;
  s.data.forEach((n, i) => {
    at = slice(n, 0, at, c.color(n.name, n.color, i), '');
  });
  if (s.center)
    text(c, cx, cy + 6, fit(s.center, hole * 1.7, 17, c.theme.font), g, {
      anchor: 'middle',
      size: 17,
      weight: 700,
      fill: c.theme.strong,
    });
}

export const sunburst: ChartDefinition<SunburstSpec> = {
  draw,
  describe: (s) => s.data.map((n) => `${n.name} ${total(n)}`).join(', '),
  table: (s) => [['Path', 'Value'], ...s.data.flatMap((n) => rows(n, ''))],
};
