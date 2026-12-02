import { addMark, isNum, text, type Ctx, type Row } from '../../../core/context.ts';
import { fit, nextId, svgEl } from '../../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../../core/registry.ts';
import type { PowerMeterSpec } from '../../../specs/themes-energy.ts';
import { series, tips } from '../../shared.ts';
import { stat } from './kit.ts';

const BODY = '#2b3a40';
const DRUM = '#f4f1e8';
const INK = '#1b2327';
const RED = '#c2413a';

function draw(c: Ctx, s: PowerMeterSpec): void {
  if (!isNum(s.value)) return;
  const unit = s.unit ?? 'kWh';
  const index = Math.max(0, Math.floor(s.value));
  const digits = Math.max(String(index).length, Math.min(10, Math.max(1, Math.round(s.digits ?? 6))));
  const text0 = String(index).padStart(digits, '0');
  const regs = (s.registers ?? []).filter((r) => isNum(r.value));
  const used = isNum(s.previous) ? s.value - s.previous : null;
  const side = c.w >= 420 && (regs.length || used !== null) ? Math.min(200, c.w * 0.36) : 0;
  const W = c.w - side - (side ? 16 : 0);
  const g = series(c);
  // The case of the meter.
  const cw = Math.max(20, Math.min(W - 4, (c.h - 4) * 1.5));
  const ch = Math.max(16, Math.min(c.h - 4, cw * 0.66));
  const x0 = (W - cw) / 2;
  const y0 = (c.h - ch) / 2;
  svgEl('rect', { x: x0, y: y0, width: cw, height: ch, rx: Math.min(14, cw * 0.06), fill: BODY }, g);
  // The window and its drums.
  const cell = Math.max(3, Math.min((cw * 0.84) / digits, ch * 0.32));
  const dw = cell * digits;
  const dx = x0 + (cw - dw) / 2;
  const dy = y0 + ch * 0.16;
  const dh = cell * 1.3;
  const id = nextId();
  const defs = c.svg.querySelector('defs') ?? svgEl('defs', {}, c.svg);
  svgEl('rect', { x: dx, y: dy, width: dw, height: dh }, svgEl('clipPath', { id }, defs));
  svgEl('rect', { x: dx - 3, y: dy - 3, width: dw + 6, height: dh + 6, rx: 3, fill: '#11181b' }, g);
  const drums = svgEl('g', { 'clip-path': `url(#${id})`, 'data-part': 'digits' }, g);
  const size = cell * 0.82;
  Array.from({ length: text0.length }, (_, k) => text0.charAt(k)).forEach((ch0, k) => {
    const x = dx + k * cell;
    const last = k === digits - 1;
    svgEl('rect', { x: x + 0.5, y: dy, width: cell - 1, height: dh, fill: last ? RED : DRUM }, drums);
    const col = svgEl('g', {}, drums);
    const v = Number(ch0);
    for (let d = 0; d <= 10; d++)
      text(c, x + cell / 2, dy + dh / 2 + size * 0.36 + (d - v) * dh, String(d % 10), col, {
        anchor: 'middle',
        size,
        weight: 700,
        fill: last ? '#ffffff' : INK,
      }).setAttribute('font-family', 'ui-monospace, SFMono-Regular, Menlo, monospace');
    if (c.anim && v > 0)
      c.animate(
        col,
        [{ transform: `translate(0px, ${v * dh}px)` }, { transform: 'none' }],
        900 + k * 120,
        0,
        'cubic-bezier(.3,.7,.2,1)',
      );
  });
  if (ch >= 60) {
    text(c, dx + dw, dy + dh + 15, unit, g, { anchor: 'end', size: 11, weight: 700, fill: '#d6dde0' });
    // The turning disc.
    const disc = svgEl('g', {}, g);
    const r = Math.min(cw * 0.3, ch * 0.16);
    const cy = y0 + ch * 0.74;
    svgEl('ellipse', { cx: x0 + cw / 2, cy, rx: r, ry: r * 0.22, fill: '#9aa5ad' }, disc);
    const notch = svgEl(
      'rect',
      { x: x0 + cw / 2 - r * 0.08, y: cy - r * 0.22, width: r * 0.16, height: r * 0.44, fill: RED },
      disc,
    );
    const kw = isNum(s.power) ? Math.max(0, s.power) : 0;
    if (kw > 0 && c.anim)
      c.loop(
        notch,
        [
          { transform: `translateX(${-r * 0.9}px)` },
          { transform: `translateX(${r * 0.9}px)` },
          { transform: `translateX(${-r * 0.9}px)` },
        ],
        Math.max(600, 6000 / kw),
      );
    if (isNum(s.power))
      text(c, x0 + cw / 2, y0 + ch - 8, `${c.fmt(s.power)} kW now`, g, { anchor: 'middle', size: 10, fill: '#d6dde0' });
  }
  const rows: Row[] = [{ name: 'Index', value: `${c.fmt(index)} ${unit}` }];
  if (isNum(s.power)) rows.push({ name: 'Power now', value: `${c.fmt(s.power)} kW` });
  addMark(c, {
    el: drums,
    x: dx + dw / 2,
    y: dy + dh,
    title: 'Meter',
    rows,
    label: `Meter index ${index} ${unit}`,
    point: { label: 'Index', value: index, index: 0 },
  });
  // What was used, and the registers.
  if (side) {
    const sx = c.w - side;
    let y = Math.max(8, (c.h - (used !== null ? 44 : 0) - regs.length * 40) / 2);
    if (used !== null) {
      stat(
        c,
        g,
        sx,
        y + 10,
        fit(`Used ${s.since ?? 'since the last reading'}`, side, 10, c.theme.font),
        `${c.fmt(Math.round(used * 10) / 10)} ${unit}`,
        c.color('Used', s.color, 0),
      );
      addMark(c, {
        x: sx + 40,
        y: y + 20,
        title: 'Used',
        rows: [{ name: s.since ?? 'Since the last reading', value: `${c.fmt(used)} ${unit}` }],
        label: `Used ${used} ${unit}`,
      });
      y += 48;
    }
    regs.forEach((r) => {
      const all = regs.reduce((a, q) => a + q.value, 0);
      const bar = svgEl(
        'rect',
        {
          x: sx,
          y: y + 24,
          width: Math.max(1, (side - 8) * (r.value / (all || 1))),
          height: 6,
          rx: 3,
          fill: c.color(r.name, undefined, regs.indexOf(r) + 1),
        },
        g,
      );
      text(c, sx, y + 8, fit(r.name, side * 0.45, 11, c.theme.font), g, { size: 11, fill: c.theme.muted });
      text(c, c.w - 8, y + 8, `${c.fmt(r.value)} ${unit}`, g, {
        anchor: 'end',
        size: 13,
        weight: 700,
        fill: c.theme.strong,
      });
      tips(c, bar, r.name, [{ name: 'Register', value: `${c.fmt(r.value)} ${unit}` }]);
      y += 40;
    });
  }
}

export const powermeter: ChartDefinition<PowerMeterSpec> = {
  draw,
  describe: (s) =>
    `Electricity meter at ${Math.floor(s.value)} ${s.unit ?? 'kWh'}${isNum(s.previous) ? `, ${Math.round((s.value - s.previous) * 10) / 10} used` : ''}`,
  table: (s) => {
    const rows: Cell[][] = [
      ['Reading', `Value (${s.unit ?? 'kWh'})`],
      ['Index', s.value],
    ];
    if (isNum(s.previous))
      rows.push(['Previous index', s.previous], ['Used', Math.round((s.value - s.previous) * 10) / 10]);
    for (const r of s.registers ?? []) rows.push([r.name, r.value]);
    return rows;
  },
};
