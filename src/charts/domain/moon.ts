import { text, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { MoonSpec } from '../../specs/domain.ts';
import { appear, series, tips } from '../shared.ts';

const DAY = 86400000;
const SYNODIC = 29.530588853;
const NEW = Date.UTC(2000, 0, 6, 18, 14);
const LIT = '#f3e3a6';
const UNLIT = '#2b3140';
/** Age of the moon at a time, from 0 (new) through 0.5 (full) to 1. */
export const phaseAt = (time: number): number => ((((time - NEW) / DAY / SYNODIC) % 1) + 1) % 1;
/** Share of the disc that is lit. */
export const litShare = (phase: number): number => (1 - Math.cos(phase * 2 * Math.PI)) / 2;
const EVENTS = ['New moon', 'First quarter', 'Full moon', 'Last quarter'];

/** Days of a month, with their phase and the event (new, full, quarters) that happens on that day. */
export function monthOf(month: string) {
  const m = /^(\d{4})-(\d{1,2})$/.exec(month);
  const year = m ? Number(m[1]) : 2026;
  const index = m ? Math.max(0, Math.min(11, Number(m[2]) - 1)) : 0;
  const count = new Date(Date.UTC(year, index + 1, 0)).getUTCDate();
  return Array.from({ length: count }, (_, i) => {
    const start = Date.UTC(year, index, i + 1);
    const a = phaseAt(start);
    const b = phaseAt(start + DAY);
    const event = [0, 0.25, 0.5, 0.75].findIndex((e) => (b < a ? e === 0 || a <= e || e < b : a <= e && e < b));
    const phase = phaseAt(start + DAY / 2);
    const name =
      event >= 0
        ? EVENTS[event]
        : `${phase < 0.5 ? 'Waxing' : 'Waning'} ${phase < 0.25 || phase > 0.75 ? 'crescent' : 'gibbous'}`;
    return { date: start, day: i + 1, weekday: new Date(start).getUTCDay(), phase, event, name };
  });
}

/** The lit part of a disc of radius `r`, waxing on the right. */
export function litPath(cx: number, cy: number, r: number, phase: number): string {
  const share = litShare(phase);
  if (share < 0.01) return '';
  const rx = Math.abs(Math.cos(phase * 2 * Math.PI)) * r;
  const waxing = phase < 0.5;
  const crescent = share < 0.5;
  const top = `${cx} ${cy - r}`;
  const bottom = `${cx} ${cy + r}`;
  return `M${top}A${r} ${r} 0 0 ${waxing ? 1 : 0} ${bottom}A${rx} ${r} 0 0 ${waxing !== crescent ? 1 : 0} ${top}Z`;
}

function draw(c: Ctx, s: MoonSpec): void {
  const days = monthOf(s.month);
  const first = s.firstDay ?? 1;
  const offset = (days[0].weekday - first + 7) % 7;
  const weeks = Math.ceil((offset + days.length) / 7);
  const title = new Intl.DateTimeFormat(c.locale, { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const head = c.h > 160 ? 40 : 18;
  const cw = c.w / 7;
  const ch = (c.h - head) / weeks;
  const r = Math.max(2, Math.min(cw * 0.36, (ch - (ch > 40 ? 22 : 4)) * 0.42));
  const words = cw > 60 && ch > 46;
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  if (head > 20)
    text(c, c.w / 2, 15, title.format(days[0].date), back, {
      anchor: 'middle',
      size: 14,
      weight: 700,
      fill: c.theme.strong,
    });
  const weekday = new Intl.DateTimeFormat(c.locale, { weekday: cw > 44 ? 'short' : 'narrow', timeZone: 'UTC' });
  for (let i = 0; i < 7; i++)
    text(c, (i + 0.5) * cw, head - 6, weekday.format(Date.UTC(2023, 0, 1 + ((first + i) % 7))), back, {
      anchor: 'middle',
      size: 11,
      fill: c.theme.muted,
    });
  const long = new Intl.DateTimeFormat(c.locale, { dateStyle: 'long', timeZone: 'UTC' });
  const g = series(c);
  days.forEach((d, i) => {
    const k = offset + i;
    const x = (k % 7) * cw;
    const y = head + Math.floor(k / 7) * ch;
    const mx = x + cw / 2;
    const my = y + (ch > 40 ? 14 : 0) + r + (ch - (ch > 40 ? 22 : 4) - r * 2) / 2 + (ch > 40 ? 0 : 2);
    const e = svgEl('g', { 'data-series': d.name }, g);
    svgEl(
      'rect',
      { x: x + 1, y: y + 1, width: Math.max(0, cw - 2), height: Math.max(0, ch - 2), rx: 4, fill: 'transparent' },
      e,
    );
    if (ch > 40)
      text(c, x + 4, y + 12, String(d.day), e, {
        size: 10,
        fill: d.event >= 0 ? c.theme.strong : c.theme.muted,
        weight: d.event >= 0 ? 700 : 400,
      });
    const moon = svgEl('g', s.hemisphere === 'south' ? { transform: `matrix(-1 0 0 1 ${mx * 2} 0)` } : {}, e);
    svgEl('circle', { cx: mx, cy: my, r, fill: UNLIT }, moon);
    svgEl('path', { d: litPath(mx, my, r, d.phase), fill: LIT }, moon);
    if (d.event === 0) svgEl('circle', { cx: mx, cy: my, r: r + 1.5, fill: 'none', stroke: c.theme.muted }, moon);
    if (words && (d.event === 0 || d.event === 2))
      text(c, mx, y + ch - 5, d.event ? 'Full' : 'New', e, {
        anchor: 'middle',
        size: 10,
        weight: 700,
        fill: c.theme.strong,
      });
    appear(c, e, i * 25, 300);
    tips(c, e, long.format(d.date), [{ color: LIT, name: d.name, value: `${Math.round(litShare(d.phase) * 100)} %` }]);
  });
}

export const moon: ChartDefinition<MoonSpec> = {
  draw,
  describe: (s) =>
    monthOf(s.month)
      .filter((d) => d.event >= 0)
      .map((d) => `${d.name} on day ${d.day}`)
      .join(', '),
  table: (s) => [
    ['Day', 'Phase', 'Lit %'],
    ...monthOf(s.month).map((d): Cell[] => [
      new Date(d.date).toISOString().slice(0, 10),
      d.name,
      Math.round(litShare(d.phase) * 100),
    ]),
  ],
};
