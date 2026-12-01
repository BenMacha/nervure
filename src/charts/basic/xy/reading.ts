import { hover, isNum, type Ctx, type Row } from '../../../core/context.ts';
import { svgEl } from '../../../core/dom.ts';
import type { Plan } from './plan.ts';

/** Tooltip of the nearest category, and zoom. */
export function makeReadable(c: Ctx, plan: Plan): void {
  const { range, s, n, H, sum, L, R, T, B, band, centre, whole } = plan;
  const guide = svgEl(
    H ? 'rect' : 'line',
    {
      stroke: H ? undefined : c.theme.muted,
      'stroke-dasharray': H ? undefined : '3 3',
      fill: H ? c.theme.muted : undefined,
      'fill-opacity': H ? 0.07 : undefined,
      visibility: 'hidden',
      'pointer-events': 'none',
      'data-part': 'guide',
    },
    c.svg,
  );
  const zone = svgEl(
    'rect',
    { x: H ? 0 : L, y: T, width: H ? c.w : R - L, height: B - T, fill: 'transparent', 'data-part': 'hover' },
    c.svg,
  );
  const show = (px: number, py: number) => {
    const pos = H ? (s.reverse ? B - py : py - T) : px - L;
    const i = Math.max(0, Math.min(n - 1, Math.floor(pos / band)));
    if (!n) return;
    const at = centre(i);
    for (const [k, v] of Object.entries(
      H ? { x: 0, y: at - band / 2, width: c.w, height: band } : { x1: at, x2: at, y1: T, y2: B },
    ))
      guide.setAttribute(k, String(v));
    guide.setAttribute('visibility', 'visible');
    const rows = s.series.flatMap((x): Row[] => {
      const v = x.data[i];
      const lo = x.low?.[i];
      return isNum(v)
        ? [
            {
              color: x.colors?.[i] ?? x.color,
              name: x.name,
              value:
                x.labels?.[i] ??
                (x.kind === 'band' && isNum(lo) ? `${c.fmt(lo, x.name)} – ${c.fmt(v, x.name)}` : c.fmt(v, x.name)),
            },
          ]
        : [];
    });
    if (s.totals) rows.push({ name: 'Total', value: c.fmt(sum(i, 1)) });
    c.tip(H ? px : at, H ? at : py, s.categories[i], rows);
  };
  hover(c, zone, show, () => {
    guide.setAttribute('visibility', 'hidden');
  });
  if (whole.zoom && !H)
    dragToZoom(
      c,
      zone,
      { L, R, T, B },
      (px) => Math.max(0, Math.min(n - 1, Math.floor((px - L) / band))),
      range?.[0] ?? 0,
    );
}

/** Drag to look closer, double click (or Escape) to see everything again. */
function dragToZoom(
  c: Ctx,
  zone: SVGElement,
  box: { L: number; R: number; T: number; B: number },
  index: (x: number) => number,
  offset: number,
): void {
  let from: number | null = null;
  const at = (e: PointerEvent) => Math.max(box.L, Math.min(box.R, e.clientX - c.root.getBoundingClientRect().left));
  const brush = svgEl(
    'rect',
    {
      y: box.T,
      height: box.B - box.T,
      fill: c.theme.strong,
      'fill-opacity': 0.1,
      visibility: 'hidden',
      'pointer-events': 'none',
      'data-part': 'guide',
    },
    c.svg,
  );
  const all = () => {
    if (c.view.range) {
      c.view.range = null;
      c.hide();
      c.redraw();
    }
  };
  zone.style.cursor = 'crosshair';
  zone.style.touchAction = 'pan-y';
  zone.setAttribute('tabindex', '0');
  zone.addEventListener('pointerdown', (e) => {
    from = at(e);
    zone.setPointerCapture(e.pointerId);
  });
  zone.addEventListener('pointermove', (e) => {
    if (from === null) return;
    const to = at(e);
    brush.setAttribute('x', String(Math.min(from, to)));
    brush.setAttribute('width', String(Math.abs(to - from)));
    brush.setAttribute('visibility', 'visible');
  });
  zone.addEventListener('pointercancel', () => {
    from = null;
    brush.setAttribute('visibility', 'hidden');
  });
  zone.addEventListener('pointerup', (e) => {
    if (from === null) return;
    const ends = [index(from), index(at(e))].sort((a, b) => a - b);
    const far = Math.abs(at(e) - from) > 8;
    from = null;
    brush.setAttribute('visibility', 'hidden');
    if (!far || ends[0] === ends[1]) return;
    c.view.range = [ends[0] + offset, ends[1] + offset];
    c.hide();
    c.redraw();
  });
  zone.addEventListener('dblclick', all);
  zone.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') all();
  });
}
