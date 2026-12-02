import { clickable, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { PassMapSpec } from '../../specs/sport.ts';
import { ground } from '../domain/pitch.ts';
import { avatar } from '../domain/avatar.ts';
import { series, tips, trace } from '../shared.ts';
import { box, clamp, pop } from './kit.ts';

const nameOf = (s: PassMapSpec, id: string) => s.players.find((d) => d.id === id)?.name ?? id;
/** Passes of both ways on one link, the busiest first. */
export function links(s: PassMapSpec): { a: string; b: string; count: number }[] {
  const known = new Set(s.players.map((p) => p.id));
  const all = new Map<string, { a: string; b: string; count: number }>();
  for (const p of s.passes) {
    if (!known.has(p.from) || !known.has(p.to) || p.from === p.to || !(p.count > 0)) continue;
    const [a, b] = [p.from, p.to].sort();
    const l = all.get(`${a}\u0000${b}`) ?? { a, b, count: 0 };
    l.count += p.count;
    all.set(`${a}\u0000${b}`, l);
  }
  return [...all.values()].sort((x, y) => y.count - x.count);
}

function draw(c: Ctx, s: PassMapSpec): void {
  const color = c.color(s.team ?? 'Team', s.color, 0);
  const head = s.team && c.h > 120 ? 20 : 0;
  if (head) text(c, 8, 14, `${s.team} · attack →`, c.svg, { size: 12, weight: 600, fill: c.theme.strong });
  const p = box(c.w - 4, c.h - head - 4, 1.54, 2, head + 2);
  ground(c, 'football', p.x, p.y, p.w, p.h);
  const place = new Map(
    s.players.map((d) => [d.id, [p.x + (clamp(d.x, 0, 100) / 100) * p.w, p.y + (clamp(d.y, 0, 100) / 100) * p.h]]),
  );
  const list = links(s).filter((l) => l.count >= (s.min ?? 3));
  const most = Math.max(1, ...list.map((l) => l.count));
  const touches = Math.max(1, ...s.players.map((d) => d.touches ?? 0));
  const g = series(c);
  const unit = p.h / 68;
  list
    .slice()
    .reverse()
    .forEach((l, i) => {
      const [x1, y1] = place.get(l.a)!;
      const [x2, y2] = place.get(l.b)!;
      const e = svgEl(
        'line',
        {
          x1,
          y1,
          x2,
          y2,
          stroke: '#ffffff',
          'stroke-opacity': 0.3 + 0.6 * (l.count / most),
          'stroke-width': Math.max(1, unit * 1.6 * (l.count / most) ** 0.8),
          'stroke-linecap': 'round',
        },
        g,
      );
      trace(c, e, 300 + i * 25, 600);
      tips(c, e, `${nameOf(s, l.a)} – ${nameOf(s, l.b)}`, [{ name: 'passes', value: String(l.count) }]);
    });
  s.players.forEach((d, i) => {
    const [x, y] = place.get(d.id)!;
    const r = Math.max(5, unit * (1.9 + 1.7 * Math.sqrt((d.touches ?? touches / 2) / touches)));
    const outer = svgEl('g', {}, g);
    const e = avatar(c, outer, x, y, r, { name: d.name, color, text: d.number !== undefined ? String(d.number) : '' });
    if (p.h > 200)
      text(c, 0, r + 11, fit(d.name, p.w / 7, 10, c.theme.font), e, {
        anchor: 'middle',
        size: 10,
        fill: '#ffffff',
      }).setAttribute('style', 'paint-order:stroke;stroke:rgba(0,0,0,.5);stroke-width:2.5px');
    pop(c, outer, x, y, i * 40);
    const made = s.passes.filter((q) => q.from === d.id).reduce((t, q) => t + q.count, 0);
    const got = s.passes.filter((q) => q.to === d.id).reduce((t, q) => t + q.count, 0);
    tips(c, e, d.name, [
      { color, name: 'passes made', value: String(made) },
      { name: 'received', value: String(got) },
      ...(d.touches !== undefined ? [{ name: 'touches', value: String(d.touches) }] : []),
    ]);
    if (s.onItemClick) clickable(e, d.name, () => s.onItemClick?.(d.id));
  });
}

export const passmap: ChartDefinition<PassMapSpec> = {
  draw,
  describe: (s) => {
    const top = links(s).slice(0, 3);
    return `Passes between ${s.players.length} players${s.team ? ` of ${s.team}` : ''}${
      top.length ? `; most: ${top.map((l) => `${nameOf(s, l.a)} and ${nameOf(s, l.b)} ${l.count}`).join(', ')}` : ''
    }`;
  },
  table: (s) => [
    ['From', 'To', 'Passes'],
    ...s.passes.map((p): Cell[] => [nameOf(s, p.from), nameOf(s, p.to), p.count]),
  ],
};
