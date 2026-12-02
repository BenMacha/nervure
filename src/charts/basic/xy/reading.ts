import { addMark, hover, isNum, type Ctx, type Row } from '../../../core/context.ts';
import { svgEl } from '../../../core/dom.ts';
import { locate } from '../../../core/time.ts';
import { dragToZoom } from '../../drag-zoom.ts';
import type { Plan } from './plan.ts';

/** Tooltip of the nearest category, linked cursors, keyboard and zoom. */
export function makeReadable(c: Ctx, plan: Plan): void {
  const { range, s, n, H, sum, L, R, T, B, band, centre, whole, value, bars, indexAt, times, segmentAt } = plan;
  /** Name of a series at a point: with the label of its segment, such as `Sales (forecast)`. */
  const nameAt = (x: (typeof s.series)[number], i: number) => {
    const label = segmentAt(x, i)?.label;
    return label ? `${x.name} (${label})` : x.name;
  };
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
  const rowsAt = (i: number) => {
    const rows = s.series.flatMap((x): Row[] => {
      const v = x.data[i];
      const lo = x.low?.[i];
      return isNum(v)
        ? [
            {
              color: x.colors?.[i] ?? segmentAt(x, i)?.color ?? x.color,
              name: nameAt(x, i),
              value:
                x.labels?.[i] ??
                (x.kind === 'band' && isNum(lo) ? `${c.fmt(lo, x.name)} – ${c.fmt(v, x.name)}` : c.fmt(v, x.name)),
            },
          ]
        : [];
    });
    if (s.totals) rows.push({ name: 'Total', value: c.fmt(sum(i, 1)) });
    return rows;
  };
  /** Where a value of a series is drawn, across the categories. */
  const level = (k: number, i: number): number | null => {
    const x = s.series[k];
    const v = x.data[i];
    if (!isNum(v)) return null;
    const scale = value[x.axis ?? 0];
    const b = bars.indexOf(x);
    return s.stacked && b >= 0 ? scale(sum(i, v >= 0 ? 1 : -1, b) + v / 2) : scale(v);
  };
  const point = (i: number, across?: number) => {
    if (!n || i < 0) return;
    const at = centre(i);
    for (const [k, v] of Object.entries(
      H ? { x: 0, y: at - band / 2, width: c.w, height: band } : { x1: at, x2: at, y1: T, y2: B },
    ))
      guide.setAttribute(k, String(v));
    guide.setAttribute('visibility', 'visible');
    const first = s.series.map((_, k) => level(k, i)).find((p) => p !== null);
    const other = across ?? first ?? (H ? (L + R) / 2 : (T + B) / 2);
    c.tip(H ? other : at, H ? at : other, s.categories[i], rowsAt(i));
  };
  const off = () => {
    guide.setAttribute('visibility', 'hidden');
  };
  const key = (i: number) => times?.[i] ?? s.categories[i];
  hover(
    c,
    zone,
    (px, py) => {
      const i = indexAt(px, py);
      point(i, H ? px : py);
      c.sync(key(i));
    },
    () => {
      off();
      c.sync(null);
    },
  );
  c.synced((k) => {
    off();
    c.hide();
    if (k !== null) point(locate(s.categories, k, times));
  });
  s.series.forEach((x, k) =>
    x.data.forEach((v, i) => {
      const p = level(k, i);
      if (!isNum(v) || p === null) return;
      addMark(
        c,
        {
          label: `${nameAt(x, i)}, ${s.categories[i]}: ${x.labels?.[i] ?? c.fmt(v, x.name)}`,
          el: x.kind === 'bar' ? plan.shapes.get(`${bars.indexOf(x)}:${i}`) : undefined,
          x: H ? p : centre(i),
          y: H ? centre(i) : p,
          show: () => {
            point(i, p);
          },
        },
        k,
      );
    }),
  );
  if (whole.zoom && !H) dragToZoom(c, zone, { L, R, T, B }, (px) => plan.source(indexAt(px)), range?.[0] ?? 0);
}
