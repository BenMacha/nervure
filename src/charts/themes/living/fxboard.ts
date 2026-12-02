import { clickable, text, type Ctx } from '../../../core/context.ts';
import { fit, svgEl, textWidth } from '../../../core/dom.ts';
import { linePath } from '../../../core/path.ts';
import type { Cell, ChartDefinition } from '../../../core/registry.ts';
import type { FxBoardSpec } from '../../../specs/themes-living.ts';
import { appear, series, tips, trace } from '../../shared.ts';
import { BAD, fin, GOOD, label, nothing, signed } from './kit.ts';

type Rate = FxBoardSpec['data'][number];
const rates = (s: FxBoardSpec) => (s.data ?? []).filter((d) => Number.isFinite(d.rate) && d.rate > 0);
const path = (d: Rate) => (d.history ?? []).filter((v) => Number.isFinite(v) && v > 0);
/** Move over the history, in %. */
const moveOf = (d: Rate): number | null => {
  const h = path(d);
  return h.length > 1 ? (d.rate / h[0] - 1) * 100 : null;
};
/** An amount in a currency, with its symbol when the browser knows it. */
function money(c: Ctx, v: number, code: string): string {
  const digits = v >= 1000 ? 0 : v >= 10 ? 2 : 4;
  try {
    return new Intl.NumberFormat(c.locale, {
      style: 'currency',
      currency: code,
      maximumFractionDigits: digits,
      minimumFractionDigits: Math.min(2, digits),
    }).format(v);
  } catch {
    return `${new Intl.NumberFormat(c.locale, { maximumFractionDigits: digits }).format(v)} ${code}`;
  }
}

function draw(c: Ctx, s: FxBoardSpec): void {
  const data = rates(s);
  if (!data.length) {
    nothing(c);
    return;
  }
  const F = c.theme.font;
  const amount = fin(s.amount, 1) || 1;
  const head = c.h >= 120 ? 26 : 0;
  const rh = Math.max(4, Math.min(40, (c.h - head - 4) / data.length));
  const size = Math.max(8, Math.min(14, rh * 0.42));
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  if (head)
    text(c, 4, 16, `${money(c, amount, s.base)} is worth`, back, { size: 12, weight: 700, fill: c.theme.strong });
  const codeW = textWidth('WWW', size, F) + 14;
  const valueW = Math.max(...data.map((d) => textWidth(money(c, d.rate * amount, d.code), size + 1, F))) + 10;
  const moveW = textWidth('+00,0 %', size, F) + 6;
  const spark = c.w >= 300 ? Math.min(140, c.w * 0.22) : 0;
  const R = c.w - 4;
  const g = series(c);
  data.forEach((d, i) => {
    const y = head + i * rh;
    const row = svgEl('g', { 'data-series': d.code }, g);
    svgEl('rect', { x: 0, y, width: c.w, height: rh, fill: i % 2 ? 'transparent' : c.theme.grid, opacity: 0.45 }, row);
    const mid = y + rh / 2 + size * 0.36;
    if (rh >= 12) {
      svgEl(
        'rect',
        { x: 4, y: y + rh / 2 - size * 0.85, width: codeW, height: size * 1.7, rx: 4, fill: c.theme.strong },
        row,
      );
      label(c, 4 + codeW / 2, mid, d.code, row, { anchor: 'middle', size, weight: 800, fill: c.theme.surface });
    }
    const move = moveOf(d);
    let x = R;
    if (move != null && rh >= 12) {
      label(c, x, mid, signed(c, move, 2), row, { anchor: 'end', size, weight: 700, fill: move >= 0 ? GOOD : BAD });
      x -= moveW + 8;
    }
    const h = path(d);
    if (spark && h.length > 1 && rh >= 16) {
      const lo = Math.min(...h);
      const hi = Math.max(...h);
      const pts = h.map((v, k): [number, number] => [
        x - spark + (k / (h.length - 1)) * spark,
        y + rh - 5 - ((v - lo) / (hi - lo || 1)) * (rh - 10),
      ]);
      const line = svgEl(
        'path',
        {
          d: linePath(pts),
          fill: 'none',
          stroke: (move ?? 0) >= 0 ? GOOD : BAD,
          'stroke-width': 1.6,
          'stroke-linejoin': 'round',
        },
        row,
      );
      trace(c, line, i * 60, 700);
      x -= spark + 12;
    }
    if (rh >= 10)
      label(c, x, mid, money(c, d.rate * amount, d.code), row, {
        anchor: 'end',
        size: size + 1,
        weight: 700,
        fill: c.theme.strong,
      });
    const room = x - valueW - (codeW + 14);
    if (d.name && room > 30 && rh >= 12)
      label(c, codeW + 14, mid, fit(d.name, room, size, F), row, { size, fill: c.theme.label });
    appear(c, row, i * 50, 300);
    tips(c, row, `${d.code}${d.name ? `, ${d.name}` : ''}`, [
      { name: `${money(c, amount, s.base)} =`, value: money(c, d.rate * amount, d.code) },
      { name: `1 ${d.code} =`, value: money(c, 1 / d.rate, s.base) },
      ...(move != null ? [{ color: move >= 0 ? GOOD : BAD, name: 'Move', value: signed(c, move, 2) }] : []),
    ]);
    if (s.onItemClick) clickable(row, d.code, () => s.onItemClick!(d.code));
  });
}

export const fxboard: ChartDefinition<FxBoardSpec> = {
  draw,
  describe: (s) => {
    const data = rates(s);
    if (!data.length) return 'Exchange rates, no data';
    return `Exchange rates of ${s.base} against ${data.length} currencies: ${data.map((d) => `${d.code} ${d.rate}`).join(', ')}`;
  },
  table: (s) => [
    ['Currency', 'Name', `Rate for 1 ${s.base ?? ''}`.trim(), 'Move %'],
    ...rates(s).map((d): Cell[] => {
      const m = moveOf(d);
      return [d.code, d.name ?? '', d.rate, m == null ? null : Math.round(m * 100) / 100];
    }),
  ],
};
