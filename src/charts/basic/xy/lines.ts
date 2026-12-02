import { gradient, isNum, text, type Ctx } from '../../../core/context.ts';
import { nextId, svgEl } from '../../../core/dom.ts';
import { marker } from '../../../core/marker.ts';
import { areaPath, curvePath } from '../../../core/path.ts';
import type { Segment, Series } from '../../../types.ts';
import type { Plan } from './plan.ts';

type P = [number, number] | null;
/** One way of drawing a series: the whole of it, or a segment, kept to its stretch by a clip. */
interface Piece {
  clip?: string;
  segment?: Segment;
}

/** Clip of the stretches between these x positions. */
function clipOf(c: Ctx, spans: [number, number][]): string {
  const id = nextId();
  const defs = c.svg.querySelector('defs') ?? svgEl('defs', {}, c.svg);
  const clip = svgEl('clipPath', { id }, defs);
  for (const [a, b] of spans) svgEl('rect', { x: a, y: -c.h, width: Math.max(0, b - a), height: c.h * 3 }, clip);
  return `url(#${id})`;
}

/** The whole series, then each of its segments, each one with the stretch it covers. */
function piecesOf(c: Ctx, plan: Plan, x: Series): Piece[] {
  const { n, centre, wholeIndex } = plan;
  const list = (x.segments ?? []).filter((g) => Number.isFinite(g.from));
  if (!list.length || !n) return [{}];
  const first = wholeIndex(0);
  const last = wholeIndex(n - 1);
  /** Where a point of the whole series falls, between the drawn ones. */
  const at = (w: number): number => {
    if (w <= first) return 0;
    if (w >= last) return c.w;
    let i = 0;
    while (i < n - 2 && wholeIndex(i + 1) <= w) i++;
    const [a, b] = [wholeIndex(i), wholeIndex(i + 1)];
    return centre(i) + ((w - a) / (b - a || 1)) * (centre(i + 1) - centre(i));
  };
  const spans = list
    .map((g): [number, number, Segment] => [at(g.from), at(g.to ?? Infinity), g])
    .filter(([a, b]) => b > a);
  const gaps: [number, number][] = [];
  let from = 0;
  for (const [a, b] of [...spans].sort((p, q) => p[0] - q[0])) {
    if (a > from) gaps.push([from, a]);
    from = Math.max(from, b);
  }
  if (from < c.w) gaps.push([from, c.w]);
  return [
    ...(gaps.length ? [{ clip: clipOf(c, gaps) }] : []),
    ...spans.map(([a, b, segment]) => ({ clip: clipOf(c, [[a, b]]), segment })),
  ];
}

