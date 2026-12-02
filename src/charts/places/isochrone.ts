import { clickable, isNum, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { polar } from '../../core/path.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { IsochroneSpec } from '../../specs/places.ts';
import { scaled } from '../diagram/scaled.ts';
import { appear, grow, series, tips } from '../shared.ts';
import { halo, icon, label } from './kit.ts';

const ringsOf = (s: IsochroneSpec): number[] => {
  const r = [...new Set((s.rings ?? [10, 20, 30]).filter((v) => isNum(v) && v > 0))].sort((a, b) => a - b);
  return r.length ? r : [10, 20, 30];
};
const ringOf = (rings: number[], m: number) => rings.find((r) => m <= r);

function draw(c0: Ctx, s: IsochroneSpec): void {
  const c = scaled(c0, 360, 280);
  const rings = ringsOf(s);
  const most = rings[rings.length - 1];
  const color = c.color('rings', undefined, 2);
  const cx = c.w / 2;
  const cy = c.h / 2 + 4;
  const R = Math.max(10, Math.min(c.w / 2 - 70, c.h / 2 - 22));
  const r = (m: number) => (Math.max(0, m) / most) * R;
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  // From the widest ring in: the nearer, the darker.
  [...rings].reverse().forEach((m, i) => {
    const e = svgEl(
      'circle',
      {
        cx,
        cy,
        r: r(m),
        fill: color,
        'fill-opacity': 0.1 + (0.32 * (i + 1)) / rings.length,
        stroke: color,
        'stroke-width': 1,
      },
      back,
    );
    grow(c, e, cx, cy, '', (rings.length - 1 - i) * 150, 600);
  });
  rings.forEach((m) => {
    // Written down on the left, where the rings are the widest apart.
    const [x, y] = polar(cx, cy, r(m), Math.PI * 1.22);
    if (r(m) > 48) halo(c, label(c, x, y + 4, `${m} min`, back, { anchor: 'middle', size: 10, fill: c.theme.strong }));
  });
  label(c, cx, cy - R - 6, 'N', back, { anchor: 'middle', size: 11, weight: 700, fill: c.theme.muted });
  svgEl('path', { d: `M${cx} ${cy - R - 2}v6`, stroke: c.theme.muted, 'stroke-width': 1.5 }, back);
  const g = series(c);
  (s.places ?? []).forEach((p, i) => {
    if (!isNum(p.minutes) || !isNum(p.bearing)) return;
    const beyond = p.minutes > most;
    const a = (p.bearing * Math.PI) / 180;
    const [x, y] = polar(cx, cy, beyond ? R + 8 : r(p.minutes), a);
    const e = svgEl('g', { 'data-place': p.name }, g);
    svgEl(
      'circle',
      {
        cx: x,
        cy: y,
        r: 4.5,
        fill: beyond ? c.theme.surface : c.theme.strong,
        stroke: c.theme.strong,
        'stroke-width': 1.5,
      },
      e,
    );
    const east = Math.sin(a) >= -0.05;
    halo(
      c,
      label(c, x + (east ? 8 : -8), y + 4, p.name, e, {
        anchor: east ? 'start' : 'end',
        size: 11,
        weight: 600,
        fill: c.theme.strong,
      }),
    );
    appear(c, e, 400 + i * 60, 300);
    const ring = ringOf(rings, p.minutes);
    tips(c, e, p.name, [
      { color, name: 'Minutes', value: c.fmt(p.minutes) },
      { name: ring ? `Within ${ring} min` : `Beyond ${most} min` },
    ]);
    if (s.onItemClick) clickable(e, p.name, () => s.onItemClick?.(p.name));
  });
  // The starting point and how one travels.
  const o = svgEl('g', { 'data-part': 'origin' }, g);
  svgEl('circle', { cx, cy, r: 13, fill: c.theme.strong }, o);
  icon(
    o,
    s.mode === 'bike' ? 'bike' : s.mode === 'car' ? 'car' : s.mode === 'transit' ? 'transport' : 'walk',
    cx,
    cy,
    17,
    c.theme.surface,
  );
  halo(c, label(c, cx, cy + 27, s.origin ?? '', o, { anchor: 'middle', size: 12, weight: 700, fill: c.theme.strong }));
}

export const isochrone: ChartDefinition<IsochroneSpec> = {
  draw,
  describe: (s) => {
    const rings = ringsOf(s);
    return (
      `Travel time${s.mode ? ` by ${s.mode}` : ''} from ${s.origin ?? 'the start'}: ` +
      rings
        .map((m, i) => {
          const inside = (s.places ?? []).filter((p) => p.minutes <= m && (i === 0 || p.minutes > rings[i - 1]));
          return `within ${m} min ${inside.map((p) => p.name).join(', ') || 'nothing'}`;
        })
        .join('; ')
    );
  },
  table: (s) => {
    const rings = ringsOf(s);
    return [
      ['Place', 'Minutes', 'Bearing', 'Ring'],
      ...(s.places ?? []).map((p): Cell[] => [
        p.name,
        isNum(p.minutes) ? p.minutes : null,
        isNum(p.bearing) ? p.bearing : null,
        isNum(p.minutes) ? (ringOf(rings, p.minutes) ?? null) : null,
      ]),
    ];
  },
};
