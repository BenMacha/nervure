import { gradient, hover, inkOn, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import { linePath } from '../../core/path.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import { linear, niceDomain } from '../../core/scale.ts';
import type { ClimbCategory, StageProfileSpec } from '../../specs/sport.ts';
import { appear, grow, series, tips, trace } from '../shared.ts';

export const CATEGORY: Record<string, string> = {
  HC: '#7b1e3a',
  1: '#c8384f',
  2: '#ee8a35',
  3: '#e0a92e',
  4: '#7cb342',
};
const SPRINT = '#1f8a5b';
const ok = (s: StageProfileSpec) =>
  s.data
    .filter((d) => Number.isFinite(d.distance) && Number.isFinite(d.elevation))
    .sort((a, b) => a.distance - b.distance);
const label = (k: ClimbCategory) => (k === 'HC' ? 'HC' : String(k));
/** Elevation at a distance, between the two nearest points. */
export function heightAt(list: { distance: number; elevation: number }[], at: number): number {
  const i = list.findIndex((d) => d.distance >= at);
  if (i <= 0) return list[i < 0 ? list.length - 1 : 0]?.elevation ?? 0;
  const [a, b] = [list[i - 1], list[i]];
  return a.elevation + ((b.elevation - a.elevation) * (at - a.distance)) / (b.distance - a.distance || 1);
}

function draw(c: Ctx, s: StageProfileSpec): void {
  const list = ok(s);
  if (list.length < 2) return;
  const F = c.theme.font;
  const color = c.color('Profile', s.color, 3);
  const climbs = (s.climbs ?? []).filter((d) => Number.isFinite(d.at)).sort((a, b) => a.at - b.at);
  const first = list[0].distance;
  const last = list[list.length - 1].distance;
  const yd = niceDomain(
    list.map((d) => d.elevation),
    { count: Math.max(2, Math.floor(c.h / 70)), zero: true },
  );
  const xd = niceDomain([first, last], { count: Math.max(2, Math.floor(c.w / 80)), min: first });
  const L = 10 + Math.max(...yd.ticks.map((t) => textWidth(`${c.fmt(t)} m`, 10, F)));
  const R = c.w - 8;
  const rows = climbs.length > 1 && c.w < 900 ? 2 : 1;
  const T = 20 + (climbs.length ? rows * 20 : 0);
  const feeds = s.feeds?.length && c.h > 160 ? 16 : 0;
  const B = c.h - 20 - feeds;
  if (B - T < 10) return;
  const x = linear({ ...xd, max: last }, L, R);
  const y = linear(yd, B, T);
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  yd.ticks.forEach((t) => {
    svgEl('line', { x1: L, x2: R, y1: y(t), y2: y(t), stroke: c.theme.grid }, back);
    text(c, L - 5, y(t) + 4, `${c.fmt(t)} m`, back, { anchor: 'end', size: 10 });
  });
  xd.ticks
    .filter((t) => t <= last)
    .forEach((t) => {
      const w = textWidth(`${c.fmt(t)} km`, 10, F) / 2;
      text(c, Math.min(R - w, x(t)), B + 14, `${c.fmt(t)} km`, back, { anchor: 'middle', size: 10 });
    });
  const length = Math.round((last - first) * 10) / 10;
  let up = 0;
  for (let i = 1; i < list.length; i++) up += Math.max(0, list[i].elevation - list[i - 1].elevation);
  const route = [s.start, s.finish].filter(Boolean).join(' → ');
  text(
    c,
    L,
    13,
    fit(`${route ? `${route} · ` : ''}${c.fmt(length)} km · +${c.fmt(Math.round(up))} m`, R - L, 12, F),
    back,
    {
      size: 12,
      weight: 700,
      fill: c.theme.strong,
    },
  );
  const g = series(c);
  (s.feeds ?? []).forEach((f) => {
    if (!Number.isFinite(f.at)) return;
    const a = x(Math.max(first, f.at - (f.length ?? 2) / 2));
    const b = x(Math.min(last, f.at + (f.length ?? 2) / 2));
    const band = svgEl('g', { 'data-part': 'feed' }, g);
    svgEl(
      'rect',
      { x: a, y: T, width: Math.max(2, b - a), height: B - T, fill: '#4f9dde', 'fill-opacity': 0.14 },
      band,
    );
    if (feeds)
      text(c, (a + b) / 2, c.h - 3, 'Feed', band, { anchor: 'middle', size: 10, weight: 600, fill: '#4f9dde' });
    tips(c, band, 'Feed zone', [{ name: 'km', value: c.fmt(f.at) }]);
  });
  const pts = list.map((d): [number, number] => [x(d.distance), y(d.elevation)]);
  const area = svgEl(
    'path',
    { d: `${linePath(pts)}L${R} ${B}L${L} ${B}Z`, fill: gradient(c, color, 0.95, 0.45), 'data-series': 'profile' },
    g,
  );
  grow(c, area, 0, B, 'Y', 0, 900);
  trace(
    c,
    svgEl(
      'path',
      { d: linePath(pts), fill: 'none', stroke: c.theme.strong, 'stroke-width': 1.6, 'stroke-linejoin': 'round' },
      g,
    ),
    400,
    900,
  );
  const cursor = svgEl(
    'line',
    { y1: T, y2: B, stroke: c.theme.strong, 'stroke-dasharray': '3 3', opacity: 0, 'pointer-events': 'none' },
    g,
  );
  hover(
    c,
    area,
    (mx, my) => {
      const at = first + ((mx - L) / (R - L || 1)) * (last - first);
      cursor.setAttribute('x1', String(mx));
      cursor.setAttribute('x2', String(mx));
      cursor.setAttribute('opacity', '0.6');
      c.tip(mx, my, `${c.fmt(Math.round(at * 10) / 10)} km`, [
        { color, name: '', value: `${c.fmt(Math.round(heightAt(list, at)))} m` },
      ]);
    },
    () => cursor.setAttribute('opacity', '0'),
  );
  const size = 11;
  climbs.forEach((d, i) => {
    const px = x(Math.max(first, Math.min(last, d.at)));
    const py = y(heightAt(list, d.at));
    const row = i % rows;
    const by = 20 + row * 20;
    const fill = CATEGORY[d.category] ?? CATEGORY[4];
    const e = svgEl('g', { 'data-category': label(d.category) }, g);
    svgEl('line', { x1: px, x2: px, y1: by + 16, y2: py, stroke: fill, 'stroke-dasharray': '2 2' }, e);
    const bw = textWidth(label(d.category), size, F) + 8;
    svgEl('rect', { x: px - bw / 2, y: by, width: bw, height: 16, rx: 4, fill }, e);
    text(c, px, by + 12, label(d.category), e, { anchor: 'middle', size, weight: 800, fill: inkOn(fill) });
    const next = climbs[i + rows];
    const room = (next ? x(next.at) - px : R - px) - bw / 2 - 8;
    const prev = climbs[i - rows];
    const before = (prev ? px - x(prev.at) - textWidth(prev.name, 10, F) - 20 : px - L) - bw / 2 - 8;
    if (room > 30 || before > 30)
      text(c, room > 30 ? px + bw / 2 + 4 : px - bw / 2 - 4, by + 12, fit(d.name, Math.max(room, before), 10, F), e, {
        anchor: room > 30 ? 'start' : 'end',
        size: 10,
        weight: 600,
        fill: c.theme.strong,
      });
    svgEl('circle', { cx: px, cy: py, r: 3, fill: fill, stroke: c.theme.surface, 'stroke-width': 1.2 }, e);
    appear(c, e, 900 + i * 120);
    tips(c, e, d.name, [
      {
        color: fill,
        name: d.category === 'HC' ? 'beyond category' : `category ${d.category}`,
        value: `${c.fmt(Math.round(heightAt(list, d.at)))} m`,
      },
      ...(d.length !== undefined ? [{ name: 'length', value: `${c.fmt(d.length)} km` }] : []),
      ...(d.grade !== undefined ? [{ name: 'average slope', value: `${c.fmt(d.grade)} %` }] : []),
    ]);
  });
  (s.sprints ?? []).forEach((d, i) => {
    if (!Number.isFinite(d.at)) return;
    const px = x(Math.max(first, Math.min(last, d.at)));
    const py = y(heightAt(list, d.at));
    const e = svgEl('g', { 'data-part': 'sprint' }, g);
    svgEl('rect', { x: px - 7, y: py - 22, width: 14, height: 14, rx: 7, fill: SPRINT, stroke: c.theme.surface }, e);
    text(c, px, py - 11, 'S', e, { anchor: 'middle', size: 10, weight: 800, fill: '#ffffff' });
    svgEl('line', { x1: px, x2: px, y1: py - 8, y2: py, stroke: SPRINT }, e);
    appear(c, e, 1100 + i * 120);
    tips(c, e, d.name ?? 'Sprint', [{ color: SPRINT, name: 'intermediate sprint', value: `${c.fmt(d.at)} km` }]);
  });
}

export const stageprofile: ChartDefinition<StageProfileSpec> = {
  draw,
  describe: (s) => {
    const list = ok(s);
    const length = list.length ? list[list.length - 1].distance - list[0].distance : 0;
    return `${[s.start, s.finish].filter(Boolean).join(' to ') || 'Stage'}, ${Math.round(length)} km; climbs: ${
      (s.climbs ?? [])
        .map((d) => `${d.name} (${d.category === 'HC' ? 'beyond category' : `category ${d.category}`}) at km ${d.at}`)
        .join(', ') || 'none'
    }`;
  },
  table: (s) => [
    ['Km', 'Elevation', 'Mark'],
    ...ok(s).map((d): Cell[] => [d.distance, d.elevation, null]),
    ...(s.climbs ?? []).map((d): Cell[] => [d.at, null, `${d.name} (${label(d.category)})`]),
    ...(s.sprints ?? []).map((d): Cell[] => [d.at, null, d.name ?? 'Sprint']),
    ...(s.feeds ?? []).map((d): Cell[] => [d.at, null, 'Feed zone']),
  ],
};
