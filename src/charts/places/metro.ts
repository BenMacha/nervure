import { clickable, isNum, legend, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { MetroSpec, MetroStation } from '../../specs/places.ts';
import { scaled } from '../diagram/scaled.ts';
import { appear, series, tips, trace } from '../shared.ts';
import { halo, label } from './kit.ts';

const known = (s: MetroSpec) => {
  const byId = new Map<string, MetroStation>();
  for (const st of s.stations ?? []) if (st && isNum(st.x) && isNum(st.y)) byId.set(st.id, st);
  return byId;
};

function draw(c0: Ctx, s: MetroSpec): void {
  const byId = known(s);
  if (!byId.size) return;
  const lines = (s.lines ?? []).map((l, i) => ({
    ...l,
    stations: (l.stations ?? []).filter((id) => byId.has(id)),
    color: c0.color(l.name, l.color, i),
  }));
  const bottom = lines.length ? legend(c0, lines, true) : 0;
  const c = scaled({ ...c0, h: Math.max(10, c0.h - bottom) }, 440, 280);
  const shown = lines.filter((l) => !c.hidden.has(l.name));
  const all = [...byId.values()];
  const xs = all.map((p) => p.x);
  const ys = all.map((p) => p.y);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const padX = 70;
  const padY = 24;
  const k = Math.max(0.1, Math.min((c.w - padX * 2) / (x1 - x0 || 1), (c.h - padY * 2) / (y1 - y0 || 1)));
  const ox = (c.w - (x1 - x0) * k) / 2;
  const oy = (c.h - (y1 - y0) * k) / 2;
  const P = (p: MetroStation): [number, number] => [ox + (p.x - x0) * k, oy + (p.y - y0) * k];
  const width = Math.max(3, Math.min(7, k * 0.12));
  // How many lines run on each stretch: they are drawn side by side.
  const shared = new Map<string, string[]>();
  for (const l of shown)
    for (let i = 1; i < l.stations.length; i++) {
      const key = [l.stations[i - 1], l.stations[i]].sort().join('|');
      shared.set(key, [...(shared.get(key) ?? []), l.name]);
    }
  const g = series(c);
  shown.forEach((l, li) => {
    const e = svgEl('g', { 'data-series': l.name }, g);
    for (let i = 1; i < l.stations.length; i++) {
      const a = P(byId.get(l.stations[i - 1])!);
      const b = P(byId.get(l.stations[i])!);
      const key = [l.stations[i - 1], l.stations[i]].sort().join('|');
      const on = shared.get(key) ?? [l.name];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const off = (on.indexOf(l.name) - (on.length - 1) / 2) * width * 1.1;
      const [nx, ny] = [(-(b[1] - a[1]) / len) * off, ((b[0] - a[0]) / len) * off];
      const path = svgEl(
        'path',
        {
          d: `M${a[0] + nx} ${a[1] + ny}L${b[0] + nx} ${b[1] + ny}`,
          stroke: l.color,
          'stroke-width': width,
          'stroke-linecap': 'round',
          fill: 'none',
        },
        e,
      );
      trace(c, path, li * 250 + i * 90, 300);
    }
    tips(c, e, l.name, [{ color: l.color, name: `${l.stations.length} stations` }]);
  });
  const linesAt = (id: string) => shown.filter((l) => l.stations.includes(id));
  const st = svgEl('g', { 'data-part': 'stations' }, c.svg);
  all.forEach((p, i) => {
    const on = linesAt(p.id);
    if (!on.length) return;
    const [x, y] = P(p);
    const hub = on.length > 1;
    const e = svgEl('g', { 'data-station': p.id }, st);
    svgEl(
      'circle',
      {
        cx: x,
        cy: y,
        r: hub ? width * 1.5 : width * 0.95,
        fill: c.theme.surface,
        stroke: hub ? c.theme.strong : on[0].color,
        'stroke-width': hub ? 2.2 : 2,
      },
      e,
    );
    if (p.closed)
      svgEl(
        'path',
        {
          d: `M${x - width * 1.6} ${y - width * 1.6}l${width * 3.2} ${width * 3.2}`,
          stroke: c.theme.muted,
          'stroke-width': 2,
        },
        e,
      );
    const side = p.side ?? 'bottom';
    const d = width * 1.6 + 5;
    // A track leaving up or down: the name goes beside it, on the right.
    const vertical = shown.some((l) =>
      l.stations.some((id, j) => {
        if (id !== p.id) return false;
        return [l.stations[j - 1], l.stations[j + 1]].some((n) => {
          const q = n === undefined ? undefined : byId.get(n);
          return q && Math.abs(q.x - p.x) < 1e-9 && (side === 'top' ? q.y < p.y : q.y > p.y);
        });
      }),
    );
    const [tx, ty, anchor] =
      (side === 'top' || side === 'bottom') && vertical
        ? [x + d * 0.8, side === 'top' ? y - d * 0.6 : y + d + 4, 'start']
        : side === 'top'
          ? [x, y - d, 'middle']
          : side === 'left'
            ? [x - d, y + 4, 'end']
            : side === 'right'
              ? [x + d, y + 4, 'start']
              : [x, y + d + 8, 'middle'];
    halo(
      c,
      label(c, tx, ty, p.name ?? p.id, e, {
        anchor: anchor as 'start' | 'middle' | 'end',
        size: 11,
        weight: hub ? 700 : undefined,
        fill: p.closed ? c.theme.muted : c.theme.strong,
      }),
    );
    appear(c, e, 300 + i * 40, 300);
    tips(c, e, p.name ?? p.id, [
      ...on.map((l) => ({ color: l.color, name: l.name })),
      ...(isNum(p.value) ? [{ name: 'Riders', value: c.fmt(p.value) }] : []),
      ...(p.closed ? [{ name: 'Closed' }] : []),
    ]);
    if (s.onItemClick) clickable(e, p.name ?? p.id, () => s.onItemClick?.(p.id));
  });
}

export const metro: ChartDefinition<MetroSpec> = {
  draw,
  describe: (s) =>
    `${(s.lines ?? []).length} lines, ${(s.stations ?? []).length} stations: ` +
    (s.lines ?? []).map((l) => `${l.name} (${(l.stations ?? []).length} stops)`).join(', '),
  table: (s) => [
    ['Station', 'Lines', 'Value', 'Closed'],
    ...(s.stations ?? []).map((p): Cell[] => [
      p.name ?? p.id,
      (s.lines ?? [])
        .filter((l) => (l.stations ?? []).includes(p.id))
        .map((l) => l.name)
        .join(' '),
      p.value ?? null,
      p.closed ? 'yes' : '',
    ]),
  ],
};
