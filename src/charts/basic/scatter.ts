import {
  addMark,
  clickable,
  hover,
  isNum,
  legend,
  note,
  refLine,
  said,
  SIZE,
  text,
  type Ctx,
} from '../../core/context.ts';
import { svgEl, textWidth } from '../../core/dom.ts';
import { linear, niceDomain } from '../../core/scale.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { ScatterSpec, ScatterPoint } from '../../types.ts';
import { canvas2d, paintDots } from './dense.ts';

/** Above this many points, `render: 'auto'` paints them on a canvas. */
const DENSE = 3000;

function draw(c: Ctx, s: ScatterSpec): void {
  const groups = [...new Set(s.data.map((p) => p.group).filter((g): g is string => !!g))];
  const paint = (p: ScatterPoint) =>
    p.group ? c.color(p.group, p.color ?? s.color, groups.indexOf(p.group)) : c.color(p.label, p.color ?? s.color, 0);
  const bottom =
    s.legend && groups.length > 1
      ? legend(
          c,
          groups.map((name) => {
            const p = s.data.find((x) => x.group === name)!;
            return { name, color: paint(p) };
          }),
          true,
        )
      : 0;
  const xs = [...s.data.map((p) => p.x), ...c.lines.flatMap((l) => (typeof l.at === 'number' ? [l.at] : []))];
  const ys = [...s.data.map((p) => p.y), ...c.lines.flatMap((l) => (isNum(l.value) ? [l.value] : []))];
  const X = niceDomain(xs, { count: Math.max(2, Math.floor(c.w / 110)) });
  const Y = niceDomain(ys, { count: Math.max(2, Math.floor(c.h / 60)) });
  const L = 18 + Math.max(0, ...Y.ticks.map((t) => textWidth(c.fmt(t), SIZE, c.theme.font))) + (s.yLabel ? 16 : 0);
  const R = c.w - 20;
  const T = 20;
  const B = c.h - bottom - (s.xLabel ? 46 : 28);
  const x = linear(X, L + 16, R - 16);
  const y = linear(Y, B - 12, T + 12);
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  Y.ticks.forEach((t) => {
    svgEl('line', { x1: L, x2: R, y1: y(t), y2: y(t), stroke: c.theme.grid }, back);
    text(c, L - 8, y(t) + 4, c.fmt(t), back, { anchor: 'end' });
  });
  X.ticks.forEach((t) => {
    svgEl('line', { x1: x(t), x2: x(t), y1: T, y2: B, stroke: c.theme.grid }, back);
    text(c, x(t), B + 18, c.fmt(t), back, { anchor: 'middle' });
  });
  if (s.xLabel)
    text(c, (L + R) / 2, c.h - bottom - 6, s.xLabel, back, { anchor: 'middle', fill: c.theme.muted, size: 11 });
  if (s.yLabel)
    text(c, 0, 0, s.yLabel, back, { anchor: 'middle', fill: c.theme.muted, size: 11 }).setAttribute(
      'transform',
      `translate(12 ${(T + B) / 2}) rotate(-90)`,
    );
  const marks = svgEl('g', { 'data-part': 'series' }, c.svg);
  const guide = svgEl(
    'line',
    { y1: T, y2: B, stroke: c.theme.muted, 'stroke-dasharray': '3 3', visibility: 'hidden', 'data-part': 'guide' },
    c.svg,
  );
  const visible = s.data.filter((p) => !p.group || !c.hidden.has(p.group));
  const shown = [...visible].sort((a, b) => (b.r ?? 0) - (a.r ?? 0));
  const radius = (p: ScatterPoint) => p.radius ?? 4 + (Math.max(0, Math.min(100, p.r ?? 0)) / 100) * 14;
  const linesOf = (p: ScatterPoint) => s.tooltip?.(p, (v) => c.fmt(v)) ?? [p.label, `${c.fmt(p.x)} · ${c.fmt(p.y)}`];
  const tip = (p: ScatterPoint, px = x(p.x), py = y(p.y)) => {
    const lines = linesOf(p);
    c.tip(
      px,
      py,
      lines[0] ?? '',
      lines.slice(1).map((name) => ({ name })),
    );
  };
  c.synced((k) => {
    guide.setAttribute('visibility', 'hidden');
    c.hide();
    const at = typeof k === 'number' ? k : Number(k);
    if (k === null || !Number.isFinite(at) || at < X.min || at > X.max || !visible.length) return;
    const near = visible.reduce((a, b) => (Math.abs(b.x - at) < Math.abs(a.x - at) ? b : a));
    for (const end of ['x1', 'x2']) guide.setAttribute(end, String(x(at)));
    guide.setAttribute('visibility', 'visible');
    tip(near);
  });
  const dots = new Map<ScatterPoint, SVGCircleElement>();
  // many points: painted on a canvas inside the SVG, axes and labels stay SVG
  const mode = s.render ?? 'auto';
  const canvas = mode === 'svg' || (mode === 'auto' && shown.length <= DENSE) ? null : canvas2d();
  if (canvas) {
    const onClick = s.onPointClick;
    paintDots(
      c,
      canvas,
      shown.map((p) => ({
        x: x(p.x),
        y: y(p.y),
        r: radius(p),
        color: paint(p),
        alpha: p.color || p.group ? 0.6 : 0.35,
        item: p,
      })),
      { L, R, T, B },
      {
        label: `${shown.length} points`,
        tip: (d) => {
          tip(d.item, d.x, d.y);
          c.sync(d.item.x);
        },
        click:
          onClick &&
          ((d) => {
            if (d.item.id !== undefined) onClick(d.item);
          }),
      },
    );
  }
  (canvas ? [] : shown).forEach((p, i) => {
    const color = paint(p);
    const active = !!s.onPointClick && p.id !== undefined;
    const dot = svgEl(
      'circle',
      {
        cx: x(p.x),
        cy: y(p.y),
        r: radius(p),
        fill: color,
        'fill-opacity': p.color || p.group ? 0.6 : 0.35,
        stroke: color,
        'stroke-opacity': 0.8,
      },
      marks,
    );
    dots.set(p, dot);
    if (active) clickable(dot, p.label, () => s.onPointClick!(p));
    hover(
      c,
      dot,
      (px, py) => {
        tip(p, px, py);
        c.sync(p.x);
      },
      () => {
        c.sync(null);
      },
    );
    if (c.anim) {
      dot.style.transformOrigin = `${x(p.x)}px ${y(p.y)}px`;
      c.animate(dot, [{ transform: 'scale(0)' }, { transform: 'none' }], 500, Math.min(600, i * 12));
    }
  });
  if (s.labels)
    shown.forEach((p) => {
      text(c, x(p.x), y(p.y) - (p.radius ?? 6) - 4, p.label, marks, { anchor: 'middle', size: 10 });
    });
  // keyboard: points from left to right, one list by group
  [...visible]
    .sort((a, b) => a.x - b.x)
    .forEach((p) => {
      const [title = '', ...rest] = linesOf(p);
      const rows = rest.map((name) => ({ name }));
      const mark = { el: dots.get(p), x: x(p.x), y: y(p.y), title, rows };
      addMark(
        c,
        { ...mark, label: said(p.group ? `${p.group}, ${title}` : title, rows) },
        Math.max(0, groups.indexOf(p.group ?? '')),
      );
    });
  c.lines.forEach((l) => {
    if (typeof l.at === 'number') refLine(c, l, x(l.at), true, { L, R, T, B });
    else if (isNum(l.value)) refLine(c, l, y(l.value), false, { L, R, T, B });
  });
  c.notes.forEach((v) => {
    if (typeof v.at === 'number') note(c, x(v.at), y(v.value), v);
  });
}

export const scatter: ChartDefinition<ScatterSpec> = {
  draw,
  describe: (s) => `${s.data.length} points`,
  table: (s) => [['Label', 'X', 'Y', 'Group'], ...s.data.map((p) => [p.label, p.x, p.y, p.group ?? ''])],
};
