import { isNum, legend, text, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import { extent, featuresOf, linesOf } from '../../geo/features.ts';
import type { DotDensitySpec, GeoFeature, Position } from '../../specs/map.ts';
import { appear, series, tips } from '../shared.ts';
import { mapFrame, seeded } from './frame.ts';
import { idOf, nameOf } from './map.ts';

// Maps
const n = (v: number) => Math.round(v * 10) / 10;
const total = (s: DotDensitySpec) =>
  (s.series ?? []).reduce(
    (t, d) => t + Object.values(d.values ?? {}).reduce<number>((a, v) => a + (isNum(v) && v > 0 ? v : 0), 0),
    0,
  );
/** What a dot stands for: 1, 2 or 5 times a power of ten, for about 1,500 dots. */
export function perDot(s: DotDensitySpec): number {
  if (isNum(s.per) && s.per > 0) return s.per;
  const raw = total(s) / 1500;
  if (raw <= 1) return 1;
  const p = 10 ** Math.floor(Math.log10(raw));
  return ([1, 2, 5, 10].find((k) => k * p >= raw) ?? 10) * p;
}

/** Even-odd test on every ring of a place. */
function inside(rings: Position[][], x: number, y: number): boolean {
  let yes = false;
  for (const r of rings)
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [xi, yi] = r[i];
      const [xj, yj] = r[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) yes = !yes;
    }
  return yes;
}
/** Places inside a feature, always the same for the same seed. */
export function dotsIn(f: GeoFeature, count: number, seed: number): Position[] {
  const rings = linesOf(f)
    .filter((l) => l.closed)
    .map((l) => l.points);
  if (!rings.length || count < 1) return [];
  const [w, s, e, nn] = extent([f]);
  const r = seeded(seed);
  const out: Position[] = [];
  for (let tries = 0; out.length < count && tries < count * 40; tries++) {
    const x = w + r() * (e - w);
    const y = s + r() * (nn - s);
    if (inside(rings, x, y)) out.push([x, y]);
  }
  return out;
}

function draw(c: Ctx, s: DotDensitySpec): void {
  const list = (s.series ?? []).map((d, i) => ({ ...d, color: c.color(d.name, d.color, i) }));
  const per = perDot(s);
  const items = s.legend !== false && list.length > 1 ? list.map((d) => ({ name: d.name, color: d.color })) : [];
  const keyed = s.legend !== false && total(s) > 0;
  const bottom = legend(c, items, true) + (keyed ? 20 : 0);
  const m = mapFrame(c, s, bottom);
  const g = series(c);
  m.clip.appendChild(g);
  const r = Math.max(0.9, Math.min(2.4, c.w / 360));
  m.features.forEach((f, i) => {
    const shape = m.shapes[i];
    if (!shape) return;
    const id = idOf(f, s.key);
    const box = svgEl('g', { 'data-series': id }, g);
    list.forEach((d, k) => {
      const v = d.values?.[id];
      if (!isNum(v) || v <= 0 || c.hidden.has(d.name)) return;
      const dots = dotsIn(f, Math.min(4000, Math.round(v / per)), i * 7919 + k * 104729 + 1);
      if (!dots.length) return;
      const d0 = dots
        .map(([lon, lat]) => m.at(lon, lat))
        .filter((p) => p !== null)
        .map(([x, y]) => `M${n(x)} ${n(y)}h0`)
        .join('');
      svgEl(
        'path',
        { d: d0, stroke: d.color, 'stroke-width': r * 2, 'stroke-linecap': 'round', 'pointer-events': 'none' },
        box,
      );
    });
    appear(c, box, Math.min(800, i * 25), 500);
    tips(
      c,
      shape,
      nameOf(f, s),
      list
        .filter((d) => isNum(d.values?.[id]))
        .map((d) => ({ color: d.color, name: list.length > 1 ? d.name : '', value: c.fmt(d.values[id] ?? 0) })),
    );
  });
  if (keyed) {
    const k = svgEl('g', { 'data-part': 'legend' }, c.svg);
    const y = c.h - bottom + 12;
    svgEl(
      'circle',
      { cx: c.w / 2 - 40, cy: y - 4, r: Math.max(2, r), fill: list.length > 1 ? c.theme.strong : list[0]?.color },
      k,
    );
    text(c, c.w / 2 - 32, y, `= ${c.fmt(per)}`, k, { size: 11 });
  }
  m.zoom();
}

export const dotdensity: ChartDefinition<DotDensitySpec> = {
  draw,
  describe: (s) =>
    `${(s.series ?? []).map((d) => d.name).join(', ') || 'No group'}: one dot for ${perDot(s)}, ${Math.round(total(s) / perDot(s))} dots`,
  table: (s) => [
    ['Id', 'Name', ...(s.series ?? []).map((d) => d.name)],
    ...featuresOf(s.geo, s.object).map((f): Cell[] => {
      const id = idOf(f, s.key);
      return [id, nameOf(f, s), ...(s.series ?? []).map((d) => d.values?.[id] ?? null)];
    }),
  ],
};
