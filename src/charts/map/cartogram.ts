import { clickable, isNum, legend, text, type Ctx } from '../../core/context.ts';
import { svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import { featuresOf, linesOf, middleOf } from '../../geo/features.ts';
import type { Projected } from '../../geo/projections.ts';
import type { CartogramSpec, GeoFeature } from '../../specs/map.ts';
import { series, tips } from '../shared.ts';
import { drawScale, idOf, nameOf, pathOf, projectionOf, shade } from './map.ts';

export interface Disc {
  x: number;
  y: number;
  r: number;
}
/** Pushes overlapping circles apart, while each one is pulled back to its place. */
export function relax(discs: Disc[], home: Projected[], box: [number, number], rounds = 160): void {
  const n = discs.length;
  for (let k = 0; k < rounds; k++) {
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++) {
        const a = discs[i];
        const b = discs[j];
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        let d = Math.hypot(dx, dy);
        const gap = a.r + b.r + 1.5 - d;
        if (gap <= 0) continue;
        if (d < 1e-6) {
          // Two circles on the same spot: one is moved aside, always the same way.
          dx = Math.cos(i + j);
          dy = Math.sin(i + j);
          d = 1;
        }
        // The smaller circle moves more.
        const share = b.r / (a.r + b.r || 1);
        a.x -= (dx / d) * gap * share;
        a.y -= (dy / d) * gap * share;
        b.x += (dx / d) * gap * (1 - share);
        b.y += (dy / d) * gap * (1 - share);
      }
    // The last rounds only push: no circle is left over another.
    const pull = k < rounds - 20 ? 0.04 : 0;
    discs.forEach((p, i) => {
      p.x += (home[i][0] - p.x) * pull;
      p.y += (home[i][1] - p.y) * pull;
      p.x = Math.max(p.r, Math.min(box[0] - p.r, p.x));
      p.y = Math.max(p.r, Math.min(box[1] - p.r, p.y));
    });
  }
}

/** A point feature is its own middle. */
const placeOf = (f: GeoFeature): [number, number] | null => {
  const g = f.geometry;
  if (g?.type === 'Point') {
    const [lon, lat] = g.coordinates as number[];
    return isNum(lon) && isNum(lat) ? [lon, lat] : null;
  }
  return linesOf(f).length ? middleOf(f) : null;
};

