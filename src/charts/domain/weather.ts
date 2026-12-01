import { isNum, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import { curvePath } from '../../core/path.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { WeatherIcon, WeatherSpec } from '../../specs/domain.ts';
import { appear, grow, series, tips, trace } from '../shared.ts';

const SUN = '#f2b134';
const WARM = '#e0603f';
const COOL = '#4f8fd8';
const CLOUD = '#aab4bf';
const DARK = '#7d8794';

/** A sky drawn in a square of 2 × `r`, centred on `x`, `y`. */
export function sky(c: Ctx, parent: Element, icon: WeatherIcon, x: number, y: number, r: number): SVGGElement {
  const g = svgEl('g', { transform: `translate(${x} ${y}) scale(${r / 20})`, 'data-icon': icon }, parent);
  const sun = (sx: number, sy: number, k: number) => {
    const s = svgEl('g', { transform: `translate(${sx} ${sy}) scale(${k})` }, g);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      svgEl(
        'line',
        {
          x1: Math.cos(a) * 11,
          y1: Math.sin(a) * 11,
          x2: Math.cos(a) * 15,
          y2: Math.sin(a) * 15,
          stroke: SUN,
          'stroke-width': 2.4,
          'stroke-linecap': 'round',
        },
        s,
      );
    }
    svgEl('circle', { r: 8, fill: SUN }, s);
  };
  const cloud = (dark: boolean, dy = 0) =>
    svgEl(
      'path',
      {
        d: `M-13 ${8 + dy}a6 6 0 0 1 1-12a8 8 0 0 1 15-3a6.5 6.5 0 0 1 11 5a5 5 0 0 1 0 10Z`,
        fill: dark ? DARK : CLOUD,
        stroke: c.theme.surface,
        'stroke-width': 1.2,
      },
      g,
    );
  if (icon === 'sun') sun(0, 0, 1);
  else if (icon === 'partly') {
    sun(5, -6, 0.75);
    cloud(false, 4);
  } else if (icon === 'fog') {
    cloud(false, -4);
    for (const fy of [9, 14])
      svgEl(
        'line',
        { x1: -14, x2: 14, y1: fy, y2: fy, stroke: CLOUD, 'stroke-width': 2.4, 'stroke-linecap': 'round' },
        g,
      );
  } else {
    const storm = icon === 'storm';
    cloud(icon !== 'cloud', -5);
    if (icon === 'rain')
      for (const dx of [-7, 0, 7])
        svgEl(
          'line',
          {
            x1: dx,
            x2: dx - 3,
            y1: 8,
            y2: 16,
            stroke: COOL,
            'stroke-width': 2.2,
            'stroke-linecap': 'round',
          },
          g,
        );
    if (icon === 'snow')
      for (const dx of [-7, 0, 7]) svgEl('circle', { cx: dx, cy: 12 + (dx ? 0 : 3), r: 2.2, fill: COOL }, g);
    if (storm) svgEl('path', { d: 'M2 5L-5 14H0L-3 21L6 11H1Z', fill: SUN }, g);
  }
  return g;
}

function draw(c: Ctx, s: WeatherSpec): void {
  const list = s.data.filter((d) => isNum(d.max));
  const n = list.length;
  if (!n) return;
  const unit = s.unit ?? '°';
  const F = c.theme.font;
  const step = c.w / n;
  const mid = (i: number) => (i + 0.5) * step;
  const rains = list.some((d) => isNum(d.rain));
  const small = c.h < 150;
  const icon = Math.max(6, Math.min(step * 0.3, c.h * 0.09, 26));
  const top = 18 + icon * 2 + 6;
  const bottom = c.h - (rains && !small ? 46 : 4);
  const temps = list.flatMap((d) => [d.max, ...(isNum(d.min) ? [d.min] : [])]);
  const hi = Math.max(...temps);
  const lo = Math.min(...temps);
  const y = (v: number) => top + 16 + ((hi - v) / (hi - lo || 1)) * Math.max(1, bottom - top - 38);
  const g = series(c);
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  list.forEach((d, i) => {
    if (i) svgEl('line', { x1: i * step, x2: i * step, y1: 4, y2: c.h - 4, stroke: c.theme.grid }, back);
    text(c, mid(i), 13, fit(d.label, step - 4, 12, F), back, { anchor: 'middle', size: 12, weight: 600 });
    const e = sky(c, g, d.icon, mid(i), 20 + icon, icon);
    if (c.anim) c.animate(e, [{ opacity: 0 }, { opacity: 1 }], 400, i * 70);
  });
  const lines: [string, number[], string][] = [['max', list.map((d) => d.max), WARM]];
  if (list.every((d) => isNum(d.min))) lines.push(['min', list.map((d) => d.min ?? 0), COOL]);
  for (const [name, values, color] of lines) {
    const points = values.map((v, i): [number, number] => [mid(i), y(v)]);
    const path = svgEl(
      'path',
      { d: curvePath(points, 'smooth'), fill: 'none', stroke: color, 'stroke-width': 2.2, 'data-series': name },
      g,
    );
    trace(c, path, 300, 900);
    points.forEach(([px, py], i) => {
      svgEl('circle', { cx: px, cy: py, r: 3, fill: color, stroke: c.theme.surface, 'stroke-width': 1.5 }, g);
      if (step > 26) {
        const t = text(c, px, name === 'max' ? py - 8 : py + 17, `${c.fmt(values[i])}${unit}`, g, {
          anchor: 'middle',
          size: 11,
          weight: name === 'max' ? 700 : 400,
          fill: c.theme.strong,
        });
        appear(c, t, 600 + i * 50);
      }
    });
  }
  if (rains && !small)
    list.forEach((d, i) => {
      if (!isNum(d.rain)) return;
      const p = Math.max(0, Math.min(100, d.rain));
      const w = Math.min(step * 0.5, 26);
      const bar = svgEl(
        'rect',
        { x: mid(i) - w / 2, y: c.h - 4 - (p / 100) * 26, width: w, height: (p / 100) * 26, rx: 2, fill: COOL },
        g,
      );
      bar.setAttribute('fill-opacity', '0.55');
      grow(c, bar, 0, c.h - 4, 'Y', 500 + i * 50);
      if (step > 30)
        text(c, mid(i), c.h - 8 - (p / 100) * 26, `${Math.round(p)} %`, g, { anchor: 'middle', size: 10, fill: COOL });
    });
  // One zone for each column, for the tooltip.
  list.forEach((d, i) => {
    const zone = svgEl('rect', { x: i * step, y: 0, width: step, height: c.h, fill: 'transparent' }, g);
    tips(c, zone, d.label, [
      { color: WARM, name: 'max', value: `${c.fmt(d.max)}${unit}` },
      ...(isNum(d.min) ? [{ color: COOL, name: 'min', value: `${c.fmt(d.min)}${unit}` }] : []),
      ...(isNum(d.rain) ? [{ color: COOL, name: 'rain', value: `${Math.round(d.rain)} %` }] : []),
      { name: d.icon },
    ]);
  });
}

export const weather: ChartDefinition<WeatherSpec> = {
  draw,
  describe: (s) =>
    s.data.map((d) => `${d.label} ${d.icon} ${isNum(d.min) ? `${d.min} to ` : ''}${d.max}${s.unit ?? '°'}`).join(', '),
  table: (s) => [
    ['Label', 'Sky', 'Min', 'Max', 'Rain %'],
    ...s.data.map((d) => [d.label, d.icon, d.min ?? null, d.max, d.rain ?? null]),
  ],
};
