import { isNum, text, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { linePath } from '../../core/path.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { EcgSpec } from '../../specs/domain.ts';
import { counted, series } from '../shared.ts';

/** One beat, from 0 to 1 in time: P wave, QRS complex, T wave. */
export const beat = (t: number): number => {
  const bump = (at: number, width: number, size: number) => size * Math.exp(-(((t - at) / width) ** 2));
  return (
    bump(0.2, 0.035, 0.12) +
    bump(0.36, 0.012, -0.14) +
    bump(0.39, 0.013, 1) +
    bump(0.42, 0.013, -0.26) +
    bump(0.62, 0.055, 0.22)
  );
};

function draw(c: Ctx, s: EcgSpec): void {
  const color = c.color('ecg', s.color, 1);
  const g = series(c);
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  const cell = Math.max(8, Math.min(18, c.h / 14));
  for (let x = 0, i = 0; x <= c.w; x += cell, i++)
    svgEl('line', { x1: x, x2: x, y1: 0, y2: c.h, stroke: color, 'stroke-opacity': i % 5 ? 0.12 : 0.28 }, back);
  for (let y = 0, i = 0; y <= c.h; y += cell, i++)
    svgEl('line', { x1: 0, x2: c.w, y1: y, y2: y, stroke: color, 'stroke-opacity': i % 5 ? 0.12 : 0.28 }, back);
  const rate = Math.max(20, Math.min(240, s.rate));
  const period = 60 / rate;
  const seconds = c.w / 110;
  const own = s.data?.filter(isNum) ?? [];
  const most = Math.max(1e-9, ...own.map(Math.abs));
  const count = own.length > 1 ? own.length : Math.ceil(c.w * 2);
  const points = Array.from({ length: count }, (_, i): [number, number] => {
    const v = own.length > 1 ? own[i] / most : beat((((i / (count - 1)) * seconds) % period) / period);
    return [(i / (count - 1)) * c.w, c.h * 0.62 - v * c.h * 0.46];
  });
  const line = svgEl(
    'path',
    {
      d: linePath(points),
      fill: 'none',
      stroke: c.theme.strong,
      'stroke-width': 1.8,
      'stroke-linejoin': 'round',
      'data-series': 'ecg',
      pathLength: 1,
    },
    g,
  );
  c.loop(
    line,
    [
      { strokeDasharray: '0 1', strokeOpacity: 1 },
      { strokeDasharray: '1 0', strokeOpacity: 1, offset: 0.88 },
      { strokeDasharray: '1 0', strokeOpacity: 0 },
    ],
    seconds * 1300,
  );
  const label = text(c, c.w - 10, 26, '', g, {
    anchor: 'end',
    size: Math.max(14, Math.min(26, c.h * 0.16)),
    weight: 700,
    fill: color,
  });
  counted(c, label, s.rate);
  const size = Math.max(8, Math.min(16, c.h * 0.1));
  const heart = svgEl(
    'path',
    { d: 'M0 4C-6-2-3-8 0-4C3-8 6-2 0 4Z', fill: color },
    svgEl(
      'g',
      { transform: `translate(${c.w - 26 - Math.max(14, Math.min(26, c.h * 0.16)) * 1.9} 19) scale(${size / 8})` },
      g,
    ),
  );
  c.loop(
    heart,
    [
      { transform: 'scale(1)' },
      { transform: 'scale(1.3)', offset: 0.15 },
      { transform: 'scale(1)', offset: 0.4 },
      { transform: 'scale(1)' },
    ],
    period * 1000,
  );
}

export const ecg: ChartDefinition<EcgSpec> = {
  draw,
  describe: (s) => `${s.rate} beats by minute`,
  table: (s) => (s.data ? [['Measure'], ...s.data.map((v): Cell[] => [v])] : [['Beats by minute'], [s.rate]]),
};
