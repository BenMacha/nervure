import { type Ctx } from '../../core/context.ts';
import { svgEl, nextId } from '../../core/dom.ts';
import { niceStep } from '../../core/scale.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { PictogramSpec } from '../../specs/comparison.ts';
import { series, appear, tips, row, rowFrame } from '../shared.ts';

const SHAPES = {
  person: 'M12 2a4 4 0 1 1 0 8a4 4 0 0 1 0-8ZM5 22V16a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v6Z',
  circle: 'M12 2a10 10 0 1 1 0 20a10 10 0 0 1 0-20Z',
  square: 'M3 3H21V21H3Z',
  star: 'M12 2l3 6.6l7.2.8l-5.4 4.8l1.5 7.1L12 17.7L5.7 21.3l1.5-7.1L1.8 9.4L9 8.6Z',
  house: 'M12 2L23 12H20V22H14V15H10V22H4V12H1Z',
};

function draw(c: Ctx, s: PictogramSpec): void {
  const most = Math.max(0, ...s.data.map((d) => d.value));
  const unit = s.unit && s.unit > 0 ? s.unit : niceStep(most, 10);
  const f = rowFrame(
    c,
    s.data.map((d) => d.name),
    { min: 0, max: 1, ticks: [] },
    { axis: false },
  );
  const g = series(c);
  const count = Math.max(1, Math.min(200, Math.ceil(most / unit)));
  const size = Math.min(f.step * 0.82, (f.R - f.L) / count);
  s.data.forEach((d, k) => {
    const color = c.color(d.name, d.color, k);
    const e = svgEl('g', { 'data-series': d.name }, g);
    const whole = Math.max(0, d.value) / unit;
    for (let i = 0; i < Math.min(200, Math.ceil(whole)); i++) {
      const part = Math.min(1, whole - i);
      const x = f.L + i * size;
      const y = f.middle(k) - size / 2;
      const at = `translate(${x} ${y}) scale(${size / 24})`;
      if (part < 1) svgEl('path', { d: SHAPES[s.shape ?? 'person'], fill: c.theme.grid, transform: at }, e);
      const id = nextId();
      if (part < 1) svgEl('rect', { width: 24 * part, height: 24 }, svgEl('clipPath', { id }, e));
      const p = svgEl(
        'path',
        {
          d: SHAPES[s.shape ?? 'person'],
          fill: color,
          transform: at,
          'clip-path': part < 1 ? `url(#${id})` : undefined,
        },
        e,
      );
      appear(c, p, i * 40 + k * 80, 300);
    }
    tips(c, e, d.name, [row(c, color, '', d.value), { name: `1 = ${c.fmt(unit)}` }]);
  });
}

export const pictogram: ChartDefinition<PictogramSpec> = {
  draw,
  describe: (s) => s.data.map((d) => `${d.name} ${d.value}`).join(', '),
  table: (s) => [['Name', 'Value'], ...s.data.map((d) => [d.name, d.value])],
};