/** Lines, areas and bands of vertical charts. */
export function drawLines(c: Ctx, plan: Plan, marks: SVGGElement): void {
  const { s, n, H, L, domains, value, centre, inside, zero, drawable, segmentAt } = plan;
  if (H) return;
  const mode = c.anim && c.motion?.effect !== 'fade' ? c.motion?.line : undefined;
  const moving = c.anim && mode !== 'grow' && mode !== 'draw';
  s.series.forEach((x, k) => {
    if (x.kind === 'bar') return;
    const axis = x.axis ?? 0;
    const y = value[axis];
    const gaps = x.gaps ?? 'break';
    const valueAt = (v: number | null | undefined) => (gaps === 'zero' && !isNum(v) ? 0 : v);
    const top = x.data.map((v, i): P => {
      const w = valueAt(v);
      return drawable(w, axis) ? [centre(i), y(w)] : null;
    });
    const floor = y(zero(domains[axis]));
    const bottom =
      x.kind === 'band'
        ? top.map((_, i): P => {
            const v = valueAt(x.low?.[i]);
            return isNum(v) ? [centre(i), y(v)] : null;
          })
        : top.map((p): P => (p ? [p[0], floor] : null));
    // `join`: the points on each side of a gap are linked
    const kept = top.flatMap((p, i) => (p && (x.kind !== 'band' || bottom[i]) ? [i] : []));
    const joined = (a: P[]) => (gaps === 'join' ? kept.map((i) => a[i]) : a);
    const host = mode === 'grow' || mode === 'draw' ? svgEl('g', { 'data-part': 'entrance' }, marks) : marks;
    const pieces = piecesOf(c, plan, x);
    const colorOf = (g?: Segment) => g?.color ?? x.color;

    if (x.kind === 'band' || x.kind === 'area')
      pieces.forEach(({ clip, segment: g }) => {
        const area = svgEl(
          'path',
          {
            d: areaPath(joined(top), joined(bottom), x.curve),
            fill:
              x.kind === 'area' ? gradient(c, colorOf(g), (x.opacity ?? 0.25) * (g?.opacity ?? 1), 0.02) : colorOf(g),
            'fill-opacity': x.kind === 'band' ? (x.opacity ?? 0.2) * (g?.opacity ?? 1) : undefined,
            'clip-path': clip,
            'data-segment': g ? String(g.from) : undefined,
          },
          host,
        );
        if (moving) c.animate(area, [{ opacity: 0 }, { opacity: 1 }], 700, 250);
      });
    if (x.kind !== 'band') {
      pieces.forEach(({ clip, segment: g }) => {
        const dashed = g?.dashed ?? x.dashed;
        const line = svgEl(
          'path',
          {
            d: curvePath(joined(top), x.curve),
            fill: 'none',
            stroke: colorOf(g),
            'stroke-width': x.width ?? 2,
            'stroke-linejoin': 'round',
            'stroke-linecap': 'round',
            'stroke-dasharray': dashed ? '6 4' : undefined,
            'stroke-opacity': g?.opacity ?? (dashed ? 0.6 : undefined),
            'clip-path': clip,
            'data-series': g ? undefined : x.name,
            'data-segment': g ? String(g.from) : undefined,
          },
          host,
        );
        if (!moving) return;
        if (dashed) c.animate(line, [{ opacity: 0 }, { opacity: 1 }], 600, 200);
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
      });
      // An isolated point between two gaps has no segment: its dot is always drawn.
      const style = typeof x.dots === 'object' ? x.dots : {};
      const size = isNum(style.size) ? Math.max(1, Math.min(20, style.size)) : 4;
      top.forEach((p, i) => {
        const g = segmentAt(x, i);
        const alone = p && (gaps === 'join' ? kept.length === 1 : !top[i - 1] && !top[i + 1]);
        if (!p || !isNum(x.data[i]) || (x.dots === false && !alone) || ((g?.dashed ?? x.dashed) && !alone)) return;
        const dot = marker(
          style.shape,
          p[0],
          p[1],
          size,
          { fill: x.colors?.[i] ?? colorOf(g), stroke: c.theme.halo, 'stroke-width': 2 },
          host,
        );
        if (moving) c.animate(dot, [{ opacity: 0 }, { opacity: 1 }], 300, 400 + (i / Math.max(1, n)) * 600);
      });
    }
    if (x.showLabel && x.kind !== 'band')
      top.forEach((p, i) => {
        const v = x.data[i];
        if (p && isNum(v))
          text(c, inside(p[0], x.labels?.[i] ?? c.fmt(v, x.name)), p[1] - 9, x.labels?.[i] ?? c.fmt(v, x.name), host, {
            anchor: 'middle',
            size: 11,
          });
      });
    if (host === marks) return;
    if (mode === 'grow') {
      host.style.transformOrigin = `0px ${floor}px`;
      c.animate(host, [{ transform: 'scaleY(0)' }, { transform: 'none' }], 900, k * 80);
    } else {
      // `draw`: a window opens from left to right at an even pace, over the lines, the areas and the points
      const pane = svgEl('rect', { x: 0, y: -c.h, width: c.w, height: c.h * 3 }, host);
      const id = nextId();
      const defs = c.svg.querySelector('defs') ?? svgEl('defs', {}, c.svg);
      svgEl('clipPath', { id }, defs).appendChild(pane);
      host.setAttribute('clip-path', `url(#${id})`);
      c.animate(pane, [{ transform: `translateX(${L - c.w}px)` }, { transform: 'none' }], 1400, 0, 'linear');
    }
  });
}
