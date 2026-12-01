import { clickable, isNum, legend, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { PieMapSpec } from '../../specs/map.ts';
import { series, tips } from '../shared.ts';
import { mapFrame } from './frame.ts';

// Maps
const n = (v: number) => Math.round(v * 10) / 10;
const plus = (v: number | null | undefined) => (isNum(v) && v > 0 ? v : 0);
const valid = (s: PieMapSpec) => (s.places ?? []).filter((p) => isNum(p.lon) && isNum(p.lat));

/** One slice, from angle a to angle b, clockwise from the top. */
function slice(x: number, y: number, r: number, a: number, b: number): string {
  if (b - a >= Math.PI * 2 - 1e-6)
    return `M${n(x)} ${n(y - r)}A${n(r)} ${n(r)} 0 1 1 ${n(x)} ${n(y + r)}A${n(r)} ${n(r)} 0 1 1 ${n(x)} ${n(y - r)}Z`;
  const at = (t: number) => `${n(x + r * Math.sin(t))} ${n(y - r * Math.cos(t))}`;
  return `M${n(x)} ${n(y)}L${at(a)}A${n(r)} ${n(r)} 0 ${b - a > Math.PI ? 1 : 0} 1 ${at(b)}Z`;
}

function draw(c: Ctx, s: PieMapSpec): void {
  const names = s.names ?? [];
  const colors = names.map((name, i) => c.color(name, s.colors?.[i], i));
  const bottom =
    s.legend !== false
      ? legend(
          c,
          names.map((name, i) => ({ name, color: colors[i] })),
          true,
        )
      : 0;
  const places = valid(s);
  const m = mapFrame(
    c,
    s,
    bottom,
    places.map((p) => [p.lon, p.lat]),
  );
  const on = names.map((name) => !c.hidden.has(name));
  const sums = places.map((p) => names.reduce((t, _, i) => t + (on[i] ? plus(p.values?.[i]) : 0), 0));
  const most = Math.max(0, ...sums);
  const big = Math.max(8, Math.min(28, c.w / 26));
  const g = series(c);
  m.clip.appendChild(g);
  places
    .map((p, k) => ({ p, sum: sums[k], xy: m.at(p.lon, p.lat) }))
    .filter((d) => d.xy && d.sum > 0)
    .sort((a, b) => b.sum - a.sum)
    .forEach(({ p, sum, xy }, rank) => {
      const [x, y] = xy ?? [0, 0];
      const r = Math.max(4, big * Math.sqrt(sum / most));
      const e = svgEl('g', { 'data-part': 'pie', 'data-series': p.label }, g);
      let a = 0;
      names.forEach((_, i) => {
        const v = on[i] ? plus(p.values?.[i]) : 0;
        if (!v) return;
        const b = a + (v / sum) * Math.PI * 2;
        svgEl('path', { d: slice(x, y, r, a, b), fill: colors[i], stroke: c.theme.surface, 'stroke-width': 0.8 }, e);
        a = b;
      });
      if (c.anim) {
        e.style.transformOrigin = `${x}px ${y}px`;
        c.animate(e, [{ transform: 'scale(0) rotate(-90deg)' }, { transform: 'none' }], 600, Math.min(700, rank * 40));
      }
      tips(
        c,
        e,
        p.label,
        names.flatMap((name, i) =>
          on[i] && isNum(p.values?.[i]) ? [{ color: colors[i], name, value: c.fmt(p.values[i] ?? 0) }] : [],
        ),
      );
      if (s.onPointClick)
        clickable(e, p.label, () => {
          s.onPointClick?.(p);
        });
    });
  m.zoom();
}

export const piemap: ChartDefinition<PieMapSpec> = {
  draw,
  describe: (s) => {
    const list = valid(s)
      .map((p) => ({ p, sum: (p.values ?? []).reduce<number>((t, v) => t + plus(v), 0) }))
      .sort((a, b) => b.sum - a.sum);
    return `${list.length} pies of ${(s.names ?? []).join(', ')}${list.length ? `, the largest ${list[0].p.label} ${list[0].sum}` : ''}`;
  },
  table: (s) => [
    ['Name', ...(s.names ?? [])],
    ...valid(s).map((p): Cell[] => [p.label, ...(s.names ?? []).map((_, i) => p.values?.[i] ?? null)]),
  ],
};
