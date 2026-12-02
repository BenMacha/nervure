import { legend, text, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { ServeSpec } from '../../specs/sport.ts';
import { percent, series, tips } from '../shared.ts';
import { box, clamp, LINE, pop } from './kit.ts';

type Serve = ServeSpec['serves'][number];
const COLORS = { ace: '#e9b44c', won: '#1f8a5b', lost: '#c8384f', fault: '#ffffff' } as const;
const NAMES = { ace: 'Ace', won: 'Point won', lost: 'Point lost', fault: 'Fault' } as const;
const ok = (s: ServeSpec) => s.serves.filter((d) => Number.isFinite(d.x) && Number.isFinite(d.y));
const sideOf = (d: Serve) => d.side ?? (d.x < 50 ? 'deuce' : 'ad');
/** Wide, body or T: the third of the box where a serve landed. */
export function targetOf(d: Serve): 'Wide' | 'Body' | 'T' {
  const third = Math.min(
    2,
    Math.floor(((sideOf(d) === 'deuce' ? clamp(d.x, 0, 50) : 100 - clamp(d.x, 50, 100)) / 50) * 3),
  );
  return (['Wide', 'Body', 'T'] as const)[third];
}

function draw(c: Ctx, s: ServeSpec): void {
  const serves = ok(s);
  const unit = s.unit ?? ' km/h';
  const bottom =
    c.h > 150
      ? legend(
          c,
          (['ace', 'won', 'lost', 'fault'] as const).map((k) => ({
            name: NAMES[k],
            color: k === 'fault' ? c.theme.muted : COLORS[k],
          })),
        )
      : 0;
  const head = c.h > 120 ? 20 : 0;
  const inn = serves.filter((d) => d.result !== 'fault');
  const aces = serves.filter((d) => d.result === 'ace').length;
  const speeds = serves.map((d) => d.speed).filter((v): v is number => Number.isFinite(v));
  if (head)
    text(
      c,
      c.w / 2,
      14,
      [
        s.player,
        `${aces} ace${aces === 1 ? '' : 's'}`,
        `${percent(c, inn.length, serves.length)} in`,
        speeds.length ? `${c.fmt(Math.round(speeds.reduce((a, b) => a + b, 0) / speeds.length))}${unit}` : '',
      ]
        .filter(Boolean)
        .join(' · '),
      c.svg,
      { anchor: 'middle', size: 12, weight: 600, fill: c.theme.strong },
    );
  // The court of the receiver, its net at the bottom, in metres: doubles width 10.97, half length 11.885.
  const b = box(c.w - 4, c.h - head - bottom - 6, 13 / 15, 2, head + 2);
  const k = b.w / 13;
  const ground = svgEl('g', { 'data-part': 'ground' }, c.svg);
  const X = (m: number) => b.x + (1 + 1.37 + m) * k;
  const Y = (m: number) => b.y + (1 + 11.885 - m) * k;
  svgEl('rect', { x: b.x, y: b.y, width: b.w, height: b.h, rx: 6, fill: '#2f5f8f' }, ground);
  svgEl('rect', { x: X(-1.37), y: Y(11.885), width: 10.97 * k, height: 11.885 * k + 2 * k, fill: '#3d78b0' }, ground);
  const line = { ...LINE, 'stroke-opacity': 0.9 };
  svgEl('rect', { x: X(-1.37), y: Y(11.885), width: 10.97 * k, height: 11.885 * k, ...line }, ground);
  svgEl('path', { d: `M${X(0)} ${Y(11.885)}V${Y(0)}M${X(8.23)} ${Y(11.885)}V${Y(0)}`, ...line }, ground);
  svgEl('path', { d: `M${X(0)} ${Y(6.4)}H${X(8.23)}M${X(4.115)} ${Y(6.4)}V${Y(0)}`, ...line }, ground);
  svgEl('path', { d: `M${X(4.115)} ${Y(11.885)}v${k * 0.3}`, ...line }, ground);
  svgEl(
    'path',
    { d: `M${X(-1.6)} ${Y(0)}H${X(9.83)}`, stroke: '#f3f4f6', 'stroke-width': Math.max(2, k * 0.25) },
    ground,
  );
  [1, 2, 4, 5].forEach((i) =>
    svgEl(
      'path',
      { d: `M${X((i * 8.23) / 6)} ${Y(6.4)}V${Y(0)}`, ...line, 'stroke-dasharray': '3 4', 'stroke-opacity': 0.35 },
      ground,
    ),
  );
  if (k > 18)
    (['deuce', 'ad'] as const).forEach((side, h) =>
      (['Wide', 'Body', 'T'] as const).forEach((t, i) => {
        const n = inn.filter((d) => sideOf(d) === side && targetOf(d) === t).length;
        const at = h ? 5 - i : i;
        text(c, X(((at + 0.5) * 8.23) / 6), Y(0) - 6, k > 30 ? `${t} ${n}` : `${t[0]} ${n}`, ground, {
          anchor: 'middle',
          size: 10,
          fill: '#ffffff',
        });
      }),
    );
  const g = series(c);
  const r = Math.max(2.5, k * 0.17);
  serves.forEach((d, i) => {
    const x = X(clamp(d.x, -10, 110) * 0.0823);
    const y = Y(clamp(d.y, -5, 110) * 0.11885);
    const fault = d.result === 'fault';
    const e = svgEl(
      'circle',
      {
        cx: x,
        cy: y,
        r,
        fill: fault ? 'none' : COLORS[d.result],
        stroke: '#ffffff',
        'stroke-width': fault ? 1.4 : 1,
        'stroke-opacity': fault ? 0.8 : 1,
        'data-result': d.result,
      },
      g,
    );
    pop(c, e, x, y, i * 18);
    tips(c, e, NAMES[d.result], [
      {
        color: fault ? undefined : COLORS[d.result],
        name: `${sideOf(d) === 'deuce' ? 'Deuce' : 'Advantage'} side, ${targetOf(d)}`,
      },
      ...(d.speed !== undefined ? [{ name: 'speed', value: `${c.fmt(d.speed)}${unit}` }] : []),
    ]);
  });
}

export const serve: ChartDefinition<ServeSpec> = {
  draw,
  describe: (s) => {
    const all = ok(s);
    const count = (r: Serve['result']) => all.filter((d) => d.result === r).length;
    return `${s.player ?? 'Serves'}: ${all.length} serves, ${count('ace')} aces, ${count('fault')} faults, ${count('won')} points won, ${count('lost')} lost`;
  },
  table: (s) => [
    ['Side', 'Target', 'Result', 'Speed', 'Across', 'From net'],
    ...ok(s).map((d): Cell[] => [sideOf(d), targetOf(d), d.result, d.speed ?? null, d.x, d.y]),
  ],
};
