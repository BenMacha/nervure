import { clickable, legend, text, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { ShotChartSpec } from '../../specs/sport.ts';
import { percent, series, tips } from '../shared.ts';
import { box, clamp, LINE, mix, pop } from './kit.ts';

type Zone = 'Paint' | 'Mid-range' | 'Three';
export const ZONES: Zone[] = ['Paint', 'Mid-range', 'Three'];
/** The zone of a shot, on a court of 15 × 14 m. */
export function zoneOf(x: number, y: number): Zone {
  const mx = clamp(x, 0, 100) * 0.15;
  const my = clamp(y, 0, 100) * 0.14;
  if (mx > 5.05 && mx < 9.95 && my < 5.8) return 'Paint';
  if (Math.hypot(mx - 7.5, my - 1.575) > 6.75 || mx < 0.9 || mx > 14.1) return 'Three';
  return 'Mid-range';
}
const ok = (s: ShotChartSpec) => s.shots.filter((d) => Number.isFinite(d.x) && Number.isFinite(d.y));

function court(c: Ctx, x0: number, y0: number, k: number) {
  const g = svgEl('g', { 'data-part': 'ground' }, c.svg);
  const at = (mx: number, my: number): [number, number] => [x0 + mx * k, y0 + my * k];
  const P = (mx: number, my: number) => at(mx, my).join(' ');
  svgEl('rect', { x: x0, y: y0, width: 15 * k, height: 14 * k, fill: '#d6a46c' }, g);
  Array.from({ length: 6 }, (_, i) =>
    svgEl('rect', { x: x0 + i * 2.5 * k, y: y0, width: 1.25 * k, height: 14 * k, fill: '#c9955d', opacity: 0.5 }, g),
  );
  svgEl('rect', { x: at(5.05, 0)[0], y: y0, width: 4.9 * k, height: 5.8 * k, fill: '#b5643b', opacity: 0.55 }, g);
  const line = { ...LINE, 'stroke-opacity': 0.95 };
  svgEl('rect', { x: x0, y: y0, width: 15 * k, height: 14 * k, ...line }, g);
  svgEl('rect', { x: at(5.05, 0)[0], y: y0, width: 4.9 * k, height: 5.8 * k, ...line }, g);
  const r3 = 6.75 * k;
  svgEl('path', { d: `M${P(0.9, 0)}L${P(0.9, 2.99)}A${r3} ${r3} 0 0 0 ${P(14.1, 2.99)}L${P(14.1, 0)}`, ...line }, g);
  const r = 1.8 * k;
  svgEl('path', { d: `M${P(5.7, 5.8)}A${r} ${r} 0 0 0 ${P(9.3, 5.8)}`, ...line }, g);
  svgEl('path', { d: `M${P(5.7, 14)}A${r} ${r} 0 0 1 ${P(9.3, 14)}`, ...line }, g);
  svgEl('path', { d: `M${P(6.25, 1.575)}A${1.25 * k} ${1.25 * k} 0 0 0 ${P(8.75, 1.575)}`, ...line }, g);
  svgEl('path', { d: `M${P(6.6, 1.2)}H${at(8.4, 0)[0]}`, ...line, 'stroke-width': 2.5 }, g);
  svgEl('circle', { cx: at(7.5, 1.575)[0], cy: at(7.5, 1.575)[1], r: 0.23 * k, ...line, stroke: '#e8590c' }, g);
  return at;
}

function draw(c: Ctx, s: ShotChartSpec): void {
  const color = c.color('Made', s.color, 0);
  const shots = ok(s);
  const bottom =
    c.h > 150
      ? legend(c, [
          { name: 'Made', color },
          { name: 'Missed', color: '#7a4a24' },
        ])
      : 0;
  const head = c.h > 120 ? 20 : 0;
  const made = shots.filter((d) => d.made).length;
  if (head)
    text(c, c.w / 2, 14, `${made}/${shots.length} · ${percent(c, made, shots.length)}`, c.svg, {
      anchor: 'middle',
      size: 12,
      weight: 600,
      fill: c.theme.strong,
    });
  const b = box(c.w - 4, c.h - head - bottom - 6, 15 / 14, 2, head + 2);
  const k = b.w / 15;
  const at = court(c, b.x, b.y, k);
  const g = series(c);
  const r = Math.max(2.2, k * 0.2);
  shots.forEach((d, i) => {
    const [x, y] = at(clamp(d.x, 0, 100) * 0.15, clamp(d.y, 0, 100) * 0.14);
    const e = d.made
      ? svgEl('circle', { cx: x, cy: y, r, fill: color, stroke: '#ffffff', 'stroke-width': 1 }, g)
      : svgEl(
          'path',
          {
            d: `M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}`,
            stroke: '#7a4a24',
            'stroke-width': Math.max(1.2, r * 0.55),
            'stroke-linecap': 'round',
          },
          g,
        );
    pop(c, e, x, y, i * 15);
    tips(c, e, d.player ?? (d.made ? 'Made' : 'Missed'), [
      { color: d.made ? color : '#7a4a24', name: zoneOf(d.x, d.y), value: d.made ? 'made' : 'missed' },
    ]);
    if (s.onItemClick && d.id !== undefined) clickable(e, d.player ?? d.id, () => s.onItemClick?.(d.id!));
  });
  if (s.zones === false || k < 12) return;
  const spots: [number, number][] = [
    [7.5, 3.4],
    [2.9, 4.2],
    [7.5, 9.9],
  ];
  ZONES.forEach((z, i) => {
    const all = shots.filter((d) => zoneOf(d.x, d.y) === z);
    if (!all.length) return;
    const n = all.filter((d) => d.made).length;
    const [x, y] = at(...spots[i]);
    const w = Math.min(64, k * 3.4);
    const e = svgEl('g', { 'data-zone': z }, g);
    svgEl(
      'rect',
      {
        x: x - w / 2,
        y: y - 17,
        width: w,
        height: 34,
        rx: 6,
        fill: mix('#3a6ea5', '#c8384f', (n / all.length - 0.25) / 0.4),
        stroke: '#ffffff',
      },
      e,
    );
    text(c, x, y - 3, `${n}/${all.length}`, e, { anchor: 'middle', size: 11, fill: '#ffffff' });
    text(c, x, y + 11, percent(c, n, all.length), e, { anchor: 'middle', size: 12, weight: 700, fill: '#ffffff' });
    pop(c, e, x, y, 500 + i * 120);
    tips(c, e, z, [{ name: `${n} made of ${all.length}`, value: percent(c, n, all.length) }]);
  });
}

export const shotchart: ChartDefinition<ShotChartSpec> = {
  draw,
  describe: (s) => {
    const shots = ok(s);
    return ZONES.map((z) => {
      const all = shots.filter((d) => zoneOf(d.x, d.y) === z);
      return `${z}: ${all.filter((d) => d.made).length} made of ${all.length}`;
    }).join(', ');
  },
  table: (s) => [
    ['Player', 'Zone', 'Made', 'Across', 'From baseline'],
    ...ok(s).map((d): Cell[] => [d.player ?? null, zoneOf(d.x, d.y), d.made ? 1 : 0, d.x, d.y]),
  ],
};
