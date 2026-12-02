import { legend, text, type Ctx } from '../../../core/context.ts';
import { fit, svgEl } from '../../../core/dom.ts';
import { areaPath, linePath } from '../../../core/path.ts';
import type { Cell, ChartDefinition } from '../../../core/registry.ts';
import { niceDomain } from '../../../core/scale.ts';
import type { CompoundSpec } from '../../../specs/themes-living.ts';
import { appear, series, trace } from '../../shared.ts';
import { plot, rule, scrub } from '../../health/kit.ts';
import { BLUE, clamp, fin, GOOD, halo, nothing, num } from './kit.ts';

export interface Saving {
  year: number;
  deposits: number;
  interest: number;
  balance: number;
}
/** Year by year, with interest added each month. */
export function growth(s: CompoundSpec): Saving[] {
  const years = clamp(Math.round(fin(s.years)), 0, 100);
  const rate = fin(s.rate) / 1200;
  const monthly = fin(s.monthly);
  let balance = fin(s.initial);
  let deposits = balance;
  const out: Saving[] = [{ year: 0, deposits, interest: 0, balance }];
  for (let y = 1; y <= years; y++) {
    for (let m = 0; m < 12; m++) {
      balance = balance * (1 + rate) + monthly;
      deposits += monthly;
    }
    out.push({ year: y, deposits, interest: balance - deposits, balance });
  }
  return out;
}

function draw(c: Ctx, s: CompoundSpec): void {
  const rows = growth(s);
  if (rows.length < 2) {
    nothing(c);
    return;
  }
  const PUT = 'Put in';
  const EARNED = 'Interest';
  const roomy = c.w >= 220 && c.h >= 140;
  const bottom =
    s.legend !== false && roomy
      ? legend(c, [
          { name: PUT, color: BLUE },
          { name: EARNED, color: GOOD },
        ])
      : 0;
  const head = roomy ? 22 : 0;
  const n = rows.length - 1;
  const goal = s.goal != null && Number.isFinite(s.goal) && s.goal > 0 ? s.goal : undefined;
  const xd = niceDomain([0, n], { count: Math.max(2, Math.floor(c.w / 80)) });
  const yd = niceDomain([0, ...rows.map((r) => r.balance), (goal ?? 0) * 1.08], {
    zero: true,
    count: Math.max(2, Math.floor(c.h / 60)),
  });
  const p = plot(c, { min: 0, max: n, ticks: xd.ticks.filter((t) => t <= n) }, yd, {
    x: (v) => `${num(c, v)} y`,
    top: head + 4,
    right: roomy ? 16 : 8,
    bottom,
  });
  const g = series(c);
  const xs = rows.map((r) => p.x(r.year));
  const base = xs.map((x): [number, number] => [x, p.y(0)]);
  const dep = rows.map((r, i): [number, number] => [xs[i], p.y(Math.max(0, r.deposits))]);
  const bal = rows.map((r, i): [number, number] => [xs[i], p.y(Math.max(0, r.balance))]);
  const a1 = svgEl('path', { d: areaPath(dep, base), fill: BLUE, 'fill-opacity': 0.75, 'data-series': PUT }, g);
  const a2 = svgEl('path', { d: areaPath(bal, dep), fill: GOOD, 'fill-opacity': 0.75, 'data-series': EARNED }, g);
  appear(c, a1, 0, 600);
  appear(c, a2, 250, 600);
  const top = svgEl('path', { d: linePath(bal), fill: 'none', stroke: GOOD, 'stroke-width': 2 }, g);
  trace(c, top, 200);
  if (goal) {
    rule(c, p, goal, c.theme.strong, roomy ? `Goal ${c.fmt(goal)}` : '');
    const hit = rows.find((r) => r.balance >= goal);
    if (hit) {
      svgEl(
        'circle',
        { cx: p.x(hit.year), cy: p.y(goal), r: 5, fill: c.theme.strong, stroke: c.theme.surface, 'stroke-width': 2 },
        g,
      );
      if (roomy)
        halo(
          c,
          text(c, p.x(hit.year), p.y(goal) + 18, `year ${hit.year}`, g, {
            anchor: 'middle',
            size: 11,
            weight: 700,
            fill: c.theme.strong,
          }),
        );
    }
  }
  const last = rows[n];
  if (roomy) {
    const share = last.balance ? Math.round((last.interest / last.balance) * 100) : 0;
    const t = text(
      c,
      4,
      15,
      fit(
        `${c.fmt(Math.round(last.balance))} after ${n} years · ${c.fmt(Math.round(last.interest))} of interest, ${share} % of it`,
        c.w - 8,
        12,
        c.theme.font,
      ),
      c.svg,
      { size: 12, weight: 700, fill: c.theme.strong },
    );
    t.setAttribute('data-part', 'summary');
  }
  scrub(
    c,
    p,
    xs,
    bal.map(([, y]) => y),
    (i) => ({
      title: `Year ${rows[i].year}`,
      rows: [
        { color: GOOD, name: 'Balance', value: c.fmt(Math.round(rows[i].balance)) },
        { color: BLUE, name: PUT, value: c.fmt(Math.round(rows[i].deposits)) },
        { color: GOOD, name: EARNED, value: c.fmt(Math.round(rows[i].interest)) },
      ],
    }),
  );
}

export const compound: ChartDefinition<CompoundSpec> = {
  draw,
  describe: (s) => {
    const rows = growth(s);
    if (rows.length < 2) return 'Savings, no data';
    const last = rows.at(-1)!;
    return `Savings of ${s.monthly} a month at ${s.rate} %: ${Math.round(last.balance)} after ${last.year} years, ${Math.round(last.interest)} of it interest`;
  },
  table: (s) => [
    ['Year', 'Put in', 'Interest', 'Balance'],
    ...growth(s).map((r): Cell[] => [
      r.year,
      Math.round(r.deposits * 100) / 100,
      Math.round(r.interest * 100) / 100,
      Math.round(r.balance * 100) / 100,
    ]),
  ],
};
