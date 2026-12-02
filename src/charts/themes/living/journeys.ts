import { clickable, inkOn, SIZE, text, type Ctx } from '../../../core/context.ts';
import { fit, svgEl, textWidth } from '../../../core/dom.ts';
import type { Cell, ChartDefinition } from '../../../core/registry.ts';
import { labelStride, linear, niceDomain } from '../../../core/scale.ts';
import type { JourneyLeg, JourneysSpec } from '../../../specs/themes-living.ts';
import { grow, series, tips } from '../../shared.ts';
import { fin, GOOD, icon, label, MODES, nothing, num, sum } from './kit.ts';

const LEG_NAMES: Record<JourneyLeg['kind'], string> = {
  walk: 'Walk',
  wait: 'Wait',
  ride: 'On board',
  drive: 'Drive',
  bike: 'Cycle',
  park: 'Park',
};
const legsOf = (d: JourneysSpec['data'][number]) => (d.legs ?? []).filter((l) => fin(l.minutes) > 0);
const total = (d: JourneysSpec['data'][number]) => sum(legsOf(d).map((l) => l.minutes));

function draw(c: Ctx, s: JourneysSpec): void {
  const data = (s.data ?? []).filter((d) => total(d) > 0);
  if (!data.length) {
    nothing(c);
    return;
  }
  const F = c.theme.font;
  const most = Math.max(...data.map(total));
  const best = Math.min(...data.map(total));
  const roomy = c.w >= 300 && c.h >= 160;
  const L = Math.min(c.w * 0.32, 14 + (roomy ? 26 : 0) + Math.max(...data.map((d) => textWidth(d.name, SIZE, F))));
  const R = c.w - (c.w >= 200 ? 58 : 6);
  const T = 4;
  const B = c.h - (c.h >= 100 ? 22 : 4);
  const xd = niceDomain([0, most], { count: Math.max(2, Math.floor((R - L) / 70)), zero: true });
  const x = linear(xd, L, R);
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  const every = labelStride(xd.ticks.length, R - L, 40);
  xd.ticks.forEach((t, i) => {
    svgEl('line', { x1: x(t), x2: x(t), y1: T, y2: B, stroke: c.theme.grid }, back);
    if (B < c.h - 10 && i % every === 0)
      text(c, x(t), B + 16, `${num(c, t)} min`, back, { anchor: 'middle', size: 11 });
  });
  const step = (B - T) / data.length;
  const barH = Math.max(3, Math.min(26, step * (roomy ? 0.42 : 0.6)));
  const g = series(c);
  data.forEach((d, i) => {
    const color = c.color(d.name, d.color ?? (d.mode ? MODES[d.mode]?.[1] : undefined), i);
    const y = T + i * step + (step - barH) / 2 - (roomy ? 6 : 0);
    const row = svgEl('g', { 'data-series': d.name }, g);
    if (roomy && d.mode) icon(back, d.mode, 14, y + barH / 2, 18, color);
    text(c, L - 8, y + barH / 2 + 4, fit(d.name, L - (roomy ? 34 : 10), SIZE, F), back, {
      anchor: 'end',
      weight: 600,
      fill: c.theme.strong,
    });
    let m = 0;
    legsOf(d).forEach((l, k) => {
      const x0 = x(m);
      const x1 = x(m + l.minutes);
      const w = Math.max(0.5, x1 - x0 - 1.5);
      const e = svgEl('g', { 'data-part': 'leg' }, row);
      if (l.kind === 'walk' || l.kind === 'wait') {
        // on foot or waiting: a thin line, dotted for the wait
        svgEl('rect', { x: x0, y, width: w, height: barH, fill: 'transparent' }, e);
        svgEl(
          'line',
          {
            x1: x0 + 1,
            x2: x0 + w,
            y1: y + barH / 2,
            y2: y + barH / 2,
            stroke: l.kind === 'walk' ? c.theme.label : c.theme.muted,
            'stroke-width': 3,
            'stroke-linecap': 'round',
            'stroke-dasharray': l.kind === 'wait' ? '1 5' : undefined,
          },
          e,
        );
        if (w >= 22 && barH >= 12)
          svgEl(
            'rect',
            { x: x0 + w / 2 - 9, y: y + barH / 2 - 9, width: 18, height: 18, rx: 9, fill: c.theme.surface },
            e,
          );
        if (w >= 22 && barH >= 12) icon(e, l.kind, x0 + w / 2, y + barH / 2, 14, c.theme.label);
      } else {
        const fill = l.kind === 'park' ? c.theme.muted : color;
        svgEl('rect', { x: x0, y, width: w, height: barH, rx: Math.min(5, barH / 3, w / 2), fill }, e);
        const t = l.name ?? '';
        if (t && w >= textWidth(t, 10, F) + 8 && barH >= 14)
          label(c, x0 + w / 2, y + barH / 2 + 3.5, t, e, {
            anchor: 'middle',
            size: 10,
            weight: 700,
            fill: inkOn(fill),
          });
      }
      grow(c, e, L, y, 'X', i * 120 + k * 30, 500);
      tips(c, e, `${d.name}: ${LEG_NAMES[l.kind] ?? l.kind}${l.name ? ` (${l.name})` : ''}`, [
        {
          color: l.kind === 'walk' || l.kind === 'wait' ? c.theme.muted : color,
          name: 'Time',
          value: `${num(c, l.minutes)} min`,
        },
        { name: 'From', value: `${num(c, m)} to ${num(c, m + l.minutes)} min` },
      ]);
      m += l.minutes;
    });
    const sumUp = total(d);
    if (R < c.w - 20) {
      const fast = sumUp === best && data.length > 1;
      text(c, R + 8, y + barH / 2 + 5, `${num(c, sumUp)} min`, row, {
        size: 13,
        weight: 800,
        fill: fast ? GOOD : c.theme.strong,
      });
    }
    if (roomy) {
      const bits = [
        d.cost != null && Number.isFinite(d.cost) ? c.fmt(d.cost) : '',
        d.co2 != null && Number.isFinite(d.co2) ? `${num(c, d.co2, 1)} kg CO₂` : '',
        sumUp === best && data.length > 1 ? 'fastest' : '',
      ].filter(Boolean);
      if (bits.length) text(c, L, y + barH + 14, bits.join('  ·  '), row, { size: 11, fill: c.theme.muted });
    }
    if (s.onItemClick) clickable(row, d.name, () => s.onItemClick!(d.name));
  });
}

export const journeys: ChartDefinition<JourneysSpec> = {
  draw,
  describe: (s) => {
    const data = (s.data ?? []).filter((d) => total(d) > 0).sort((a, b) => total(a) - total(b));
    if (!data.length) return 'Journeys, no data';
    return `${data.length} ways door to door; fastest ${data[0].name}, ${total(data[0])} min; slowest ${data.at(-1)!.name}, ${total(data.at(-1)!)} min`;
  },
  table: (s) => [
    ['Option', 'Minutes', 'Legs', 'Cost', 'CO2 kg'],
    ...(s.data ?? []).map((d): Cell[] => [
      d.name,
      total(d),
      legsOf(d)
        .map((l) => `${LEG_NAMES[l.kind] ?? l.kind}${l.name ? ` ${l.name}` : ''} ${l.minutes}`)
        .join(' + '),
      d.cost ?? null,
      d.co2 ?? null,
    ]),
  ],
};
