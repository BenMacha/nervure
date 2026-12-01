import { isNum, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import { polar } from '../../core/path.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { RingsSpec } from '../../specs/domain.ts';
import { percent, series, tips, trace } from '../shared.ts';

const TURN = Math.PI * 2;
/** Arc from the top, clockwise, for a share of a turn (at most one). */
function arc(cx: number, cy: number, r: number, share: number): string {
  const a = Math.min(share, 0.9999) * TURN;
  const [x0, y0] = polar(cx, cy, r, 0);
  const [x1, y1] = polar(cx, cy, r, a);
  return `M${x0} ${y0}A${r} ${r} 0 ${a > Math.PI ? 1 : 0} 1 ${x1} ${y1}`;
}

function draw(c: Ctx, s: RingsSpec): void {
  const list = s.data.filter((d) => isNum(d.value) && isNum(d.goal));
  if (!list.length) return;
  const F = c.theme.font;
  const wide = c.w > c.h * 1.5 && c.w > 260;
  const side = wide ? Math.min(c.h, c.w * 0.5) : Math.min(c.w, c.h);
  const R = Math.max(8, side / 2 - 4);
  const cx = wide ? side / 2 + 4 : c.w / 2;
  const cy = c.h / 2;
  const width = Math.max(3, Math.min(30, (R * (wide ? 0.62 : 0.5)) / (list.length * 1.18)));
  const gap = width * 0.18;
  const g = series(c);
  list.forEach((d, i) => {
    const r = R - width / 2 - i * (width + gap);
    if (r < width / 2) return;
    const color = c.color(d.name, d.color, i);
    const share = Math.max(0, d.value) / (d.goal > 0 ? d.goal : 1);
    const e = svgEl('g', { 'data-series': d.name }, g);
    svgEl('circle', { cx, cy, r, fill: 'none', stroke: color, 'stroke-opacity': 0.2, 'stroke-width': width }, e);
    const line = { fill: 'none', stroke: color, 'stroke-width': width, 'stroke-linecap': 'round' };
    if (share > 0) trace(c, svgEl('path', { ...line, d: arc(cx, cy, r, Math.min(1, share)) }, e), i * 150, 900);
    if (share > 1) {
      // The second lap starts again at the top, with a shadow at its end so that it reads above the first one.
      const more = Math.min(1, share - 1);
      const [x, y] = polar(cx, cy, r, more * TURN + (width * 0.22) / r);
      const shade = svgEl('circle', { cx: x, cy: y, r: width / 2, fill: '#000000', 'fill-opacity': 0.3 }, e);
      const lap = svgEl('g', {}, e);
      svgEl('path', { ...line, d: arc(cx, cy, r, more) }, lap);
      svgEl('path', { ...line, stroke: '#000000', 'stroke-opacity': 0.14, d: arc(cx, cy, r, more) }, lap);
      for (const p of lap.children) trace(c, p as SVGElement, 900 + i * 150, 700);
      if (c.anim) c.animate(shade, [{ opacity: 0 }, { opacity: 1 }], 200, 1500 + i * 150);
    }
    const unit = d.unit ?? '';
    tips(c, e, d.name, [
      { color, name: '', value: `${c.fmt(d.value)} / ${c.fmt(d.goal)}${unit}` },
      { name: percent(c, d.value, d.goal) },
    ]);
  });
  const inner = R - list.length * (width + gap);
  const line = (d: RingsSpec['data'][number], room = Infinity, size = 12) => {
    const short = `${c.fmt(d.value)}/${c.fmt(d.goal)}`;
    const long = `${short}${d.unit ?? ''}`;
    return textWidth(long, size, F) <= room ? long : fit(short, room, size, F);
  };
  if (wide) {
    const step = Math.min(44, c.h / list.length);
    const x = cx + R + 18;
    const room = c.w - x - 4;
    list.forEach((d, i) => {
      const y = c.h / 2 + (i - (list.length - 1) / 2) * step;
      const color = c.color(d.name, d.color, i);
      const t = svgEl('g', {}, g);
      text(c, x, y - 3, fit(d.name, room, 12, F), t, { size: 12 });
      text(c, x, y + 14, line(d, room, 15), t, { size: 15, weight: 700, fill: color });
      if (c.anim) c.animate(t, [{ opacity: 0 }, { opacity: 1 }], 400, 300 + i * 150);
    });
  } else if (inner > 22) {
    const size = Math.max(9, Math.min(15, inner / 4.2));
    list.forEach((d, i) => {
      const y = cy + size * 0.35 + (i - (list.length - 1) / 2) * size * 1.25;
      text(c, cx, y, line(d, inner * 1.7, size), g, {
        anchor: 'middle',
        size,
        weight: 700,
        fill: c.color(d.name, d.color, i),
      });
    });
  }
}

export const rings: ChartDefinition<RingsSpec> = {
  draw,
  describe: (s) => s.data.map((d) => `${d.name} ${d.value} of ${d.goal}${d.unit ?? ''}`).join(', '),
  table: (s) => [['Name', 'Value', 'Goal', 'Unit'], ...s.data.map((d) => [d.name, d.value, d.goal, d.unit ?? ''])],
};
