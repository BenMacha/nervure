import { gradient, isNum, text, type Ctx } from '../../../core/context.ts';
import { svgEl } from '../../../core/dom.ts';
import { areaPath, curvePath } from '../../../core/path.ts';
import type { Plan } from './plan.ts';

/** Lines, areas and bands of vertical charts. */
export function drawLines(c: Ctx, plan: Plan, marks: SVGGElement): void {
  const { s, n, H, domains, value, centre, inside, zero, drawable } = plan;
  if (H) return;
  s.series.forEach((x, k) => {
    if (x.kind === 'bar') return;
    const y = value[x.axis ?? 0];
    const top = x.data.map((v, i): [number, number] | null => (drawable(v, x.axis ?? 0) ? [centre(i), y(v)] : null));
    if (x.kind === 'band' || x.kind === 'area') {
      const floor = y(zero(domains[x.axis ?? 0]));
      const bottom =
        x.kind === 'band'
          ? (x.low ?? []).map((v, i): [number, number] | null => (isNum(v) ? [centre(i), y(v)] : null))
          : top.map((p): [number, number] | null => (p ? [p[0], floor] : null));
      const area = svgEl(
        'path',
        {
          d: areaPath(top, bottom, x.curve),
          fill: x.kind === 'area' ? gradient(c, x.color, x.opacity ?? 0.25, 0.02) : x.color,
          'fill-opacity': x.kind === 'band' ? (x.opacity ?? 0.2) : undefined,
        },
        marks,
      );
      if (c.anim) c.animate(area, [{ opacity: 0 }, { opacity: 1 }], 700, 250);
      if (x.kind === 'band') return;
    }
    const line = svgEl(
      'path',
      {
        d: curvePath(top, x.curve),
        fill: 'none',
        stroke: x.color,
        'stroke-width': x.width ?? 2,
        'stroke-linejoin': 'round',
        'stroke-linecap': 'round',
        'stroke-dasharray': x.dashed ? '6 4' : undefined,
        'stroke-opacity': x.dashed ? 0.6 : undefined,
        'data-series': x.name,
      },
      marks,
    );
    if (c.anim) {
      if (x.dashed) c.animate(line, [{ opacity: 0 }, { opacity: 1 }], 600, 200);
      else {
        line.setAttribute('pathLength', '1');
        c.animate(
          line,
          [
            { strokeDasharray: '1', strokeDashoffset: '1' },
            { strokeDasharray: '1', strokeDashoffset: '0' },
          ],
          1000,
          k * 80,
          'cubic-bezier(.65,0,.35,1)',
        );
      }
    }
    // An isolated point between two gaps has no segment: its dot is always drawn.
    top.forEach((p, i) => {
      const alone = p && !top[i - 1] && !top[i + 1];
      if (!p || (x.dots === false && !alone) || (x.dashed && !alone)) return;
      const dot = svgEl(
        'circle',
        { cx: p[0], cy: p[1], r: 4, fill: x.colors?.[i] ?? x.color, stroke: c.theme.halo, 'stroke-width': 2 },
        marks,
      );
      if (c.anim) c.animate(dot, [{ opacity: 0 }, { opacity: 1 }], 300, 400 + (i / Math.max(1, n)) * 600);
    });
    if (x.showLabel)
      top.forEach((p, i) => {
        if (p)
          text(
            c,
            inside(p[0], x.labels?.[i] ?? c.fmt(x.data[i]!, x.name)),
            p[1] - 9,
            x.labels?.[i] ?? c.fmt(x.data[i]!, x.name),
            marks,
            { anchor: 'middle', size: 11 },
          );
      });
  });
}
