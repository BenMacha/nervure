import { addMark, isNum, legend, text, type Ctx } from '../../../core/context.ts';
import { fit, svgEl } from '../../../core/dom.ts';
import { polar, ringPath } from '../../../core/path.ts';
import type { ChartDefinition, Cell } from '../../../core/registry.ts';
import type { TariffClockSpec } from '../../../specs/themes-energy.ts';
import { appear, grow, series, tips } from '../../shared.ts';
import { dayAngle, finite, halo, hhmm, minutes, num } from './kit.ts';

const TARIFF = ['#2a9d8f', '#e9b44c', '#e0603f', '#4f8fd8', '#9b7fcf'];

/** The period of the day that holds minute `m`. */
function periodAt(s: TariffClockSpec, m: number) {
  return (s.periods ?? []).findIndex((p) => {
    const a = minutes(p.from);
    const b = minutes(p.to);
    if (a === null || b === null) return false;
    return a < b ? m >= a && m < b : m >= a || m < b;
  });
}

function draw(c: Ctx, s: TariffClockSpec): void {
  const periods = (s.periods ?? []).filter((p) => minutes(p.from) !== null && minutes(p.to) !== null);
  if (!periods.length) return;
  const sp = { ...s, periods };
  const pu = s.priceUnit ?? '€/kWh';
  const unit = s.unit ?? 'kWh';
  const colors = periods.map((p, i) => c.color(p.name, p.color ?? TARIFF[i % TARIFF.length], i));
  const lh =
    c.h >= 240
      ? legend(
          c,
          periods
            .map((p, i) => ({ name: p.name, value: `${num(c, p.price, 4)} ${pu}`, color: colors[i] }))
            .filter((p, i, all) => all.findIndex((q) => q.name === p.name) === i),
        )
      : 0;
  const cx = c.w / 2;
  const cy = (c.h - lh) / 2;
  const R = Math.max(10, Math.min(c.w / 2 - 20, (c.h - lh) / 2 - 18));
  const w = Math.max(4, R * 0.16);
  const g = series(c);
  periods.forEach((p, i) => {
    const a = minutes(p.from)!;
    let b = minutes(p.to)!;
    if (b <= a) b += 1440;
    const e = svgEl(
      'path',
      {
        d: ringPath(cx, cy, R - w, R, dayAngle(a), dayAngle(b)),
        fill: colors[i],
        stroke: c.theme.surface,
        'stroke-width': 1.5,
        'data-series': p.name,
      },
      g,
    );
    appear(c, e, i * 120, 500);
    tips(c, e, p.name, [
      { color: colors[i], name: 'Hours', value: `${hhmm(a)} – ${hhmm(b)}` },
      { name: 'Price', value: `${num(c, p.price, 4)} ${pu}` },
    ]);
  });
  // Hours around the dial.
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  const every = R >= 80 ? 3 : 6;
  if (R >= 34)
    for (let h = 0; h < 24; h += every) {
      const [x, y] = polar(cx, cy, R + 11, dayAngle(h * 60));
      text(c, x, y + 4, String(h), back, { anchor: 'middle', size: 10, fill: c.theme.muted });
    }
  // Use of each hour, as bars inside.
  const use = (s.usage ?? []).slice(0, 24).map((v) => (isNum(v) ? Math.max(0, v) : null));
  const inner = R - w - 4;
  const hole = inner * 0.38;
  const max = Math.max(...finite(use), 0);
  if (max > 0 && inner > 14) {
    svgEl('circle', { cx, cy, r: inner, fill: 'none', stroke: c.theme.grid }, back);
    use.forEach((v, h) => {
      if (!isNum(v)) return;
      const k = periodAt(sp, h * 60 + 30);
      const color = k >= 0 ? colors[k] : c.theme.muted;
      const top = hole + ((inner - hole) * v) / max;
      const e = svgEl(
        'path',
        {
          d: ringPath(cx, cy, hole, Math.max(hole + 0.5, top), dayAngle(h * 60) + 0.02, dayAngle(h * 60 + 60) - 0.02),
          fill: color,
          'fill-opacity': 0.75,
        },
        g,
      );
      grow(c, e, cx, cy, '', 300 + h * 25, 400);
      tips(c, e, `${hhmm(h * 60)} – ${hhmm(h * 60 + 60)}`, [
        { color, name: 'Used', value: `${num(c, v, 2)} ${unit}` },
        ...(k >= 0 ? [{ name: periods[k].name, value: `${num(c, v * periods[k].price, 2)} ${pu.split('/')[0]}` }] : []),
      ]);
    });
  }
  // The hour now.
  const now = minutes(s.now);
  if (now !== null) {
    const [x, y] = polar(cx, cy, R + 2, dayAngle(now));
    const hand = svgEl(
      'line',
      {
        x1: cx,
        y1: cy,
        x2: x,
        y2: y,
        stroke: c.theme.strong,
        'stroke-width': 2,
        'stroke-linecap': 'round',
        'data-part': 'now',
      },
      g,
    );
    hand.setAttribute('pointer-events', 'none');
    svgEl('circle', { cx: x, cy: y, r: 4, fill: c.theme.strong }, g);
    const k = periodAt(sp, now);
    const title = `Now, ${hhmm(now)}`;
    const rows =
      k >= 0 ? [{ color: colors[k], name: periods[k].name, value: `${num(c, periods[k].price, 4)} ${pu}` }] : [];
    addMark(c, { x, y, title, rows, label: `${title}${k >= 0 ? `, ${periods[k].name}` : ''}` });
    if (hole >= 26 && k >= 0) {
      svgEl('circle', { cx, cy, r: hole - 2, fill: c.theme.surface }, g);
      halo(c, cx, cy - 2, fit(periods[k].name, hole * 1.8, 11, c.theme.font), g, {
        anchor: 'middle',
        size: 11,
        weight: 700,
        fill: colors[k],
      });
      text(c, cx, cy + 13, num(c, periods[k].price, 4), g, { anchor: 'middle', size: 11, fill: c.theme.label });
    }
  }
}

export const tariffclock: ChartDefinition<TariffClockSpec> = {
  draw,
  describe: (s) =>
    `Tariff clock, ${(s.periods ?? []).length} periods${minutes(s.now) !== null && periodAt(s, minutes(s.now)!) >= 0 ? `, now ${s.periods[periodAt(s, minutes(s.now)!)].name}` : ''}`,
  table: (s) => [
    ['Hour', 'Period', `Price (${s.priceUnit ?? '€/kWh'})`, `Used (${s.unit ?? 'kWh'})`],
    ...Array.from({ length: 24 }, (_, h): Cell[] => {
      const k = periodAt(s, h * 60 + 30);
      return [
        hhmm(h * 60),
        k >= 0 ? s.periods[k].name : null,
        k >= 0 ? s.periods[k].price : null,
        s.usage?.[h] ?? null,
      ];
    }),
  ],
};
