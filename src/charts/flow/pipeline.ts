import { text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { PipelineSpec } from '../../specs/flow.ts';
import { series, shown, grow, appear, tips, row, percent } from '../shared.ts';

function draw(c: Ctx, s: PipelineSpec): void {
  const data = s.data.map((d, i) => ({ ...d, color: c.color(d.name, d.color, i) }));
  const n = data.length;
  if (!n) return;
  const most = Math.max(1, ...data.map((d) => d.value));
  const tall = Math.max(16, c.h - 92);
  const cy = 34 + tall / 2;
  const step = c.w / n;
  const half = (v: number) => Math.max(3, (Math.max(0, v) / most) * tall) / 2;
  const g = series(c);
  const bend = Math.min(26, step * 0.22);
  data.forEach((d, i) => {
    const x0 = i * step;
    const x1 = x0 + step;
    const a = half(d.value);
    const next = data.at(i + 1);
    const b = next && i + 1 < n ? half(next.value) : a;
    const last = i + 1 === n;
    const e = svgEl('g', { 'data-series': d.name }, g);
    // The pipe keeps its width, then narrows (or widens) to meet the next one.
    const end = last ? x1 - 10 : x1;
    svgEl(
      'path',
      {
        d: last
          ? `M${x0} ${cy - a}H${end}V${cy + a}H${x0}Z`
          : `M${x0} ${cy - a}H${x1 - bend}C${x1 - bend / 2} ${cy - a} ${x1 - bend / 2} ${cy - b} ${x1} ${cy - b}V${cy + b}C${x1 - bend / 2} ${cy + b} ${x1 - bend / 2} ${cy + a} ${x1 - bend} ${cy + a}H${x0}Z`,
        fill: d.color,
      },
      e,
    );
    svgEl(
      'rect',
      {
        x: x0,
        y: cy - a,
        width: end - x0 - (last ? 0 : bend),
        height: Math.max(1, a * 0.36),
        fill: '#ffffff',
        'fill-opacity': 0.22,
      },
      e,
    );
    svgEl(
      'rect',
      {
        x: x0,
        y: cy + a * 0.64,
        width: end - x0 - (last ? 0 : bend),
        height: Math.max(1, a * 0.36),
        fill: '#000000',
        'fill-opacity': 0.14,
      },
      e,
    );
    if (s.flow) {
      const f = svgEl(
        'line',
        {
          x1: x0,
          x2: end,
          y1: cy,
          y2: cy,
          stroke: '#ffffff',
          'stroke-opacity': 0.55,
          'stroke-width': Math.max(1.5, a * 0.12),
          'stroke-dasharray': '10 16',
          'stroke-linecap': 'round',
          'pointer-events': 'none',
        },
        e,
      );
      c.loop(f, [{ strokeDashoffset: '26' }, { strokeDashoffset: '0' }], 900);
    }
    [x0, ...(last ? [end] : [])].forEach((x) => {
      const k = half(d.value) + 5;
      svgEl(
        'rect',
        { x: x - (x === 0 ? 0 : 4), y: cy - k, width: 8, height: 2 * k, rx: 2, fill: d.color, stroke: c.theme.halo },
        e,
      );
    });
    const lost = next ? d.value - next.value : 0;
    if (lost > 0) {
      const w = Math.max(2, (lost / most) * tall * 0.5);
      const x = x1 - bend - w / 2 - 4;
      const drop = svgEl(
        'path',
        {
          d: `M${x} ${cy + a - 1}V${cy + tall / 2 + 10}`,
          stroke: d.color,
          'stroke-opacity': 0.35,
          'stroke-width': Math.min(w, bend),
        },
        e,
      );
      appear(c, drop, i * 180 + 400);
      text(c, x, cy + tall / 2 + 24, `\u2212${c.fmt(lost)}`, e, { anchor: 'middle', size: 10, fill: c.theme.muted });
    }
    grow(c, e, x0, cy, 'X', i * 180, 420);
    tips(c, e, d.name, [row(c, d.color, '', d.value), { name: percent(c, d.value, data[0].value) }]);
    text(c, x0 + step / 2, 14, fit(d.name, step - 8, 12, c.theme.font), g, { anchor: 'middle' });
    text(c, x0 + step / 2, c.h - 6, shown(c, d), g, { anchor: 'middle', weight: 700, fill: c.theme.strong });
  });
}

export const pipeline: ChartDefinition<PipelineSpec> = {
  draw,
  describe: (s) => s.data.map((d) => `${d.name} ${d.value}`).join(', '),
  table: (s) => [['Name', 'Value'], ...s.data.map((d) => [d.name, d.value])],
};
