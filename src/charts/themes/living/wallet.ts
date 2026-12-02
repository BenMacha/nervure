import { clickable, hover, inkOn, text, type Ctx } from '../../../core/context.ts';
import { fit, svgEl, textWidth } from '../../../core/dom.ts';
import { ringPath } from '../../../core/path.ts';
import type { Cell, ChartDefinition } from '../../../core/registry.ts';
import type { WalletSpec } from '../../../specs/themes-living.ts';
import { scaled } from '../../diagram/scaled.ts';
import { grow, series, tips } from '../../shared.ts';
import { BAD, fin, GOOD, label, nothing, pc, signed, sum } from './kit.ts';

type Coin = WalletSpec['data'][number];
const coins = (s: WalletSpec) => (s.data ?? []).filter((d) => fin(d.value) > 0).sort((a, b) => b.value - a.value);
/** Change of the whole wallet over a day, in %, from the change of each coin. */
export function dayChange(list: Coin[]): number {
  const now = sum(list.map((d) => d.value));
  const before = sum(list.map((d) => d.value / (1 + fin(d.change) / 100)));
  return before ? (now / before - 1) * 100 : 0;
}

function draw(c0: Ctx, s: WalletSpec): void {
  const list = coins(s);
  if (!list.length) {
    nothing(c0);
    return;
  }
  const c = scaled(c0, 420, 230);
  const F = c.theme.font;
  const total = sum(list.map((d) => d.value));
  const change = dayChange(list);
  const g = series(c);
  const r = Math.max(20, Math.min(c.h / 2 - 8, c.w * 0.21));
  const cx = 6 + r;
  const cy = c.h / 2;
  const hole = r * 0.64;
  let a = 0;
  list.forEach((d, i) => {
    const color = c.color(d.symbol ?? d.name, d.color, i);
    const a1 = a + (d.value / total) * Math.PI * 2;
    const e = svgEl(
      'path',
      { d: ringPath(cx, cy, hole, r, a, Math.max(a + 1e-4, a1 - 0.012)), fill: color, 'data-series': d.name },
      g,
    );
    grow(c, e, cx, cy, '', i * 60, 500);
    a = a1;
    // the same mark in the list
    const n = list.length;
    const rh = Math.min(34, (c.h - 8) / n);
    const L = cx + r + 18;
    const R = c.w - 4;
    const y = 4 + i * rh + Math.max(0, (c.h - 8 - n * rh) / 2);
    const row = svgEl('g', { 'data-series': d.name }, g);
    svgEl('rect', { x: L - 4, y, width: R - L + 4, height: rh - 2, rx: 6, fill: 'transparent' }, row);
    const size = Math.min(12, rh * 0.42);
    const tagW = Math.max(28, textWidth(d.symbol ?? d.name.slice(0, 4), size, F) + 10);
    svgEl(
      'rect',
      { x: L, y: y + rh / 2 - size * 0.85, width: tagW, height: size * 1.7, rx: size * 0.85, fill: color },
      row,
    );
    label(c, L + tagW / 2, y + rh / 2 + size * 0.36, d.symbol ?? fit(d.name, tagW, size, F), row, {
      anchor: 'middle',
      size,
      weight: 800,
      fill: inkOn(color),
    });
    const share = pc(c, Math.round((d.value / total) * 1000) / 10);
    const ch = d.change != null && Number.isFinite(d.change) ? signed(c, d.change) : '';
    const right = R - 4;
    const chW = ch ? textWidth('−00,0 %', size, F) + 8 : 0;
    if (ch)
      label(c, right, y + rh / 2 + size * 0.36, ch, row, {
        anchor: 'end',
        size,
        weight: 700,
        fill: d.change! >= 0 ? GOOD : BAD,
      });
    label(c, right - chW, y + rh / 2 + size * 0.36, c.fmt(d.value), row, {
      anchor: 'end',
      size,
      weight: 700,
      fill: c.theme.strong,
    });
    const valW = textWidth(c.fmt(d.value), size, F) + 10;
    const nameRoom = right - chW - valW - (L + tagW + 8);
    if (nameRoom > 30)
      label(c, L + tagW + 8, y + rh / 2 + size * 0.36, fit(`${d.name}  ${share}`, nameRoom, size, F), row, {
        size,
        fill: c.theme.muted,
      });
    const rows = [
      { color, name: 'Value', value: c.fmt(d.value) },
      { name: 'Share', value: share },
      ...(d.amount != null
        ? [
            {
              name: 'Held',
              value:
                `${new Intl.NumberFormat(c.locale, { maximumFractionDigits: 8 }).format(d.amount)} ${d.symbol ?? ''}`.trim(),
            },
          ]
        : []),
      ...(ch ? [{ name: 'Over a day', value: ch }] : []),
      ...(d.cost != null && d.cost > 0
        ? [{ name: 'Gain or loss', value: `${c.fmt(d.value - d.cost)} (${signed(c, (d.value / d.cost - 1) * 100)})` }]
        : []),
    ];
    tips(c, row, d.name, rows);
    hover(c, e, (x, y) => c.tip(x, y, d.name, rows));
    if (s.onItemClick) clickable(row, d.name, () => s.onItemClick!(d.name));
  });
  const size = Math.max(11, Math.min(22, hole * 0.34));
  const fig = text(c, cx, cy + size * 0.15, '', g, { anchor: 'middle', size, weight: 800, fill: c.theme.strong });
  fig.setAttribute('data-part', 'figure');
  c.count(0, total, (v) => {
    fig.textContent = fit(c.fmt(v), hole * 1.8, size, F);
  });
  label(c, cx, cy + size * 0.15 + size * 0.9, signed(c, change), g, {
    anchor: 'middle',
    size: size * 0.6,
    weight: 700,
    fill: change >= 0 ? GOOD : BAD,
  });
}

export const wallet: ChartDefinition<WalletSpec> = {
  draw,
  describe: (s) => {
    const list = coins(s);
    if (!list.length) return 'Wallet, empty';
    const total = sum(list.map((d) => d.value));
    return `Wallet of ${list.length} coins worth ${Math.round(total)}, ${Math.round(dayChange(list) * 10) / 10} % over a day; largest ${list[0].name}, ${Math.round((list[0].value / total) * 100)} %`;
  },
  table: (s) => [
    ['Coin', 'Symbol', 'Held', 'Value', 'Share %', 'Day %', 'Cost'],
    ...coins(s).map((d): Cell[] => {
      const total = sum(coins(s).map((x) => x.value)) || 1;
      return [
        d.name,
        d.symbol ?? '',
        d.amount ?? null,
        d.value,
        Math.round((d.value / total) * 1000) / 10,
        d.change ?? null,
        d.cost ?? null,
      ];
    }),
  ],
};
