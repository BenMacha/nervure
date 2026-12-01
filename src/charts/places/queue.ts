import { clickable, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { QueueSpec } from '../../specs/places.ts';
import { scaled } from '../diagram/scaled.ts';
import { appear, series, tips } from '../shared.ts';
import { AMBER, GREEN, RED, num, person } from './kit.ts';

const counters = (s: QueueSpec) =>
  (s.counters ?? []).map((x) => {
    const waiting = Math.max(0, Math.round(num(x.waiting)));
    const open = x.open !== false;
    return { ...x, waiting: open ? waiting : 0, open, wait: open ? waiting * Math.max(0, num(x.minutes, 2)) : 0 };
  });
const waitColor = (m: number) => (m < 5 ? GREEN : m < 15 ? AMBER : RED);

function draw(c0: Ctx, s: QueueSpec): void {
  const list = counters(s);
  if (!list.length) return;
  const c = scaled(c0, Math.min(list.length, 8) * 58, 200);
  const F = c.theme.font;
  const cw = c.w / list.length;
  const desk = 44;
  const foot = 36;
  const avail = Math.max(10, c.h - desk - foot - 8);
  const most = Math.max(1, ...list.map((x) => x.waiting));
  const ph = Math.max(9, Math.min(24, avail / most));
  const fits = Math.max(1, Math.floor(avail / ph));
  // As long as the longest queue, the whole in the middle of the height.
  const used = Math.min(avail, Math.max(4, Math.min(most, fits)) * ph);
  const H = desk + 8 + used + foot;
  const dy = Math.max(0, (c.h - 8 - H) / 2);
  const back = svgEl('g', { 'data-part': 'axes', transform: `translate(0 ${dy})` }, c.svg);
  const g = series(c);
  g.setAttribute('transform', `translate(0 ${dy})`);
  list.forEach((x, i) => {
    const cx = (i + 0.5) * cw;
    const e = svgEl('g', { 'data-series': x.name }, g);
    const dw = Math.min(cw * 0.8, 64);
    const off = x.open ? c.theme.strong : c.theme.muted;
    // The agent behind the desk, then the desk.
    if (x.open) person(e, cx, 22, 16, c.theme.muted);
    svgEl(
      'rect',
      { x: cx - dw / 2, y: 22, width: dw, height: 12, rx: 3, fill: x.open ? c.theme.strong : c.theme.grid },
      e,
    );
    text(c, cx, desk + 0, fit(x.name, cw - 4, 11, F), e, { anchor: 'middle', size: 11, weight: 600, fill: off });
    const col = desk + 8;
    if (x.open) {
      svgEl(
        'path',
        {
          d: `M${cx - ph * 0.6} ${col}V${col + used}M${cx + ph * 0.6} ${col}V${col + used}`,
          stroke: c.theme.grid,
          'stroke-dasharray': '3 3',
        },
        back,
      );
      const shown = Math.min(x.waiting, x.waiting > fits ? fits - 1 : fits);
      for (let j = 0; j < shown; j++) {
        const p = person(e, cx, col + (j + 1) * ph - 1, ph * 0.85, c.theme.palette[0]);
        appear(c, p, Math.min(1200, i * 60 + (shown - j) * 50), 250);
      }
      if (shown < x.waiting)
        text(c, cx, col + fits * ph - 2, `+${x.waiting - shown}`, e, {
          anchor: 'middle',
          size: 11,
          weight: 700,
          fill: c.theme.strong,
        });
      const color = waitColor(x.wait);
      text(c, cx, H - 18, `${c.fmt(x.wait)} min`, e, { anchor: 'middle', size: 13, weight: 700, fill: color });
      text(c, cx, H - 4, `${x.waiting} waiting`, e, { anchor: 'middle', size: 10, fill: c.theme.muted });
    } else {
      svgEl(
        'path',
        { d: `M${cx - dw / 2} 22l${dw} 12M${cx + dw / 2} 22l${-dw} 12`, stroke: c.theme.muted, 'stroke-width': 1.5 },
        e,
      );
      text(c, cx, H - 18, 'Closed', e, { anchor: 'middle', size: 12, fill: c.theme.muted });
    }
    svgEl('rect', { x: cx - cw / 2, y: 0, width: cw, height: H, fill: 'transparent' }, e);
    tips(
      c,
      e,
      x.name,
      x.open
        ? [{ color: waitColor(x.wait), name: `${x.waiting} waiting`, value: `${c.fmt(x.wait)} min` }]
        : [{ name: 'Closed' }],
    );
    if (s.onItemClick) clickable(e, x.name, () => s.onItemClick?.(x.name));
  });
}

export const queue: ChartDefinition<QueueSpec> = {
  draw,
  describe: (s) => {
    const l = counters(s);
    const top = l.reduce((a, x) => (x.wait > a.wait ? x : a), { name: '', wait: -1 });
    return `${l.reduce((t, x) => t + x.waiting, 0)} people waiting at ${l.filter((x) => x.open).length} open counters${top.wait > 0 ? `, longest wait ${top.wait} min at ${top.name}` : ''}`;
  },
  table: (s) => [
    ['Counter', 'Open', 'Waiting', 'Wait (min)'],
    ...counters(s).map((x): Cell[] => [x.name, x.open ? 'yes' : 'no', x.waiting, x.wait]),
  ],
};
