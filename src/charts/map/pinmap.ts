import { clickable, inkOn, isNum, text, type Ctx } from '../../core/context.ts';
import { svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { MapPoint, PinMapSpec } from '../../specs/map.ts';
import { series, tips } from '../shared.ts';
import { mapFrame } from './frame.ts';
import { zoomAt } from './map.ts';

// Maps
const n = (v: number) => Math.round(v * 10) / 10;
const valid = (s: PinMapSpec) => (s.points ?? []).filter((p) => isNum(p.lon) && isNum(p.lat));
const keyOf = (p: MapPoint, i: number) => `pin:${p.id ?? p.label}:${i}`;
interface Pin {
  p: MapPoint;
  i: number;
  x: number;
  y: number;
}
/** Pins closer than `gap` pixels gather, around the first one met. */
export function gather(pins: Pin[], gap: number): Pin[][] {
  const groups: { x: number; y: number; pins: Pin[] }[] = [];
  for (const pin of pins) {
    const near = gap > 0 ? groups.find((g) => Math.hypot(g.x - pin.x, g.y - pin.y) < gap) : undefined;
    if (near) near.pins.push(pin);
    else groups.push({ x: pin.x, y: pin.y, pins: [pin] });
  }
  return groups.map((g) => g.pins);
}

function draw(c: Ctx, s: PinMapSpec): void {
  const points = valid(s);
  const m = mapFrame(
    c,
    s,
    0,
    points.map((p) => [p.lon, p.lat]),
    16,
  );
  const color = c.color('pinmap', undefined, 0);
  const g = series(c);
  m.clip.appendChild(g);
  const pins = points.flatMap((p, i): Pin[] => {
    const xy = m.at(p.lon, p.lat);
    return xy ? [{ p, i, x: xy[0], y: xy[1] }] : [];
  });
  const close = () => {
    for (const k of [...c.view.folded]) if (typeof k === 'string' && k.startsWith('pin:')) c.view.folded.delete(k);
  };
  let card: Pin | undefined;
  gather(pins, s.cluster ?? 32).forEach((group, rank) => {
    const delay = Math.min(700, rank * 25);
    if (group.length > 1) {
      const x = group.reduce((t, d) => t + d.x, 0) / group.length;
      const y = group.reduce((t, d) => t + d.y, 0) / group.length;
      const r = Math.min(22, 10 + Math.log2(group.length) * 3);
      const e = svgEl('g', { 'data-part': 'cluster' }, g);
      svgEl('circle', { cx: x, cy: y, r: r + 4, fill: color, 'fill-opacity': 0.25 }, e);
      svgEl('circle', { cx: x, cy: y, r, fill: color, stroke: c.theme.surface, 'stroke-width': 1.5 }, e);
      text(c, x, y + 4, String(group.length), e, { anchor: 'middle', size: 11, weight: 700, fill: inkOn(color) });
      if (c.anim) {
        e.style.transformOrigin = `${x}px ${y}px`;
        c.animate(e, [{ transform: 'scale(0)' }, { transform: 'none' }], 450, delay, 'cubic-bezier(.3,1.4,.5,1)');
      }
      const names = group.map((d) => d.p.label);
      tips(c, e, `${group.length} places`, [{ name: names.slice(0, 5).join(', ') + (names.length > 5 ? ', …' : '') }]);
      // A circle opens when the map comes closer.
      if (s.zoom)
        clickable(e, `${group.length} places`, () => {
          zoomAt(c, 2.5, x, y, m.height, m.globe);
        });
      return;
    }
    const pin = group[0];
    const { p, x, y } = pin;
    const fill = p.color ?? color;
    const e = svgEl('g', { 'data-part': 'point', 'data-series': p.label }, g);
    svgEl(
      'path',
      {
        d: `M${n(x)} ${n(y)}C${n(x - 2)} ${n(y - 5)} ${n(x - 7)} ${n(y - 9)} ${n(x - 7)} ${n(y - 15)}A7 7 0 1 1 ${n(x + 7)} ${n(y - 15)}C${n(x + 7)} ${n(y - 9)} ${n(x + 2)} ${n(y - 5)} ${n(x)} ${n(y)}Z`,
        fill,
        stroke: c.theme.surface,
        'stroke-width': 1.2,
      },
      e,
    );
    svgEl('circle', { cx: x, cy: y - 15, r: 2.6, fill: c.theme.surface }, e);
    if (c.anim)
      c.animate(
        e,
        [
          { transform: 'translateY(-24px)', opacity: 0 },
          { transform: 'none', opacity: 1 },
        ],
        450,
        delay,
      );
    tips(c, e, p.label, isNum(p.value) ? [{ color: fill, name: '', value: c.fmt(p.value) }] : []);
    const key = keyOf(p, pin.i);
    if (c.view.folded.has(key)) card = pin;
    clickable(e, p.label, () => {
      const open = c.view.folded.has(key);
      close();
      if (!open) c.view.folded.add(key);
      s.onPointClick?.(p);
      c.hide();
      c.redraw();
    });
  });
  if (card) popup(c, card, m.height);
  m.back.addEventListener('click', () => {
    if (!card) return;
    close();
    c.redraw();
  });
  m.zoom();
}

/** The card of an open pin, above it, inside the drawing. */
function popup(c: Ctx, { p, x, y }: Pin, height: number): void {
  const F = c.theme.font;
  const value = isNum(p.value) ? c.fmt(p.value) : '';
  const w = Math.min(c.w - 8, Math.max(textWidth(p.label, 12, F) + 20, textWidth(value, 11, F) + 20));
  const h = value ? 38 : 24;
  const up = y - 24 - h >= 2;
  const top = up ? y - 24 - h : Math.min(height - h - 2, y + 6);
  const left = Math.max(4, Math.min(c.w - w - 4, x - w / 2));
  const g = svgEl('g', { 'data-part': 'popup', 'pointer-events': 'none' }, c.svg);
  svgEl(
    'rect',
    { x: left, y: top, width: w, height: h, rx: 6, fill: c.theme.surface, stroke: c.theme.grid, 'stroke-width': 1 },
    g,
  );
  text(c, left + 10, top + 16, p.label, g, { size: 12, weight: 600, fill: c.theme.strong });
  if (value) text(c, left + 10, top + 31, value, g, { size: 11 });
}

export const pinmap: ChartDefinition<PinMapSpec> = {
  draw,
  describe: (s) => `${valid(s).length} pins`,
  table: (s) => [
    ['Id', 'Name', 'Longitude', 'Latitude', 'Value'],
    ...valid(s).map((p) => [p.id ?? '', p.label, p.lon, p.lat, p.value ?? null]),
  ],
};
