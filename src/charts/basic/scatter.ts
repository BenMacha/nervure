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
import { axisDomain, linear, logarithmic, type Domain } from '../../core/scale.ts';
import { toFormatter } from '../../core/format.ts';
import { marker } from '../../core/marker.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { AxisScale, ScatterSpec, ScatterPoint } from '../../types.ts';
import { canvas2d, paintDots } from './dense.ts';

/** Above this many points, `render: 'auto'` paints them on a canvas. */
const DENSE = 3000;

function draw(c: Ctx, s: ScatterSpec): void {
  const groups = [...new Set(s.data.map((p) => p.group).filter((g): g is string => !!g))];
  const order = new Map(s.data.map((p, i) => [p, i]));
  // a colour of its own, else the chart's colour, or the one worked out from the point
  const given = (p: ScatterPoint) =>
    p.color ?? (typeof s.color === 'function' ? s.color(p.y, order.get(p) ?? 0, p.label) : s.color);
  const paint = (p: ScatterPoint) =>
    p.group ? c.color(p.group, given(p), groups.indexOf(p.group)) : c.color(p.label, given(p), 0);
  const shapeOf = (p: ScatterPoint) => p.shape ?? s.shape;
  const bottom =
    s.legend && groups.length > 1
      ? legend(
          c,
          groups.map((name) => {
            const p = s.data.find((x) => x.group === name)!;
            return { name, color: paint(p), shape: shapeOf(p) };
          }),
          true,
        )
      : 0;
  const xs = [...s.data.map((p) => p.x), ...c.lines.flatMap((l) => (typeof l.at === 'number' ? [l.at] : []))];
  const ys = [...s.data.map((p) => p.y), ...c.lines.flatMap((l) => (isNum(l.value) ? [l.value] : []))];
  const xa = s.xAxis ?? {};
  const ya = s.yAxis ?? {};
  const X = axisDomain(xs, xa, Math.max(2, Math.floor(c.w / 110)));
  const Y = axisDomain(ys, ya, Math.max(2, Math.floor(c.h / 60)));
  const writer = (a: AxisScale) => {
    const f = a.format ? toFormatter(a.format, c.locale) : c.fmt;
    return (t: number, d: Domain) => a.tickFormat?.(t, d.ticks.indexOf(t)) ?? f(t);
  };
  const [xTick, yTick] = [writer(xa), writer(ya)];
  const xTitle = xa.title ?? s.xLabel;
  const yTitle = ya.title ?? s.yLabel;
  const centred = !!s.center;
  const yWide = Math.max(0, ...Y.ticks.map((t) => textWidth(yTick(t, Y), SIZE, c.theme.font)));
  const L = centred ? 20 : 18 + yWide + (yTitle ? 16 : 0);
  const R = c.w - 20;
  const T = 20;
  const B = Math.max(T + 10, c.h - bottom - (centred ? 20 : xTitle ? 46 : 28));
  c.area = { x: L, y: T, width: R - L, height: B - T };
  const x = (xa.scale === 'log' ? logarithmic : linear)(X, L + 16, R - 16);
  const y = (ya.scale === 'log' ? logarithmic : linear)(Y, B - 12, T + 12);
  // `center`: the axes cross at zero, or at the nearest end when zero is out of the range
  const x0 = x(Math.min(X.max, Math.max(X.min, 0)));
  const y0 = y(Math.min(Y.max, Math.max(Y.min, 0)));
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  const gridOf = (a: AxisScale) => (a.grid === undefined || a.grid === true ? {} : a.grid || null);
  const [xGrid, yGrid] = [gridOf(xa), gridOf(ya)];
  const line = (g: { dashed?: boolean; color?: string }, at: Record<string, number>) =>
    svgEl('line', { ...at, stroke: g.color ?? c.theme.grid, 'stroke-dasharray': g.dashed ? '4 4' : undefined }, back);
  Y.ticks.forEach((t) => {
    if (yGrid) line(yGrid, { x1: L, x2: R, y1: y(t), y2: y(t) });
    if (centred && y(t) === y0) return;
    text(c, centred ? x0 - 6 : L - 8, y(t) + 4, yTick(t, Y), back, { anchor: 'end' });
  });
  X.ticks.forEach((t) => {
    if (xGrid) line(xGrid, { x1: x(t), x2: x(t), y1: T, y2: B });
    if (centred && x(t) === x0) return;
    text(c, x(t), centred ? y0 + 16 : B + 18, xTick(t, X), back, { anchor: 'middle' });
  });
  if (centred) {
    svgEl('line', { x1: L, x2: R, y1: y0, y2: y0, stroke: c.theme.muted, 'data-part': 'x-axis' }, back);
    svgEl('line', { x1: x0, x2: x0, y1: T, y2: B, stroke: c.theme.muted, 'data-part': 'y-axis' }, back);
  }
  if (xTitle)
    text(c, centred ? R : (L + R) / 2, centred ? y0 - 6 : c.h - bottom - 6, xTitle, back, {
      anchor: centred ? 'end' : 'middle',
      fill: c.theme.muted,
      size: 11,
    });
  if (yTitle) {
    if (centred) text(c, x0 + 6, T + 4, yTitle, back, { fill: c.theme.muted, size: 11 });
    else
      text(c, 0, 0, yTitle, back, { anchor: 'middle', fill: c.theme.muted, size: 11 }).setAttribute(
        'transform',
        `translate(12 ${(T + B) / 2}) rotate(-90)`,
      );
  }
  const marks = svgEl('g', { 'data-part': 'series' }, c.svg);
  const guide = svgEl(
    'line',
    { y1: T, y2: B, stroke: c.theme.muted, 'stroke-dasharray': '3 3', visibility: 'hidden', 'data-part': 'guide' },
    c.svg,
  );
  const placed = (p: ScatterPoint) => (xa.scale !== 'log' || p.x > 0) && (ya.scale !== 'log' || p.y > 0);
  const visible = s.data.filter((p) => (!p.group || !c.hidden.has(p.group)) && placed(p));
  const shown = [...visible].sort((a, b) => (b.r ?? 0) - (a.r ?? 0));
  const radius = (p: ScatterPoint) => p.radius ?? 4 + (Math.max(0, Math.min(100, p.r ?? 0)) / 100) * 14;
  const linesOf = (p: ScatterPoint) => s.tooltip?.(p, (v) => c.fmt(v)) ?? [p.label, `${c.fmt(p.x)} · ${c.fmt(p.y)}`];
  const pointOf = (p: ScatterPoint) => ({
    series: p.group,
    label: p.label,
    value: p.y,
    index: s.data.indexOf(p),
    item: p,
    color: paint(p),
  });
  const tip = (p: ScatterPoint, px = x(p.x), py = y(p.y)) => {
    const lines = linesOf(p);
    c.tip(
      px,
      py,
      lines[0] ?? '',
      lines.slice(1).map((name) => ({ name })),
      pointOf(p),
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
  const dots = new Map<ScatterPoint, SVGElement>();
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
        alpha: p.color || p.group || typeof s.color === 'function' ? 0.6 : 0.35,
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
    const dot = marker(
      shapeOf(p),
      x(p.x),
      y(p.y),
      radius(p),
      {
        fill: color,
        'fill-opacity': p.color || p.group || typeof s.color === 'function' ? 0.6 : 0.35,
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
      const mark = { el: dots.get(p), x: x(p.x), y: y(p.y), title, rows, point: pointOf(p) };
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
