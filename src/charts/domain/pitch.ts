import { legend, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import { linePath } from '../../core/path.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { PitchSpec } from '../../specs/domain.ts';
import { series, trace, tips } from '../shared.ts';
import { avatar } from './avatar.ts';

/** Places of a team on its half, from 0 (its goal) to 1 (the middle), and across. */
export function places(formation: string): [number, number][] {
  const lines = formation
    .split('-')
    .map(Number)
    .filter((n) => n > 0 && n < 12);
  return [
    [0.06, 0.5],
    ...lines.flatMap((n, i) =>
      Array.from({ length: n }, (_, k): [number, number] => [
        0.24 + ((i + 0.35) / Math.max(1, lines.length)) * 0.72,
        (k + 1) / (n + 1),
      ]),
    ),
  ];
}

/** The ground of a sport, its lines in white. */
export function ground(c: Ctx, sport: string, x: number, y: number, w: number, h: number): void {
  const g = svgEl('g', { 'data-part': 'ground' }, c.svg);
  const line = { fill: 'none', stroke: '#ffffff', 'stroke-opacity': 0.75, 'stroke-width': 1.5 };
  const base =
    sport === 'football'
      ? ['#2f8f5b', '#2a8353']
      : sport === 'basketball'
        ? ['#c98a4b', '#c18345']
        : ['#3b7fb5', '#3777aa'];
  Array.from({ length: 10 }, (_, i) =>
    svgEl('rect', { x: x + (i * w) / 10, y, width: w / 10 + 0.5, height: h, fill: base[i % 2] }, g),
  );
  svgEl('rect', { x: x + 4, y: y + 4, width: w - 8, height: h - 8, ...line }, g);
  svgEl('path', { d: `M${x + w / 2} ${y + 4}V${y + h - 4}`, ...line }, g);
  svgEl('circle', { cx: x + w / 2, cy: y + h / 2, r: h * 0.13, ...line }, g);
  [0, 1].forEach((side) => {
    const at = (k: number) => (side ? x + w - 4 - k * w : x + 4 + k * w);
    const cy = y + h / 2;
    const box = (d: number, half: number) =>
      svgEl('path', { d: `M${at(0)} ${cy - half * h}H${at(d)}V${cy + half * h}H${at(0)}`, ...line }, g);
    if (sport === 'football') {
      box(0.15, 0.29);
      box(0.055, 0.14);
      svgEl('circle', { cx: at(0.105), cy, r: 2, fill: '#ffffff' }, g);
    } else {
      const r = h * (sport === 'basketball' ? 0.42 : 0.34);
      svgEl('path', { d: `M${at(0)} ${cy - r}A${r} ${r} 0 0 ${side ? 0 : 1} ${at(0)} ${cy + r}`, ...line }, g);
      if (sport === 'basketball') box(0.17, 0.16);
    }
  });
}

function draw(c: Ctx, s: PitchSpec): void {
  const teams = s.teams.slice(0, 2);
  const colors = teams.map((t, i) => c.color(t.name, t.color, i));
  const bottom =
    teams.length > 1
      ? legend(
          c,
          teams.map((t, i) => ({ name: `${t.name} ${t.formation}`, color: colors[i] })),
        )
      : 0;
  const H = Math.max(20, c.h - bottom - 4);
  const w = Math.max(30, Math.min(c.w, H * 1.54));
  const h = w / 1.54;
  const x = (c.w - w) / 2;
  const y = (H - h) / 2;
  const r = Math.max(4, h * 0.042);
  ground(c, s.sport ?? 'football', x, y, w, h);
  const g = series(c);
  teams.forEach((t, k) => {
    places(t.formation)
      .slice(0, t.players.length)
      .forEach(([deep, across], i) => {
        const p = t.players[i];
        const along = teams.length === 1 ? deep * 0.96 : deep * 0.49;
        const px = k ? x + w - along * w : x + along * w;
        const py = y + (k ? 1 - across : across) * h;
        const color = p.color ?? colors[k];
        const e = avatar(c, g, px, py, r, {
          name: p.name,
          image: p.image,
          color,
          text: p.number !== undefined ? String(p.number) : undefined,
        });
        if (h > 170)
          text(c, 0, r + 10, fit(p.name, w / 9, Math.min(11, r), c.theme.font), e, {
            anchor: 'middle',
            size: Math.max(7, Math.min(11, r * 0.95)),
            fill: '#ffffff',
          }).setAttribute('style', 'paint-order:stroke;stroke:rgba(0,0,0,.45);stroke-width:2.5px');
        if (c.anim) {
          const from = k ? w / 2 - (px - x) : w / 2 - (px - x);
          const inner = svgEl('g', {}, g);
          inner.appendChild(e);
          c.animate(
            inner,
            [
              { opacity: 0, transform: `translateX(${from * 0.7}px)` },
              { opacity: 1, transform: 'none' },
            ],
            700,
            200 + i * 70,
          );
        }
        tips(c, e, p.name, [{ color, name: t.name, value: p.number !== undefined ? `n° ${p.number}` : undefined }]);
      });
  });
  const path = s.path ?? [];
  if (path.length < 2) return;
  const at = path.map(([a, b]): [number, number] => [x + (a / 100) * w, y + (b / 100) * h]);
  trace(
    c,
    svgEl(
      'path',
      {
        d: linePath(at),
        fill: 'none',
        stroke: '#ffffff',
        'stroke-width': 2,
        'stroke-dasharray': '5 5',
        'stroke-opacity': 0.85,
        'data-part': 'path',
      },
      g,
    ),
    900,
    1600,
  );
  const ball = svgEl(
    'circle',
    {
      r: r * 0.5,
      fill: '#ffffff',
      stroke: '#111827',
      'stroke-width': 1.2,
      cx: at[at.length - 1][0],
      cy: at[at.length - 1][1],
      'data-part': 'ball',
    },
    g,
  );
  const end = at[at.length - 1];
  c.loop(
    ball,
    at.map(([bx, by]) => ({ transform: `translate(${bx - end[0]}px, ${by - end[1]}px)` })),
    path.length * 900,
  );
}

export const pitch: ChartDefinition<PitchSpec> = {
  draw,
  describe: (s) =>
    s.teams.map((t) => `${t.name} ${t.formation}: ${t.players.map((p) => p.name).join(', ')}`).join('; '),
  table: (s) => [
    ['Team', 'Number', 'Player'],
    ...s.teams.flatMap((t) => t.players.map((p): Cell[] => [t.name, p.number ?? null, p.name])),
  ],
};
