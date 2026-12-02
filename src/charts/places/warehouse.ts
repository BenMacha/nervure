import { clickable, inkOn, legend, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { WarehouseSpec } from '../../specs/places.ts';
import { grow, series, tips } from '../shared.ts';
import { FILL_COLORS, FILL_NAMES, clamp, fillColor, pct } from './kit.ts';

const BEAM = '#ee8a35';
const bins = (s: WarehouseSpec) =>
  (s.racks ?? []).flatMap((r, ri) =>
    (r.levels ?? []).flatMap((l, li) =>
      (l ?? []).flatMap((v, bi) =>
        v === null || v === undefined || !Number.isFinite(v)
          ? []
          : [{ rack: r.name, ri, li, bi, fill: clamp(v, 0, 1) }],
      ),
    ),
  );
const mean = (l: { fill: number }[]) => (l.length ? l.reduce((t, x) => t + x.fill, 0) / l.length : 0);

function draw(c: Ctx, s: WarehouseSpec): void {
  const racks = s.racks ?? [];
  const widths = racks.map((r) => Math.max(1, ...(r.levels ?? []).map((l) => (l ?? []).length)));
  const levels = Math.max(0, ...racks.map((r) => (r.levels ?? []).length));
  if (!racks.length || !levels) return;
  const all = bins(s);
  const bottom = legend(
    c,
    FILL_NAMES.map((name, i) => ({ name, color: FILL_COLORS[i] })),
  );
  const head = 24;
  text(c, 4, 17, `${pct(mean(all))} full`, c.svg, { size: 15, weight: 700, fill: c.theme.strong });
  const empty = all.filter((x) => x.fill === 0).length;
  text(c, c.w - 4, 17, `${empty} empty bin${empty === 1 ? '' : 's'}`, c.svg, {
    anchor: 'end',
    size: 11,
    fill: c.theme.muted,
  });
  const foot = 32;
  const H = Math.max(10, c.h - bottom - head - foot - 4);
  const gap = Math.min(18, c.w * 0.04);
  const bays = widths.reduce((a, b) => a + b, 0);
  const bw = Math.max(2, (c.w - 8 - gap * (racks.length - 1)) / bays);
  const bh = H / levels;
  const g = series(c);
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  let x = 4;
  const ground = head + H;
  racks.forEach((r, ri) => {
    const w = widths[ri] * bw;
    const lv = r.levels ?? [];
    const top = ground - lv.length * bh;
    // Uprights and beams.
    svgEl(
      'path',
      { d: `M${x} ${top - 2}V${ground}M${x + w} ${top - 2}V${ground}`, stroke: c.theme.muted, 'stroke-width': 2.5 },
      back,
    );
    for (let l = 0; l < lv.length; l++)
      svgEl('path', { d: `M${x} ${ground - l * bh}H${x + w}`, stroke: BEAM, 'stroke-width': 2 }, back);
    lv.forEach((level, li) => {
      (level ?? []).forEach((v, bi) => {
        const bx = x + bi * bw + 2;
        const by = ground - (li + 1) * bh + 3;
        const w0 = Math.max(0.5, bw - 4);
        const h0 = Math.max(0.5, bh - 5);
        if (v === null || v === undefined || !Number.isFinite(v)) return;
        const f = clamp(v, 0, 1);
        const color = fillColor(f);
        const id = `${ri + 1}-${li + 1}-${bi + 1}`;
        const e = svgEl('g', { 'data-series': 'bins', 'data-bin': id }, g);
        svgEl('rect', { x: bx, y: by, width: w0, height: h0, rx: 2, fill: c.theme.surface, stroke: c.theme.grid }, e);
        if (f > 0) {
          const box = svgEl('rect', { x: bx, y: by + h0 * (1 - f), width: w0, height: h0 * f, rx: 2, fill: color }, e);
          grow(c, box, bx, by + h0, 'Y', Math.min(900, ri * 120 + li * 60 + bi * 20), 450);
        }
        if (w0 > 28 && h0 > 15)
          text(c, bx + w0 / 2, by + h0 / 2 + 4, pct(f), e, {
            anchor: 'middle',
            size: Math.min(11, h0 * 0.5),
            fill: f > 0.55 ? inkOn(color) : c.theme.label,
          }).setAttribute('pointer-events', 'none');
        tips(c, e, `${r.name}, level ${li + 1}, bay ${bi + 1}`, [{ color, name: 'Full', value: pct(f) }]);
        if (s.onItemClick) clickable(e, `${r.name} ${id}`, () => s.onItemClick?.(id));
      });
    });
    const avg = mean(all.filter((b) => b.ri === ri));
    text(c, x + w / 2, ground + 14, fit(r.name, w + gap - 2, 11, c.theme.font), back, {
      anchor: 'middle',
      size: 11,
      weight: 600,
    });
    text(c, x + w / 2, ground + 27, pct(avg), back, { anchor: 'middle', size: 10, fill: c.theme.muted });
    x += w + gap;
  });
  svgEl('path', { d: `M0 ${ground + 1}H${c.w}`, stroke: c.theme.muted, 'stroke-width': 1.5 }, back);
}

export const warehouse: ChartDefinition<WarehouseSpec> = {
  draw,
  describe: (s) => {
    const all = bins(s);
    return `${(s.racks ?? []).length} racks, ${all.length} bins, ${pct(mean(all))} full, ${all.filter((x) => x.fill === 0).length} empty`;
  },
  table: (s) => [
    ['Rack', 'Level', 'Bay', 'Fill'],
    ...bins(s).map((x): Cell[] => [x.rack, x.li + 1, x.bi + 1, Math.round(x.fill * 1000) / 10]),
  ],
};
