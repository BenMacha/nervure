import { text, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { barPath } from '../../core/path.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { PodiumSpec } from '../../specs/domain.ts';
import { counted, series, grow, tips, centred } from '../shared.ts';
import { avatar } from './avatar.ts';

function draw(c: Ctx, s: PodiumSpec): void {
  const list = s.data.slice(0, 3);
  if (!list.length) return;
  const w = Math.min(150, c.w / 3.3);
  const r = Math.max(6, Math.min(34, w * 0.26, c.h * 0.11));
  const tall = Math.max(12, c.h - r * 2 - 46);
  const g = series(c);
  const medal = ['#e0a92e', '#9aa5ad', '#b9773f'];
  const height = [1, 0.74, 0.54];
  const place = [0, -1, 1];
  list.forEach((d, i) => {
    const h = tall * height[i];
    const x = c.w / 2 + place[i] * (w + 4) - w / 2;
    const y = c.h - h;
    const color = c.color(d.name, d.color, i);
    const e = svgEl('g', { 'data-series': d.name }, g);
    const block = svgEl('path', { d: barPath(x, y, w, h, 6, 'top'), fill: medal[i] }, e);
    svgEl('path', { d: barPath(x, y, w, Math.min(8, h), 6, 'top'), fill: '#ffffff', 'fill-opacity': 0.25 }, e);
    grow(c, block, 0, c.h, 'Y', (2 - i) * 260, 600);
    text(c, x + w / 2, y + Math.min(h - 4, 34), String(i + 1), e, {
      anchor: 'middle',
      size: Math.min(30, w * 0.3),
      weight: 700,
      fill: '#ffffff',
    });
    const top = svgEl('g', {}, e);
    avatar(c, top, x + w / 2, y - r - 26, r, { name: d.name, image: d.image, color });
    centred(c, top, d.name, x + w / 2, y - 12, w - 4, { size: 12, weight: 600, fill: c.theme.strong, lines: 1 });
    if (d.value !== undefined && h > 58) {
      const figure = text(c, x + w / 2, y + 54, '', e, { anchor: 'middle', size: 13, fill: '#ffffff' });
      counted(c, figure, d.value, s.unit);
    }
    if (c.anim)
      c.animate(
        top,
        [
          { opacity: 0, transform: 'translateY(-14px)' },
          { opacity: 1, transform: 'none' },
        ],
        500,
        (2 - i) * 260 + 450,
      );
    tips(c, e, d.name, d.value !== undefined ? [{ color, name: '', value: `${c.fmt(d.value)}${s.unit ?? ''}` }] : []);
  });
}

export const podium: ChartDefinition<PodiumSpec> = {
  draw,
  describe: (s) =>
    s.data
      .slice(0, 3)
      .map((d, i) => `${i + 1} ${d.name}`)
      .join(', '),
  table: (s) => [['Name', 'Value'], ...s.data.map((d) => [d.name, d.value ?? null])],
};
