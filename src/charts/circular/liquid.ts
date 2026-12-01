import { text, type Ctx } from '../../core/context.ts';
import { svgEl, nextId } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { LiquidSpec } from '../../specs/circular.ts';
import { series, counted } from '../shared.ts';

function draw(c: Ctx, s: LiquidSpec): void {
  const max = s.max ?? 100;
  const share = Math.max(0, Math.min(1, s.value / (max || 1)));
  const color = c.color('value', s.color, 0);
  const cx = c.w / 2;
  const cy = c.h / 2;
  const r = Math.max(16, Math.min(cx, cy) - 8);
  const g = series(c);
  const id = nextId();
  const clip = svgEl('clipPath', { id }, g);
  const shape = s.shape ?? 'circle';
  const outline =
    shape === 'circle'
      ? `M${cx - r} ${cy}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0Z`
      : shape === 'square'
        ? `M${cx - r} ${cy - r}H${cx + r}V${cy + r}H${cx - r}Z`
        : `M${cx} ${cy - r}C${cx + r * 0.5} ${cy - r * 0.35} ${cx + r * 0.75} ${cy} ${cx + r * 0.75} ${cy + r * 0.28}A${r * 0.75} ${r * 0.72} 0 1 1 ${cx - r * 0.75} ${cy + r * 0.28}C${cx - r * 0.75} ${cy} ${cx - r * 0.5} ${cy - r * 0.35} ${cx} ${cy - r}Z`;
  svgEl('path', { d: outline }, clip);
  svgEl('path', { d: outline, fill: c.theme.grid, 'fill-opacity': 0.4, stroke: color, 'stroke-width': 2 }, g);
  const water = svgEl('g', { 'clip-path': `url(#${id})`, 'data-series': 'value' }, g);
  const level = cy + r - 2 * r * share;
  const wave = Math.min(8, r * 0.08) * (share > 0 && share < 1 ? 1 : 0);
  const length = r * 1.4;
  [0.45, 0.9].forEach((opacity, k) => {
    let d = `M${cx - 3 * length} ${level}`;
    for (let i = 0; i < 6; i++) d += `q${length / 4} ${-wave} ${length / 2} 0t${length / 2} 0`;
    d += `V${cy + r}H${cx - 3 * length}Z`;
    const e = svgEl('path', { d, fill: color, 'fill-opacity': opacity }, water);
    c.loop(
      e,
      [{ transform: `translateX(${k ? length : 0}px)` }, { transform: `translateX(${k ? 0 : length}px)` }],
      2600 + k * 900,
    );
  });
  if (c.anim) c.animate(water, [{ transform: `translateY(${2 * r * share}px)` }, { transform: 'none' }], 1200);
  const figure = text(c, cx, cy + r * 0.13, '', g, {
    anchor: 'middle',
    size: Math.max(14, r * 0.36),
    weight: 700,
    fill: c.theme.strong,
  });
  counted(c, figure, s.value, s.unit);
  figure.setAttribute(
    'style',
    `paint-order:stroke;stroke:${c.theme.surface};stroke-width:${Math.max(3, r * 0.07)}px;stroke-linejoin:round`,
  );
}

export const liquid: ChartDefinition<LiquidSpec> = {
  draw,
  describe: (s) => `${s.value}${s.unit ?? ''}`,
  table: (s) => [
    ['Value', 'Max'],
    [s.value, s.max ?? 100],
  ],
};