function draw(c: Ctx, s: CartogramSpec): void {
  const features = featuresOf(s.geo, s.object);
  const project = projectionOf(s, features, c.view.rotate);
  const groupOf = (id: string) => s.groups?.[id];
  const names = [...new Set(Object.values(s.groups ?? {}))];
  const values = Object.values(s.values).filter(isNum);
  const lo = Math.min(...values);
  const hi = Math.max(...values, 0);
  const scale = !names.length && !!s.legend && values.length > 0;
  const bottom = names.length
    ? legend(
        c,
        names.map((name, i) => ({ name, color: c.color(name, undefined, i) })),
        true,
      )
    : scale
      ? 34
      : 0;
  const height = Math.max(10, c.h - bottom);
  const places = features.flatMap((f) => {
    const id = idOf(f, s.key);
    const v = s.values[id];
    const at = placeOf(f);
    const p = at && project(at[0], at[1]);
    const group = groupOf(id);
    return p && isNum(v) && v > 0 && !(group && c.hidden.has(group)) ? [{ f, id, v, p, group }] : [];
  });
  // The box of the drawing: the places, and the outlines when they are drawn.
  const outline = s.outline !== false;
  const seen: Projected[] = places.map((d) => d.p);
  if (outline)
    for (const f of features)
      for (const l of linesOf(f))
        for (const [lon, lat] of l.points) {
          const p = project(lon, lat);
          if (p) seen.push(p);
        }
  if (project.edge) seen.push([-1, -1], [1, 1]);
  if (!seen.length) return;
  const x0 = Math.min(...seen.map((p) => p[0]));
  const x1 = Math.max(...seen.map((p) => p[0]));
  const y0 = Math.min(...seen.map((p) => p[1]));
  const y1 = Math.max(...seen.map((p) => p[1]));
  const most = Math.max(1e-9, ...places.map((d) => d.v));
  const weight = places.reduce((t, d) => t + d.v / most, 0);
  // Circles cover about a third of the drawing.
  const big = Math.max(
    3,
    Math.min(Math.min(c.w, height) / 5, Math.sqrt((0.3 * c.w * height) / (Math.PI * (weight || 1)))),
  );
  const pad = big * 0.4 + 4;
  const k = Math.min((c.w - pad * 2) / (x1 - x0 || 1), (height - pad * 2) / (y1 - y0 || 1)) * c.view.scale;
  const at = (p: Projected): Projected => [
    c.w / 2 + c.view.x + (p[0] - (x0 + x1) / 2) * k,
    height / 2 + c.view.y + (p[1] - (y0 + y1) / 2) * k,
  ];
  const clip = svgEl('svg', { x: 0, y: 0, width: c.w, height, overflow: 'hidden', 'data-part': 'map' }, c.svg);
  if (outline) {
    const base = svgEl('g', { 'data-part': 'outline' }, clip);
    for (const f of features) {
      const d = pathOf(f, project, at);
      if (d)
        svgEl('path', { d, fill: c.theme.grid, 'fill-opacity': 0.55, stroke: c.theme.halo, 'stroke-width': 0.6 }, base);
    }
  }
  const home = places.map((d) => at(d.p));
  const discs = places.map((d, i) => ({ x: home[i][0], y: home[i][1], r: Math.max(1.5, big * Math.sqrt(d.v / most)) }));
  relax(discs, home, [c.w, height], places.length > 400 ? 40 : 160);
  const colors = Array.isArray(s.color) ? s.color : [c.color('cartogram', s.color, 0)];
  const g = series(c);
  clip.appendChild(g);
  const order = places.map((_, i) => i).sort((a, b) => discs[b].r - discs[a].r);
  order.forEach((i, rank) => {
    const d = places[i];
    const { x, y, r } = discs[i];
    const f = hi > lo ? (d.v - lo) / (hi - lo) : 1;
    const paint = d.group
      ? { fill: c.color(d.group, undefined, names.indexOf(d.group)), opacity: 0.9 }
      : colors.length < 2
        ? { fill: colors[0], opacity: 0.35 + 0.65 * f }
        : shade(colors, f);
    const name = nameOf(d.f, s);
    const e = svgEl('g', { 'data-series': d.group ?? d.id }, g);
    svgEl(
      'circle',
      { cx: x, cy: y, r, fill: paint.fill, 'fill-opacity': paint.opacity, stroke: c.theme.halo, 'stroke-width': 1 },
      e,
    );
    if (r >= 10) {
      const size = Math.min(12, r * 0.55);
      // The whole name, else its code, else nothing.
      const room = r * 1.8;
      const word = [name, d.id].find((w) => textWidth(w, size, c.theme.font) <= room) ?? '';
      const t = text(c, x, y + size * 0.35, word, e, {
        anchor: 'middle',
        size,
        weight: 600,
        fill: c.theme.strong,
      });
      t.setAttribute('pointer-events', 'none');
      t.setAttribute('paint-order', 'stroke');
      t.setAttribute('stroke', c.theme.surface);
      t.setAttribute('stroke-width', '2.5');
      t.setAttribute('stroke-opacity', '0.8');
    }
    if (c.anim) {
      // Each circle leaves its true place, grows and moves aside.
      const [hx, hy] = home[i];
      e.style.transformOrigin = `${x}px ${y}px`;
      c.animate(
        e,
        [
          { transform: `translate(${hx - x}px, ${hy - y}px) scale(0.1)`, opacity: 0 },
          { transform: 'none', opacity: 1 },
        ],
        700,
        Math.min(600, rank * 12),
        'cubic-bezier(.3,.9,.4,1)',
      );
    }
    tips(c, e, name, [{ color: paint.fill, name: d.group ?? '', value: c.fmt(d.v) }]);
    if (s.onFeatureClick)
      clickable(e, name, () => {
        s.onFeatureClick?.(d.id, d.f);
      });
  });
  if (scale) drawScale(c, colors, lo, hi);
}

export const cartogram: ChartDefinition<CartogramSpec> = {
  draw,
  describe: (s) => {
    const list = featuresOf(s.geo, s.object)
      .map((f) => ({ name: nameOf(f, s), v: s.values[idOf(f, s.key)] }))
      .filter((d): d is { name: string; v: number } => isNum(d.v))
      .sort((a, b) => b.v - a.v);
    return `${list.length} places${list.length ? `, the largest ${list[0].name} ${list[0].v}` : ''}`;
  },
  table: (s) => [
    ['Id', 'Name', 'Value', 'Group'],
    ...featuresOf(s.geo, s.object).map((f): Cell[] => {
      const id = idOf(f, s.key);
      return [id, nameOf(f, s), s.values[id] ?? null, s.groups?.[id] ?? ''];
    }),
  ],
};
