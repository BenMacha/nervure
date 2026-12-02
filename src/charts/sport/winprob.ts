import { addMark, hover, legend, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import { areaPath, linePath } from '../../core/path.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { WinProbSpec } from '../../specs/sport.ts';
import { appear, grow, percent, series, tips } from '../shared.ts';
import { ball, clamp, versus } from './kit.ts';

const DRAW = '#9aa5ad';
/** Points in order, each chance between 0 and 1, the two together at most 1. */
export const chances = (s: WinProbSpec) =>
  s.data
    .filter((d) => Number.isFinite(d.minute))
    .sort((a, b) => a.minute - b.minute)
    .map((d) => {
      const home = clamp(d.home, 0, 1);
      return { minute: d.minute, home, away: Math.min(1 - home, clamp(d.away, 0, 1)) };
    });

function draw(c: Ctx, s: WinProbSpec): void {
  const F = c.theme.font;
  const sides = [s.home, s.away];
  const colors = sides.map((t, i) => c.color(t.name, t.color, i));
  const list = chances(s);
  const events = (s.events ?? []).filter((e) => Number.isFinite(e.minute));
  const goals = [0, 1].map((k) => events.filter((e) => (e.team === 'home') === !k).length);
  const g = series(c);
  versus(c, g, sides, colors, 16, events.length ? `${goals[0]} – ${goals[1]}` : '');
  const bottom =
    c.h > 170
      ? legend(c, [
          { name: s.home.name, color: colors[0] },
          { name: 'Draw', color: DRAW },
          { name: s.away.name, color: colors[1] },
        ])
      : 0;
  if (list.length < 2) return;
  const length = Math.max(s.length ?? 90, list[list.length - 1].minute);
  const L = 34;
  const R = c.w - 8;
  const T = 28 + (events.length && c.h > 140 ? 26 : 4);
  const B = c.h - bottom - 18;
  if (B - T < 10) return;
  const x = (m: number) => L + (clamp(m, 0, length) / length) * (R - L);
  const y = (v: number) => T + v * (B - T);
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  text(c, L - 5, y(0.5) + 4, '50 %', back, { anchor: 'end', size: 10 });
  for (let m = 0; m <= length; m += 15)
    text(c, x(m), B + 13, m === 45 ? 'HT' : `${m}'`, back, { anchor: 'middle', size: 10, fill: c.theme.muted });
  const plot = svgEl('g', { 'data-part': 'chances' }, g);
  svgEl('rect', { x: L, y: T, width: R - L, height: B - T, fill: DRAW, 'fill-opacity': 0.55 }, plot);
  const top = list.map((d): [number, number] => [x(d.minute), y(d.home)]);
  const low = list.map((d): [number, number] => [x(d.minute), y(1 - d.away)]);
  svgEl(
    'path',
    {
      d: areaPath(
        top,
        list.map((d): [number, number] => [x(d.minute), T]),
      ),
      fill: colors[0],
      'data-series': s.home.name,
    },
    plot,
  );
  svgEl(
    'path',
    {
      d: areaPath(
        list.map((d): [number, number] => [x(d.minute), B]),
        low,
      ),
      fill: colors[1],
      'data-series': s.away.name,
    },
    plot,
  );
  svgEl('path', { d: linePath(top), fill: 'none', stroke: c.theme.surface, 'stroke-width': 1.2 }, plot);
  svgEl('path', { d: linePath(low), fill: 'none', stroke: c.theme.surface, 'stroke-width': 1.2 }, plot);
  svgEl('line', { x1: x(45), x2: x(45), y1: T, y2: B, stroke: c.theme.surface, 'stroke-dasharray': '3 3' }, plot);
  svgEl(
    'line',
    { x1: L, x2: R, y1: y(0.5), y2: y(0.5), stroke: c.theme.surface, 'stroke-opacity': 0.6, 'stroke-dasharray': '2 4' },
    plot,
  );
  grow(c, plot, L, 0, 'X', 0, 1400);
  const cursor = svgEl(
    'line',
    { y1: T, y2: B, stroke: c.theme.strong, 'stroke-width': 1.5, opacity: 0, 'pointer-events': 'none' },
    g,
  );
  const rowsAt = (d: (typeof list)[number]) => [
    { color: colors[0], name: s.home.name, value: percent(c, d.home, 1) },
    { color: DRAW, name: 'Draw', value: percent(c, 1 - d.home - d.away, 1) },
    { color: colors[1], name: s.away.name, value: percent(c, d.away, 1) },
  ];
  list.forEach((d) =>
    addMark(c, {
      x: x(d.minute),
      y: T,
      title: `${d.minute}'`,
      rows: rowsAt(d),
      label: `${d.minute}': ${rowsAt(d)
        .map((r) => `${r.name} ${r.value}`)
        .join(', ')}`,
    }),
  );
  hover(
    c,
    plot,
    (mx, my) => {
      const m = ((mx - L) / (R - L)) * length;
      const d = list.reduce((best, p) => (Math.abs(p.minute - m) < Math.abs(best.minute - m) ? p : best), list[0]);
      cursor.setAttribute('x1', String(x(d.minute)));
      cursor.setAttribute('x2', String(x(d.minute)));
      cursor.setAttribute('opacity', '0.7');
      c.tip(mx, my, `${d.minute}'`, rowsAt(d));
    },
    () => cursor.setAttribute('opacity', '0'),
  );
  if (T < 40) return;
  let end = -Infinity;
  events.forEach((e, i) => {
    const px = x(e.minute);
    const k = e.team === 'home' ? 0 : 1;
    const mark = svgEl('g', { 'data-part': 'goal' }, g);
    svgEl(
      'line',
      { x1: px, x2: px, y1: T - 12, y2: B, stroke: c.theme.strong, 'stroke-opacity': 0.5, 'stroke-dasharray': '2 2' },
      mark,
    );
    ball(mark, px, T - 12, 6);
    const label = fit(`${e.label} ${e.minute}'`, 110, 10, F);
    const w = textWidth(label, 10, F);
    if (px - w / 2 > end + 4 && c.w > 260) {
      text(c, clamp(px, L + w / 2, R - w / 2), T - 22, label, mark, {
        anchor: 'middle',
        size: 10,
        weight: 600,
        fill: colors[k],
      });
      end = px + w / 2;
    }
    appear(c, mark, 1200 + i * 150);
    tips(c, mark, `${e.minute}' ${e.label}`, [{ color: colors[k], name: 'goal', value: sides[k].name }]);
  });
}

export const winprob: ChartDefinition<WinProbSpec> = {
  draw,
  describe: (s) => {
    const list = chances(s);
    const last = list[list.length - 1];
    return `Chances of ${s.home.name} against ${s.away.name}${
      last
        ? `; at ${last.minute}': ${s.home.name} ${Math.round(last.home * 100)} %, ${s.away.name} ${Math.round(last.away * 100)} %`
        : ''
    }`;
  },
  table: (s) => [
    ['Minute', s.home.name, 'Draw', s.away.name],
    ...chances(s).map((d): Cell[] => [d.minute, d.home, Math.round((1 - d.home - d.away) * 1000) / 1000, d.away]),
  ],
};
