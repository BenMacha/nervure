import { legend, text, type Ctx } from '../../../core/context.ts';
import { fit, svgEl, textWidth } from '../../../core/dom.ts';
import { linePath } from '../../../core/path.ts';
import type { Cell, ChartDefinition } from '../../../core/registry.ts';
import { linear, niceDomain } from '../../../core/scale.ts';
import type { AmortizationSpec } from '../../../specs/themes-living.ts';
import { grow, series, tips, trace } from '../../shared.ts';
import { names, plot } from '../../health/kit.ts';
import { BAD, BLUE, clamp, fin, nothing, VIOLET } from './kit.ts';

/** Monthly payment of a loan, insurance left out. */
export function payment(amount: number, rate: number, months: number): number {
  const r = rate / 1200;
  if (months <= 0) return 0;
  return r ? (amount * r) / (1 - (1 + r) ** -months) : amount / months;
}
export interface Year {
  year: number;
  principal: number;
  interest: number;
  insurance: number;
  balance: number;
}
/** The schedule, summed year by year. */
export function schedule(s: AmortizationSpec): Year[] {
  const amount = Math.max(0, fin(s.amount));
  const years = clamp(Math.round(fin(s.years)), 0, 50);
  const months = years * 12;
  const rate = Math.max(0, fin(s.rate));
  const pay = payment(amount, rate, months);
  const ins = (amount * Math.max(0, fin(s.insurance))) / 1200;
  const out: Year[] = [];
  let left = amount;
  for (let y = 0; y < years; y++) {
    const row: Year = { year: fin(s.start, 1) + y, principal: 0, interest: 0, insurance: 0, balance: 0 };
    for (let m = 0; m < 12; m++) {
      const interest = (left * rate) / 1200;
      const principal = Math.min(left, pay - interest);
      left = Math.max(0, left - principal);
      row.interest += interest;
      row.principal += principal;
      row.insurance += ins;
    }
    row.balance = left;
    out.push(row);
  }
  return out;
}
const round = (v: number) => Math.round(v * 100) / 100;

function draw(c: Ctx, s: AmortizationSpec): void {
  const rows = schedule(s);
  if (!rows.length || !(fin(s.amount) > 0)) {
    nothing(c);
    return;
  }
  const PRINCIPAL = 'Principal';
  const INTEREST = 'Interest';
  const INSURANCE = 'Insurance';
  const BALANCE = 'Left to pay';
  const insured = rows[0].insurance > 0;
  const colors: Record<string, string> = {
    [PRINCIPAL]: BLUE,
    [INTEREST]: BAD,
    [INSURANCE]: VIOLET,
    [BALANCE]: '#5c6b7a',
  };
  const roomy = c.w >= 220 && c.h >= 150;
  const bottom =
    s.legend !== false && roomy
      ? legend(
          c,
          [PRINCIPAL, INTEREST, ...(insured ? [INSURANCE] : []), BALANCE].map((name) => ({
            name,
            color: colors[name],
          })),
        )
      : 0;
  const head = roomy ? 22 : 0;
  const total = (r: Year) => r.principal + r.interest + r.insurance;
  const yd = niceDomain([0, ...rows.map(total)], { zero: true, count: Math.max(2, Math.floor(c.h / 60)) });
  const amount = fin(s.amount);
  const bd = niceDomain([0, amount], { zero: true, count: 4 });
  const side = c.w >= 220 ? 12 + Math.max(...bd.ticks.map((t) => textWidth(c.fmt(t), 10, c.theme.font))) : 8;
  const p = plot(c, names(rows.length), yd, {
    x: (i) => String(rows[i]?.year ?? ''),
    top: head + 4,
    right: side,
    bottom,
    xGrid: false,
  });
  const by = linear(bd, p.B, p.T);
  if (c.w >= 220)
    for (const t of bd.ticks) text(c, p.R + 6, by(t) + 4, c.fmt(t), p.back, { size: 10, fill: colors[BALANCE] });
  const g = series(c);
  const step = (p.R - p.L) / rows.length;
  const bw = Math.max(1, step * 0.72);
  rows.forEach((r, i) => {
    const x = p.L + i * step + (step - bw) / 2;
    const e = svgEl('g', { 'data-part': 'year' }, g);
    let y = p.y(0);
    for (const [name, v] of [
      [PRINCIPAL, r.principal],
      [INTEREST, r.interest],
      [INSURANCE, r.insurance],
    ] as const) {
      if (v <= 0) continue;
      const h = Math.max(0, p.y(0) - p.y(v));
      svgEl('rect', { x, y: y - h, width: bw, height: Math.max(0.5, h), fill: colors[name], 'data-series': name }, e);
      y -= h;
    }
    grow(c, e, x, p.y(0), 'Y', i * 30, 500);
    tips(c, e, `Year ${r.year}`, [
      { color: BLUE, name: PRINCIPAL, value: c.fmt(round(r.principal)) },
      { color: BAD, name: INTEREST, value: c.fmt(round(r.interest)) },
      ...(insured ? [{ color: VIOLET, name: INSURANCE, value: c.fmt(round(r.insurance)) }] : []),
      { color: colors[BALANCE], name: BALANCE, value: c.fmt(round(r.balance)) },
    ]);
  });
  // what is left to pay, on its own scale at the right
  const pts: [number, number][] = [
    [p.L, by(amount)],
    ...rows.map((r, i): [number, number] => [p.L + (i + 1) * step, by(r.balance)]),
  ];
  const line = svgEl(
    'path',
    {
      d: linePath(pts),
      fill: 'none',
      stroke: colors[BALANCE],
      'stroke-width': 2.5,
      'stroke-linejoin': 'round',
      'data-series': BALANCE,
    },
    g,
  );
  line.setAttribute('pointer-events', 'none');
  trace(c, line, 300);
  if (roomy) {
    const months = rows.length * 12;
    const pay = payment(amount, fin(s.rate), months) + rows[0].insurance / 12;
    const interest = rows.reduce((t, r) => t + r.interest + r.insurance, 0);
    const t = text(
      c,
      4,
      15,
      fit(
        `${c.fmt(round(pay))} a month · cost of the loan ${c.fmt(Math.round(interest))} · ${Math.round((interest / amount) * 100)} % of the amount`,
        c.w - 8,
        12,
        c.theme.font,
      ),
      c.svg,
      { size: 12, weight: 700, fill: c.theme.strong },
    );
    t.setAttribute('data-part', 'summary');
  }
}

export const amortization: ChartDefinition<AmortizationSpec> = {
  draw,
  describe: (s) => {
    const rows = schedule(s);
    if (!rows.length) return 'Loan, no data';
    const pay = payment(fin(s.amount), fin(s.rate), rows.length * 12);
    const interest = rows.reduce((t, r) => t + r.interest, 0);
    return `Loan of ${s.amount} over ${rows.length} years at ${s.rate} %: ${Math.round(pay)} a month, ${Math.round(interest)} of interest`;
  },
  table: (s) => [
    ['Year', 'Principal', 'Interest', 'Insurance', 'Left to pay'],
    ...schedule(s).map((r): Cell[] => [
      r.year,
      round(r.principal),
      round(r.interest),
      round(r.insurance),
      round(r.balance),
    ]),
  ],
};
