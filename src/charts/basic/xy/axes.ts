import { SIZE, text, type Ctx } from '../../../core/context.ts';
import { fit, svgEl, textWidth } from '../../../core/dom.ts';
import { labelStride } from '../../../core/scale.ts';
import { timeTicks } from '../../../core/time.ts';
import type { Plan } from './plan.ts';

/** Grid, axis labels and titles. */
export function drawAxes(c: Ctx, plan: Plan): void {
  const {
    s,
    n,
    H,
    F,
    axes,
    bottomLegend,
    domains,
    tick,
    tickW,
    angle,
    slope,
    m,
    L,
    R,
    T,
    B,
    value,
    band,
    centre,
    inside,
    times,
    timeX,
  } = plan;
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  /** Grid of an axis: its own option, else the one of the chart for the first axis. */
  const gridOf = (k: number) => {
    const g = axes[k].grid ?? (k === 0 ? s.grid !== false && { dashed: s.grid === 'dashed' } : false);
    return g === true ? {} : g || null;
  };
  if (!s.bare)
    axes.forEach((a, k) => {
      const grid = gridOf(k);
      domains[k].ticks.forEach((t, j) => {
        const p = value[k](t);
        const skip = H ? labelStride(domains[k].ticks.length, R - L, tickW(domains[k]) + 12) : 1;
        if (grid)
          svgEl(
            'line',
            {
              ...(H ? { x1: p, x2: p, y1: T, y2: B } : { x1: L, x2: R, y1: p, y2: p }),
              stroke: grid.color ?? c.theme.grid,
              'stroke-dasharray': grid.dashed ? '4 4' : undefined,
              'stroke-width': t === 0 ? 1.5 : 1,
              'data-axis': k,
            },
            back,
          );
        if (H) {
          if (j % skip === 0) text(c, inside(p, tick(k, t)), B + 18, tick(k, t), back, { anchor: 'middle' });
        } else
          text(c, a.side === 'right' ? R + 8 : L - 8, p + 4, tick(k, t), back, {
            anchor: a.side === 'right' ? 'start' : 'end',
          });
      });
    });
  if (s.bare) {
    /* no labels */
  } else if (times) {
    const t = timeTicks(times[0], times[n - 1], Math.max(2, Math.floor((R - L) / 90)), c.locale);
    const labels = t.ticks.map((v, j) => t.label(v, j === 0));
    const every = labelStride(labels.length, R - L, Math.max(0, ...labels.map((x) => textWidth(x, SIZE, F))) + 12);
    t.ticks.forEach((v, j) => {
      if (j % every) return;
      const x = timeX(v);
      svgEl('line', { x1: x, x2: x, y1: B, y2: B + 4, stroke: c.theme.grid }, back);
      text(c, inside(x, labels[j]), B + 18, labels[j], back, { anchor: 'middle' });
    });
  } else if (H) {
    const every = labelStride(n, B - T, 14);
    s.categories.forEach((x, i) => {
      if (i % every === 0) {
        const t = text(c, L - 8, centre(i) + 4, fit(x, m.l - 10, SIZE, F), back, { anchor: 'end' });
        if (t.textContent !== x) svgEl('title', {}, t, x);
      }
    });
  } else {
    const w = angle ? 15 : Math.max(24, ...s.categories.map((x) => textWidth(x, SIZE, F))) + 10;
    const every = labelStride(n, R - L, Math.min(w, 90));
    s.categories.forEach((x, i) => {
      if (i % every === 0 && angle) {
        const full = fit(x, 110 / Math.max(slope, 0.3), 11, F);
        const e = text(c, 0, 0, full, back, { anchor: 'end', size: 11 });
        e.setAttribute('transform', `translate(${centre(i) + 4} ${B + 12}) rotate(${angle})`);
        if (full !== x) svgEl('title', {}, e, x);
      } else if (i % every === 0) {
        const t = fit(x, every * band - 4, SIZE, F);
        text(c, inside(centre(i), t), B + 18, t, back, { anchor: 'middle' });
      }
    });
  }

  if (!s.bare) {
    if (s.xTitle)
      text(c, (L + R) / 2, c.h - bottomLegend - 4, s.xTitle, back, { anchor: 'middle', size: 11, fill: c.theme.muted });
    if (!H)
      axes.forEach((a) => {
        if (a.title)
          text(c, 0, 0, a.title, back, { anchor: 'middle', size: 11, fill: c.theme.muted }).setAttribute(
            'transform',
            `translate(${a.side === 'right' ? c.w - 4 : 12} ${(T + B) / 2}) rotate(-90)`,
          );
      });
  }
}
