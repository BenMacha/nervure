import { gradient, isNum, text, type Ctx } from '../../core/context.ts';
import { svgEl, textWidth } from '../../core/dom.ts';
import { polar } from '../../core/path.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { SpiralSpec } from '../../specs/time.ts';
import { appear, row, series, tips } from '../shared.ts';

const halo = (c: Ctx, e: SVGTextElement) => {
  e.setAttribute('paint-order', 'stroke');
  e.setAttribute('stroke', c.theme.surface);
  e.setAttribute('stroke-width', '3');
  e.setAttribute('pointer-events', 'none');
};

function draw(c: Ctx, s: SpiralSpec): void {
  const data = (s.data ?? []).filter((d) => isNum(d.value));
  const n = data.length;
  if (!n) return;
  const p = Math.max(2, Math.round(s.period ?? 12));
  const color = c.color('spiral', s.color, 0);
  const values = data.map((d) => d.value);
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const F = c.theme.font;
  // scale under the drawing: lowest value, gradient, highest value
  const key = c.h > 120 && c.w > 140 ? 26 : 0;
  if (key) {
    const a = c.fmt(lo);
    const b = c.fmt(hi);
    const bar = Math.min(160, c.w * 0.4);
    const x0 = (c.w - bar) / 2;
    const y = c.h - 16;
    const k = svgEl('g', { 'data-part': 'legend' }, c.svg);
    svgEl('rect', { x: x0, y: y - 5, width: bar, height: 10, rx: 3, fill: gradient(c, color, 0.12, 1, true) }, k);
    text(c, x0 - 6, y + 4, a, k, { anchor: 'end', size: 11 });
    text(c, x0 + bar + 6, y + 4, b, k, { size: 11 });
    if (x0 - 8 < textWidth(a, 11, F)) k.remove();
  }
  const room = c.h - key;
  const around = s.steps?.length ? 16 : 6;
  const R = Math.max(10, Math.min(c.w, room) / 2 - around);
  const cx = c.w / 2;
  const cy = room / 2;
  const turns = Math.max(1, Math.ceil(n / p));
  const r0 = R * 0.2;
  const ring = (R - r0) / (n / p + 1);
  const radius = (t: number) => r0 + ring * (t / p + 0.5);
  const at = (t: number) => polar(cx, cy, radius(t), ((t % p) / p) * Math.PI * 2);
  const arc = (a: number, b: number) => {
    const pts: string[] = [];
    const steps = Math.max(6, Math.ceil(((b - a) / p) * 48));
    for (let k = 0; k <= steps; k++) {
      const [x, y] = at(a + ((b - a) * k) / steps);
      pts.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return `M${pts.join('L')}`;
  };
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  for (let k = 0; k < p; k++) {
    const a = (k / p) * Math.PI * 2;
    const [x1, y1] = polar(cx, cy, r0, a);
    const [x2, y2] = polar(cx, cy, R, a);
    svgEl('line', { x1, y1, x2, y2, stroke: c.theme.grid }, back);
  }
  const width = Math.max(1, ring * 0.86);
  svgEl(
    'path',
    { d: arc(-0.5, n - 0.5), fill: 'none', stroke: c.theme.grid, 'stroke-width': width, 'stroke-opacity': 0.6 },
    back,
  );
  if (s.steps?.length) {
    const every = Math.max(1, Math.ceil((p * 26) / (Math.PI * 2 * R)));
    for (let k = 0; k < p; k += every) {
      const name = s.steps[k];
      if (!name) continue;
      const [x, y] = polar(cx, cy, R + 10, (k / p) * Math.PI * 2);
      text(c, x, y + 4, name, back, { anchor: 'middle', size: 10, fill: c.theme.muted });
    }
  }
  const g = series(c);
  data.forEach((d, i) => {
    const f = hi > lo ? (d.value - lo) / (hi - lo) : 1;
    const e = svgEl(
      'path',
      {
        d: arc(i - 0.5, i + 0.5),
        fill: 'none',
        stroke: color,
        'stroke-opacity': (0.12 + 0.88 * f).toFixed(3),
        'stroke-width': width,
        'data-series': d.label,
      },
      g,
    );
    appear(c, e, Math.min(1000, i * (900 / n)), 250);
    tips(c, e, d.label, [row(c, color, '', d.value)]);
  });
  // the name of each turn, at its start
  if (ring >= 9)
    for (let t = 0; t < turns; t++) {
      const name = s.turns?.[t] ?? data[t * p]?.label;
      if (!name) continue;
      const [x, y] = at(t * p);
      halo(
        c,
        text(c, x, y + 3.5, name, c.svg, {
          anchor: 'middle',
          size: Math.min(10, ring * 0.9),
          weight: 600,
          fill: c.theme.strong,
        }),
      );
    }
}

export const spiral: ChartDefinition<SpiralSpec> = {
  draw,
  describe: (s) => {
    const data = (s.data ?? []).filter((d) => isNum(d.value));
    if (!data.length) return 'Time spiral, no values';
    const top = data.reduce((a, b) => (b.value > a.value ? b : a));
    const p = Math.max(2, Math.round(s.period ?? 12));
    return `Time spiral of ${data.length} values, ${p} per turn; highest ${top.value} at ${top.label}`;
  },
  table: (s) => [['Label', 'Value'], ...(s.data ?? []).map((d) => [d.label, d.value])],
};
