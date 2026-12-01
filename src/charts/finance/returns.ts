import { inkOn, isNum, SIZE, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { ReturnsSpec, YearReturns } from '../../specs/finance.ts';
import { appear, series, tips } from '../shared.ts';
import { DOWN, UP } from './prices.ts';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Return of a year, months compounded, in %; null when no month has one. */
export function yearReturn(y: YearReturns): number | null {
  const months = (y.months ?? []).slice(0, 12).filter(isNum);
  if (!months.length) return null;
  return (months.reduce((all, m) => all * (1 + m / 100), 1) - 1) * 100;
}

function draw(c: Ctx, s: ReturnsSpec): void {
  const years = s.data ?? [];
  if (!years.length) return;
  const up = s.up ?? UP;
  const down = s.down ?? DOWN;
  const F = c.theme.font;
  const write = (v: number) =>
    s.format
      ? c.fmt(v)
      : `${v > 0 ? '+' : ''}${new Intl.NumberFormat(c.locale, { maximumFractionDigits: 1, minimumFractionDigits: 1 }).format(v)}`;
  const names = years.map((y) => String(y.year));
  const L = 10 + Math.min(c.w * 0.2, Math.max(0, ...names.map((n) => textWidth(n, SIZE, F))));
  const T = 20;
  const B = c.h - 4;
  const gap = Math.min(8, c.w * 0.015);
  const W = Math.max(0, (c.w - L - 4 - gap) / 13);
  const H = Math.max(0, (B - T) / years.length);
  const totals = years.map(yearReturn);
  const all = years.flatMap((y) => (y.months ?? []).slice(0, 12)).filter(isNum);
  const most = Math.max(0.0001, ...all.map(Math.abs));
  const mostYear = Math.max(0.0001, ...totals.filter(isNum).map(Math.abs));
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  const every = W < 22 ? 3 : W < 30 ? 2 : 1;
  [...MONTHS, 'Year'].forEach((m, j) => {
    const x = L + j * W + (j === 12 ? gap : 0) + W / 2;
    if (j === 12 || j % every === 0)
      text(c, x, T - 7, fit(W < 30 ? (j < 12 ? m[0] : 'Yr') : m, Math.max(W, 12) + 4, 11, F), back, {
        anchor: 'middle',
        size: 11,
        weight: j === 12 ? 700 : undefined,
      });
  });
  names.forEach((n, i) => {
    if (H >= 9) text(c, L - 8, T + (i + 0.5) * H + 4, n, back, { anchor: 'end', size: H < 14 ? 10 : SIZE });
  });
  const g = series(c);
  const cell = (i: number, j: number, v: number | null, scale: number, title: string) => {
    const x = L + j * W + (j === 12 ? gap : 0);
    const y = T + i * H;
    const color = isNum(v) ? (v >= 0 ? up : down) : c.theme.grid;
    const strength = isNum(v) ? 0.12 + 0.88 * Math.min(1, Math.abs(v) / scale) : 0.5;
    const e = svgEl(
      'rect',
      {
        x: x + 1,
        y: y + 1,
        width: Math.max(0, W - 2),
        height: Math.max(0, H - 2),
        rx: Math.min(3, W / 6),
        fill: color,
        'fill-opacity': strength,
        'data-value': isNum(v) ? Math.round(v * 100) / 100 : undefined,
      },
      g,
    );
    appear(c, e, Math.min(700, (i * 13 + j) * 8), 300);
    tips(c, e, title, [
      { color: isNum(v) ? color : undefined, name: 'Return', value: isNum(v) ? `${write(v)} %` : '–' },
    ]);
    const label = isNum(v) ? write(v) : '';
    if (label && W >= textWidth(label, 10, F) + 4 && H >= 14) {
      const t = text(c, x + W / 2, y + H / 2 + 3.5, label, g, {
        anchor: 'middle',
        size: 10,
        weight: j === 12 ? 700 : undefined,
        fill: strength > 0.72 ? inkOn(color) : c.theme.strong,
      });
      t.setAttribute('pointer-events', 'none');
      appear(c, t, Math.min(700, (i * 13 + j) * 8) + 100, 300);
    }
  };
  years.forEach((y, i) => {
    for (let j = 0; j < 12; j++) {
      const v = y.months?.[j];
      cell(i, j, isNum(v) ? v : null, most, `${MONTHS[j]} ${names[i]}`);
    }
    cell(i, 12, totals[i], mostYear, names[i]);
  });
}

export const returns: ChartDefinition<ReturnsSpec> = {
  draw,
  describe: (s) => {
    const list = (s.data ?? []).map((y) => ({ year: y.year, total: yearReturn(y) }));
    const known = list.filter((y) => isNum(y.total));
    if (!known.length) return 'Monthly returns, no data';
    const best = known.reduce((a, b) => (b.total! > a.total! ? b : a));
    const worst = known.reduce((a, b) => (b.total! < a.total! ? b : a));
    return `Monthly returns of ${list.length} years; best year ${best.year} (${best.total!.toFixed(1)} %), worst ${worst.year} (${worst.total!.toFixed(1)} %)`;
  },
  table: (s) => [
    ['Year', ...MONTHS, 'Year %'],
    ...(s.data ?? []).map((y) => {
      const t = yearReturn(y);
      return [
        String(y.year),
        ...MONTHS.map((_, j) => (isNum(y.months?.[j]) ? y.months[j] : null)),
        isNum(t) ? Math.round(t * 100) / 100 : null,
      ];
    }),
  ],
};
