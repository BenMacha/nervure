import { clickable, inkOn, type Ctx } from '../../../core/context.ts';
import { fit, nextId, svgEl } from '../../../core/dom.ts';
import type { Cell, ChartDefinition } from '../../../core/registry.ts';
import type { EnvelopesSpec } from '../../../specs/themes-living.ts';
import { grow, series, tips } from '../../shared.ts';
import { BAD, clamp, fin, GOOD, halo, label, nothing, pc, WATCH } from './kit.ts';

type Env = EnvelopesSpec['data'][number];
const list = (s: EnvelopesSpec) => (s.data ?? []).filter((d) => fin(d.budget) > 0);
/** Green within the pace of the month, amber ahead of it, red over the budget. */
const stateOf = (d: Env, elapsed: number | undefined) => {
  const f = fin(d.spent) / d.budget;
  return f > 1 ? BAD : elapsed != null ? (f > elapsed + 0.1 ? WATCH : GOOD) : f > 0.85 ? WATCH : GOOD;
};

function draw(c: Ctx, s: EnvelopesSpec): void {
  const data = list(s);
  if (!data.length) {
    nothing(c);
    return;
  }
  const elapsed = s.elapsed != null && Number.isFinite(s.elapsed) ? clamp(s.elapsed, 0, 1) : undefined;
  const n = data.length;
  const F = c.theme.font;
  // as many columns as keeps each envelope wider than high
  let cols = 1;
  for (let k = 1; k <= n; k++) {
    const w = c.w / k;
    const h = c.h / Math.ceil(n / k);
    cols = k;
    if (w / h < 1.9) break;
  }
  const rows = Math.ceil(n / cols);
  const cw = c.w / cols;
  const ch = c.h / rows;
  const g = series(c);
  data.forEach((d, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const pad = Math.min(10, cw * 0.08, ch * 0.08);
    const named = ch >= 70 && cw >= 80;
    const top = named ? 20 : 0;
    const w = Math.max(1, cw - 2 * pad);
    const h = Math.max(1, Math.min(w * 0.62, ch - 2 * pad - top - (named ? 18 : 0)));
    const x = col * cw + pad;
    const y = row * ch + pad + top + Math.max(0, (ch - 2 * pad - top - (named ? 18 : 0) - h) / 2);
    const color = stateOf(d, elapsed);
    const f = fin(d.spent) / d.budget;
    const e = svgEl('g', { 'data-series': d.name }, g);
    const id = nextId();
    const clip = svgEl('clipPath', { id }, e);
    svgEl('rect', { x, y, width: w, height: h, rx: 5 }, clip);
    svgEl(
      'rect',
      { x, y, width: w, height: h, rx: 5, fill: c.theme.surface, stroke: c.theme.grid, 'stroke-width': 1.5 },
      e,
    );
    // the money spent fills the envelope from the bottom
    const fill = svgEl(
      'rect',
      {
        x,
        y: y + h * (1 - clamp(f, 0, 1)),
        width: w,
        height: Math.max(0, h * clamp(f, 0, 1)),
        fill: color,
        opacity: 0.85,
        'clip-path': `url(#${id})`,
      },
      e,
    );
    grow(c, fill, x, y + h, 'Y', i * 70, 600);
    // the flap
    svgEl(
      'path',
      {
        d: `M${x + 2} ${y + 2}L${x + w / 2} ${y + h * 0.48}L${x + w - 2} ${y + 2}`,
        fill: 'none',
        stroke: c.theme.label,
        'stroke-width': 1.2,
        'stroke-linejoin': 'round',
        opacity: 0.6,
      },
      e,
    );
    svgEl(
      'rect',
      {
        x,
        y,
        width: w,
        height: h,
        rx: 5,
        fill: 'none',
        stroke: f > 1 ? BAD : c.theme.muted,
        'stroke-width': f > 1 ? 2.5 : 1.2,
      },
      e,
    );
    if (elapsed != null) {
      const py = y + h * (1 - elapsed);
      svgEl(
        'line',
        {
          x1: x - 3,
          x2: x + w + 3,
          y1: py,
          y2: py,
          stroke: c.theme.strong,
          'stroke-width': 1.5,
          'stroke-dasharray': '4 3',
        },
        e,
      );
    }
    const left = d.budget - fin(d.spent);
    const big = left >= 0 ? `${c.fmt(left)} left` : `${c.fmt(-left)} over`;
    const size = Math.max(9, Math.min(15, w / 9, h / 4));
    if (h >= 26 && w >= 50) {
      // on the money when it is high enough, else just above it
      const inside = f >= 0.35;
      const ty = inside ? y + h - Math.max(6, h * 0.14) : y + h * (1 - clamp(f, 0, 1)) - 6;
      const t = label(c, x + w / 2, ty, fit(big, w - 8, size, F), e, {
        anchor: 'middle',
        size,
        weight: 800,
        fill: inside ? inkOn(color) : c.theme.strong,
      });
      if (!inside) halo(c, t);
    }
    if (named) {
      label(c, x, y - 7, fit(d.name, w - 40, 12, F), e, { size: 12, weight: 700, fill: c.theme.strong });
      label(c, x + w, y - 7, pc(c, Math.round(f * 100), 0), e, {
        anchor: 'end',
        size: 11,
        weight: 700,
        fill: color === GOOD ? c.theme.muted : color,
      });
      label(c, x, y + h + 14, fit(`${c.fmt(fin(d.spent))} of ${c.fmt(d.budget)}`, w, 11, F), e, {
        size: 11,
        fill: c.theme.muted,
      });
    }
    tips(c, e, d.name, [
      { color, name: 'Spent', value: `${c.fmt(fin(d.spent))} of ${c.fmt(d.budget)}` },
      { name: left >= 0 ? 'Left' : 'Over', value: c.fmt(Math.abs(left)) },
      ...(elapsed != null ? [{ name: 'Month gone', value: pc(c, Math.round(elapsed * 100), 0) }] : []),
    ]);
    if (s.onItemClick) clickable(e, d.name, () => s.onItemClick!(d.name));
  });
}

export const envelopes: ChartDefinition<EnvelopesSpec> = {
  draw,
  describe: (s) => {
    const data = list(s);
    if (!data.length) return 'Budget envelopes, no data';
    const over = data.filter((d) => fin(d.spent) > d.budget);
    return `${data.length} budget envelopes, ${over.length} over budget${over.length ? `: ${over.map((d) => d.name).join(', ')}` : ''}`;
  },
  table: (s) => [
    ['Envelope', 'Budget', 'Spent', 'Left'],
    ...list(s).map((d): Cell[] => [d.name, d.budget, fin(d.spent), d.budget - fin(d.spent)]),
  ],
};
