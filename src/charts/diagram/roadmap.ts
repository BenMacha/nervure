import { inkOn, legend, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { RoadmapSpec, RoadmapStatus } from '../../specs/diagram.ts';
import { appear, grow, series, tips } from '../shared.ts';
import { scaled } from './scaled.ts';

const STATUS: Record<RoadmapStatus, [string, string]> = {
  done: ['#2a9d8f', 'Done'],
  doing: ['#4f7fd1', 'In progress'],
  planned: ['#98a2b3', 'Planned'],
  risk: ['#d1495b', 'At risk'],
};

/** Themes in rows, work as bars on the periods; bars of a theme that overlap take one more line. */
function draw(c0: Ctx, s: RoadmapSpec): void {
  const periods = Math.max(1, s.periods.length);
  const themes = [...new Set([...s.themes, ...s.items.map((i) => i.theme)])];
  if (!themes.length) return;
  const F = c0.theme.font;
  const items = s.items
    .filter((i) => Number.isFinite(i.start) && Number.isFinite(i.end))
    .map((i) => ({
      ...i,
      start: Math.max(0, Math.min(i.start, i.end)),
      end: Math.min(periods, Math.max(i.start, i.end)),
    }))
    .sort((a, b) => a.start - b.start);
  const line = new Map<(typeof items)[number], number>();
  const lines = themes.map((th) => {
    const ends: number[] = [];
    items
      .filter((i) => i.theme === th)
      .forEach((i) => {
        let k = ends.findIndex((e) => e <= i.start);
        if (k < 0) k = ends.push(0) - 1;
        ends[k] = i.end;
        line.set(i, k);
      });
    return Math.max(1, ends.length);
  });
  const used = [...new Set(items.map((i) => i.status ?? 'planned'))];
  const c1 = scaled(c0, 110 + periods * 70, lines.reduce((t, n) => t + n, 0) * 26 + 70);
  const foot = legend(
    c1,
    used.map((k) => ({ name: s.statusLabels?.[k] ?? STATUS[k][1], color: STATUS[k][0] })),
  );
  const c = { ...c1, h: c1.h - foot };
  const L = Math.min(c.w * 0.3, 16 + Math.max(0, ...themes.map((th) => textWidth(th, 12, F))));
  const head = 24;
  const unit = (c.w - L - 4) / periods;
  const X = (v: number) => L + v * unit;
  const lineH = (c.h - head) / lines.reduce((t, n) => t + n, 0);
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  s.periods.forEach((p, i) => {
    svgEl(
      'rect',
      {
        x: X(i) + 1,
        y: 0,
        width: Math.max(0, unit - 2),
        height: head - 6,
        rx: 4,
        fill: c.theme.grid,
        'fill-opacity': 0.6,
      },
      back,
    );
    text(c, X(i + 0.5), head - 11, fit(p, unit - 6, 11, F), back, {
      anchor: 'middle',
      size: 11,
      weight: 600,
      fill: c.theme.label,
    });
    if (i)
      svgEl('line', { x1: X(i), x2: X(i), y1: head, y2: c.h, stroke: c.theme.grid, 'stroke-dasharray': '3 3' }, back);
  });
  const g = series(c);
  let top = head;
  const tops = themes.map((th, i) => {
    const at = top;
    const h = lines[i] * lineH;
    const color = c.color(th, undefined, i);
    if (i) svgEl('line', { x1: 0, x2: c.w, y1: at, y2: at, stroke: c.theme.grid }, back);
    svgEl('rect', { x: 0, y: at + 3, width: 4, height: Math.max(0, h - 6), rx: 2, fill: color }, back);
    text(c, 10, at + Math.min(h / 2, lineH / 2) + 4, fit(th, L - 14, 12, F), back, {
      size: 12,
      weight: 700,
      fill: c.theme.strong,
    });
    top += h;
    return at;
  });
  items.forEach((it, i) => {
    const status = it.status ?? 'planned';
    const color = it.color ?? STATUS[status][0];
    const x0 = X(it.start) + 2;
    const w = Math.max(4, X(it.end) - X(it.start) - 4);
    const bh = Math.max(4, Math.min(24, lineH - 6));
    const y0 = tops[themes.indexOf(it.theme)] + (line.get(it) ?? 0) * lineH + (lineH - bh) / 2;
    const e = svgEl('g', { 'data-series': it.name, 'data-status': status }, g);
    svgEl(
      'rect',
      { x: x0, y: y0, width: w, height: bh, rx: bh / 2, fill: color, 'fill-opacity': status === 'planned' ? 0.55 : 1 },
      e,
    );
    if (w > 30 && bh >= 14)
      text(c, x0 + Math.min(10, bh / 2), y0 + bh / 2 + 4, fit(it.name, w - bh, 11, F), e, {
        size: 11,
        weight: 600,
        fill: inkOn(color),
      });
    grow(c, e, x0, y0, 'X', 150 + i * 50, 500);
    tips(c, e, it.name, [
      {
        color,
        name: s.statusLabels?.[status] ?? STATUS[status][1],
        value: `${s.periods[Math.floor(it.start)] ?? ''} – ${s.periods[Math.max(0, Math.ceil(it.end) - 1)] ?? ''}`,
      },
    ]);
  });
  if (s.now !== undefined && Number.isFinite(s.now) && s.now >= 0 && s.now <= periods) {
    const nx = X(s.now);
    const now = svgEl('g', { 'data-part': 'now' }, c.svg);
    svgEl(
      'line',
      { x1: nx, x2: nx, y1: head - 4, y2: c.h, stroke: '#d1495b', 'stroke-width': 1.5, 'stroke-opacity': 0.8 },
      now,
    );
    svgEl('circle', { cx: nx, cy: head - 4, r: 4, fill: '#d1495b' }, now);
    appear(c, now, 600);
  }
}

export const roadmap: ChartDefinition<RoadmapSpec> = {
  draw,
  describe: (s) =>
    s.themes
      .map(
        (th) =>
          `${th}: ${s.items
            .filter((i) => i.theme === th)
            .map((i) => i.name)
            .join(', ')}`,
      )
      .join('; '),
  table: (s) => [
    ['Theme', 'Item', 'Start', 'End', 'Status'],
    ...s.items.map((i) => [
      i.theme,
      i.name,
      s.periods[Math.floor(i.start)] ?? i.start,
      s.periods[Math.max(0, Math.ceil(i.end) - 1)] ?? i.end,
      i.status ?? 'planned',
    ]),
  ],
};
