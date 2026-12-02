import { legend, text, type Ctx } from '../../../core/context.ts';
import { fit, svgEl, textWidth } from '../../../core/dom.ts';
import type { Cell, ChartDefinition } from '../../../core/registry.ts';
import { niceDomain } from '../../../core/scale.ts';
import type { BorrowingSpec } from '../../../specs/themes-living.ts';
import { grow, series, tips } from '../../shared.ts';
import { names, plot, rule } from '../../health/kit.ts';
import { payment } from './amortization.ts';
import { BAD, BLUE, clamp, fin, GOOD, halo, nothing, num, pc } from './kit.ts';

/** Monthly payment allowed, and the loan it buys for each length. */
export function capacities(s: BorrowingSpec) {
  const monthly = Math.max(0, (fin(s.income) * clamp(fin(s.ratio, 35), 0, 100)) / 100 - Math.max(0, fin(s.charges)));
  const ins = Math.max(0, fin(s.insurance)) / 1200;
  return (s.rates ?? [])
    .filter((r) => fin(r.years) > 0 && Number.isFinite(r.rate))
    .sort((a, b) => a.years - b.years)
    .map((r) => {
      const months = Math.round(r.years * 12);
      const loan = monthly / (payment(1, Math.max(0, r.rate), months) + ins || 1);
      return { years: r.years, rate: r.rate, monthly, loan, interest: monthly * months - loan };
    });
}

function draw(c: Ctx, s: BorrowingSpec): void {
  const rows = capacities(s);
  if (!rows.length) {
    nothing(c);
    return;
  }
  const deposit = Math.max(0, fin(s.deposit));
  const LOAN = 'Loan';
  const DEPOSIT = 'Deposit';
  const roomy = c.w >= 220 && c.h >= 150;
  const bottom =
    s.legend !== false && roomy
      ? legend(c, [{ name: LOAN, color: BLUE }, ...(deposit ? [{ name: DEPOSIT, color: '#8a94a6' }] : [])])
      : 0;
  const head = roomy ? 22 : 0;
  const price = s.price != null && Number.isFinite(s.price) ? s.price : undefined;
  const yd = niceDomain([0, ...rows.map((r) => r.loan + deposit), price ?? 0], {
    zero: true,
    count: Math.max(2, Math.floor(c.h / 60)),
  });
  const p = plot(c, names(rows.length), yd, {
    x: (i) => (rows[i] ? `${num(c, rows[i].years)} years` : ''),
    top: head + 16,
    bottom: bottom + (roomy ? 14 : 0),
    xGrid: false,
  });
  const g = series(c);
  const step = (p.R - p.L) / rows.length;
  const bw = Math.max(1, Math.min(90, step * 0.6));
  const F = c.theme.font;
  rows.forEach((r, i) => {
    const x = p.L + i * step + (step - bw) / 2;
    const e = svgEl('g', { 'data-part': 'length' }, g);
    const y0 = p.y(0);
    const yd2 = p.y(deposit);
    if (deposit)
      svgEl(
        'rect',
        { x, y: yd2, width: bw, height: Math.max(0.5, y0 - yd2), fill: '#8a94a6', 'data-series': DEPOSIT },
        e,
      );
    const top = p.y(deposit + r.loan);
    const ok = price == null || deposit + r.loan >= price;
    svgEl(
      'rect',
      {
        x,
        y: top,
        width: bw,
        height: Math.max(0.5, yd2 - top),
        rx: Math.min(4, bw / 4),
        fill: BLUE,
        'data-series': LOAN,
      },
      e,
    );
    grow(c, e, x, y0, 'Y', i * 80, 600);
    const budget = c.fmt(Math.round(deposit + r.loan));
    if (textWidth(budget, 11, F) < step && c.h >= 100)
      halo(
        c,
        text(c, x + bw / 2, top - 6, budget, e, {
          anchor: 'middle',
          size: 11,
          weight: 700,
          fill: ok ? c.theme.strong : BAD,
        }),
      );
    if (roomy)
      text(c, x + bw / 2, p.B + 31, fit(pc(c, r.rate, 2), step, 10, F), e, {
        anchor: 'middle',
        size: 10,
        fill: c.theme.muted,
      });
    tips(c, e, `${num(c, r.years)} years at ${pc(c, r.rate, 2)}`, [
      { color: BLUE, name: LOAN, value: c.fmt(Math.round(r.loan)) },
      ...(deposit ? [{ color: '#8a94a6', name: DEPOSIT, value: c.fmt(deposit) }] : []),
      { name: 'Monthly payment', value: c.fmt(Math.round(r.monthly)) },
      { name: 'Interest and insurance', value: c.fmt(Math.round(r.interest)) },
      ...(price != null
        ? [
            {
              color: ok ? GOOD : BAD,
              name: 'Price',
              value: ok ? 'within reach' : `${c.fmt(Math.round(price - deposit - r.loan))} short`,
            },
          ]
        : []),
    ]);
  });
  if (price != null) rule(c, p, price, c.theme.strong, roomy ? `Price ${c.fmt(price)}` : '');
  if (roomy) {
    const t = text(
      c,
      4,
      15,
      fit(
        `${c.fmt(Math.round(rows[0].monthly))} a month at most (${pc(c, clamp(fin(s.ratio, 35), 0, 100), 0)} of income, an example rule)`,
        c.w - 8,
        12,
        F,
      ),
      c.svg,
      { size: 12, weight: 700, fill: c.theme.strong },
    );
    t.setAttribute('data-part', 'summary');
  }
}

export const borrowing: ChartDefinition<BorrowingSpec> = {
  draw,
  describe: (s) => {
    const rows = capacities(s);
    if (!rows.length) return 'Borrowing capacity, no data';
    return `Borrowing capacity from ${Math.round(rows[0].loan)} over ${rows[0].years} years to ${Math.round(rows.at(-1)!.loan)} over ${rows.at(-1)!.years} years, ${Math.round(rows[0].monthly)} a month`;
  },
  table: (s) => [
    ['Years', 'Rate %', 'Monthly', 'Loan', 'Deposit', 'Budget'],
    ...capacities(s).map((r): Cell[] => [
      r.years,
      r.rate,
      Math.round(r.monthly),
      Math.round(r.loan),
      fin(s.deposit),
      Math.round(r.loan + fin(s.deposit)),
    ]),
  ],
};
