import { clickable, isNum, text, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import { featuresOf, linesOf, middleOf } from '../../geo/features.ts';
import type { MapPoint, SpikeMapSpec } from '../../specs/map.ts';
import { grow, series, tips } from '../shared.ts';
import { mapFrame } from './frame.ts';
import { idOf, nameOf } from './map.ts';

// Maps
const n = (v: number) => Math.round(v * 10) / 10;
/** The values of the features, at their middle, then the points. */
const spikesOf = (s: SpikeMapSpec): MapPoint[] => [
  ...(s.values && s.geo
    ? featuresOf(s.geo, s.object).flatMap((f) => {
        const id = idOf(f, s.key);
        const value = s.values?.[id];
        if (!isNum(value) || !linesOf(f).length) return [];
        const [lon, lat] = middleOf(f);
        return [{ id, label: nameOf(f, s), lon, lat, value }];
      })
    : []),
  ...(s.points ?? []).filter((p) => isNum(p.value)),
];
const spike = (x: number, y: number, w: number, h: number) =>
  `M${n(x - w / 2)} ${n(y)}L${n(x)} ${n(y - h)}L${n(x + w / 2)} ${n(y)}Z`;

function draw(c: Ctx, s: SpikeMapSpec): void {
  const list = spikesOf(s);
  const most = Math.max(0, ...list.map((p) => p.value ?? 0));
  const key = s.legend && most > 0;
  const tall = Math.max(16, Math.min(120, (c.h - (key ? 34 : 0)) * 0.28));
  const m = mapFrame(
    c,
    s,
    key ? 34 : 0,
    list.map((p) => [p.lon, p.lat]),
    tall + 4,
  );
  const w = Math.max(4, Math.min(10, c.w / 80));
  const color = c.color('spikemap', s.color, 0);
  const g = series(c);
  m.clip.appendChild(g);
  list
    .flatMap((p) => {
      const xy = m.at(p.lon, p.lat);
      return xy && most > 0 ? [{ p, x: xy[0], y: xy[1], h: (Math.max(0, p.value ?? 0) / most) * tall }] : [];
    })
    // The north first: a spike in front hides the foot of the one behind.
    .sort((a, b) => a.y - b.y)
    .forEach(({ p, x, y, h }, i) => {
      const e = svgEl(
        'path',
        {
          d: spike(x, y, w, h),
          fill: p.color ?? color,
          'fill-opacity': 0.35,
          stroke: p.color ?? color,
          'stroke-width': 1,
          'stroke-linejoin': 'round',
          'data-series': p.id ?? p.label,
        },
        g,
      );
      grow(c, e, x, y, 'Y', Math.min(600, i * 15), 600);
      tips(c, e, p.label, [{ color: p.color ?? color, name: '', value: c.fmt(p.value ?? 0) }]);
      if (s.onPointClick)
        clickable(e, p.label, () => {
          s.onPointClick?.(p);
        });
    });
  if (key) {
    const k = svgEl('g', { 'data-part': 'legend' }, c.svg);
    const y = c.h - 8;
    // A round value whose spike fits in the legend.
    const room = (most * Math.min(26, tall)) / tall;
    const step = 10 ** Math.floor(Math.log10(room));
    const v = ([5, 2, 1].find((f) => f * step <= room) ?? 1) * step;
    const h = (v / most) * tall;
    svgEl('path', { d: spike(16, y, w, h), fill: color, 'fill-opacity': 0.35, stroke: color }, k);
    text(c, 20 + w / 2, y - 2, c.fmt(v), k, { size: 11 });
  }
  m.zoom();
}

export const spikemap: ChartDefinition<SpikeMapSpec> = {
  draw,
  describe: (s) => {
    const list = spikesOf(s).sort((a, b) => (b.value ?? 0) - (a.value ?? 0));
    return `${list.length} spikes${list.length ? `, the tallest ${list[0].label} ${list[0].value ?? 0}` : ''}`;
  },
  table: (s) => [['Id', 'Name', 'Value'], ...spikesOf(s).map((p) => [p.id ?? '', p.label, p.value ?? null])],
};
