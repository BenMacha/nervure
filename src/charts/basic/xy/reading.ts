import { hover, isNum, type Ctx, type Row } from '../../../core/context.ts';
import { svgEl } from '../../../core/dom.ts';
import { dragToZoom } from '../../drag-zoom.ts';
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
      (px) => plan.source(Math.max(0, Math.min(n - 1, Math.floor((px - L) / band)))),
      range?.[0] ?? 0,
    );
}
