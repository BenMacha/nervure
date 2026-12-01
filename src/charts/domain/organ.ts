import { text, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { OrganSpec } from '../../specs/domain.ts';
import { counted, series } from '../shared.ts';
import { ORGANS } from './organs.ts';

const CALM = { heart: 70, lungs: 15, brain: 10, stomach: 6, liver: 6, kidneys: 6 };
const COLORS = {
  heart: '#c8384f',
  lungs: '#e08b97',
  brain: '#d8a1b0',
  stomach: '#d98a6a',
  liver: '#8f4a3f',
  kidneys: '#a8453f',
};

function draw(c: Ctx, s: OrganSpec): void {
  const size = Math.max(20, Math.min(c.w, c.h) * (s.value !== undefined ? 0.8 : 0.94));
  const x = (c.w - size) / 2;
  const y = s.value !== undefined ? 0 : (c.h - size) / 2;
  const color = c.color(s.organ, s.color ?? COLORS[s.organ], 1);
  const g = series(c);
  const body = svgEl('g', { transform: `translate(${x} ${y}) scale(${size / 100})`, 'data-series': s.organ }, g);
  const moving = svgEl('g', {}, body);
  moving.style.transformOrigin = '50px 55px';
  ORGANS[s.organ].forEach((d) => {
    svgEl('path', { d, fill: color, stroke: color, 'stroke-width': 2, 'stroke-linejoin': 'round' }, moving);
    svgEl(
      'path',
      {
        d,
        fill: 'none',
        stroke: '#ffffff',
        'stroke-opacity': 0.28,
        'stroke-width': 1.4,
        transform: 'translate(7 7.5) scale(.86)',
      },
      moving,
    );
  });
  if (s.organ === 'brain')
    svgEl(
      'path',
      {
        d: 'M50 14V76M50 34C42 30 34 34 30 28M50 54C40 52 32 58 24 52M50 34C58 30 66 34 70 28M50 54C60 52 68 58 76 52',
        fill: 'none',
        stroke: '#ffffff',
        'stroke-opacity': 0.55,
        'stroke-width': 1.8,
      },
      moving,
    );
  if (s.organ === 'lungs')
    svgEl(
      'path',
      {
        d: 'M50 4V22C50 30 42 32 36 42M50 22C50 30 58 32 64 42',
        fill: 'none',
        stroke: color,
        'stroke-width': 5,
        'stroke-linecap': 'round',
      },
      moving,
    );
  if (s.organ === 'heart')
    svgEl(
      'path',
      {
        d: 'M44 26C42 14 46 8 52 6M56 26C58 16 64 12 70 10',
        fill: 'none',
        stroke: color,
        'stroke-width': 7,
        'stroke-linecap': 'round',
      },
      moving,
    );
  const period = 60000 / Math.max(1, s.rate ?? CALM[s.organ]);
  c.loop(
    moving,
    s.organ === 'heart'
      ? [
          { transform: 'scale(1)' },
          { transform: 'scale(1.09)', offset: 0.14 },
          { transform: 'scale(1)', offset: 0.3 },
          { transform: 'scale(1.05)', offset: 0.42 },
          { transform: 'scale(1)', offset: 0.6 },
          { transform: 'scale(1)' },
        ]
      : [{ transform: 'scale(1)' }, { transform: 'scale(1.05)', offset: 0.45 }, { transform: 'scale(1)' }],
    period,
  );
  if (s.value !== undefined) {
    const figure = text(c, c.w / 2, c.h - Math.max(4, (c.h - size) * 0.2), '', g, {
      anchor: 'middle',
      size: Math.max(12, Math.min(34, (c.h - size) * 0.72)),
      weight: 700,
      fill: c.theme.strong,
    });
    counted(c, figure, s.value, s.unit);
  }
}

export const organ: ChartDefinition<OrganSpec> = {
  draw,
  describe: (s) => `${s.organ}${s.value !== undefined ? ` ${s.value}${s.unit ?? ''}` : ''}`,
  table: (s) => [
    ['Organ', 'Value'],
    [s.organ, s.value ?? null],
  ],
};
