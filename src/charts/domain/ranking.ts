import { text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { RankingSpec } from '../../specs/domain.ts';
import { counted, series, grow, tips } from '../shared.ts';
import { avatar } from './avatar.ts';
import { arrowPath, BAD, GOOD } from '../../core/compare.ts';

function draw(c: Ctx, s: RankingSpec): void {
  const list = [...s.data].sort((a, b) => b.value - a.value).slice(0, s.top ?? 10);
  const n = list.length;
  if (!n) return;
  const F = c.theme.font;
  const step = Math.min(64, c.h / n);
  const most = Math.max(...list.map((d) => Math.abs(d.value)), 1e-9);
  const r = Math.max(4, Math.min(20, step * 0.34));
  const g = series(c);
  const top = (c.h - step * n) / 2;
  const medal = ['#e0a92e', '#9aa5ad', '#b9773f'];
  const write = (v: number) => `${c.fmt(v)}${s.unit ?? ''}`;
  const room = Math.max(...list.map((d) => textWidth(write(d.value), 13, F))) + 8;
  const L = 30 + r * 2 + 10;
  const W = Math.max(10, c.w - L - room - 34);
  list.forEach((d, i) => {
    const y = top + (i + 0.5) * step;
    const color = c.color(d.name, d.color, i);
    const e = svgEl('g', { 'data-series': d.name }, g);
    text(c, 12, y + 5, String(i + 1), e, { anchor: 'middle', size: 14, weight: 700, fill: medal[i] ?? c.theme.muted });
    avatar(c, e, 30 + r, y, r, { name: d.name, image: d.image, color });
    const bar = step > 30;
    text(c, L, y + (bar ? -3 : 4), fit(d.detail ? `${d.name}, ${d.detail}` : d.name, W, 13, F), e, {
      size: 13,
      weight: 600,
      fill: c.theme.strong,
    });
    if (bar) {
      svgEl('rect', { x: L, y: y + 5, width: W, height: 6, rx: 3, fill: c.theme.grid }, e);
      const b = svgEl(
        'rect',
        { x: L, y: y + 5, width: Math.max(0, (Math.abs(d.value) / most) * W), height: 6, rx: 3, fill: color },
        e,
      );
      grow(c, b, L, 0, 'X', 200 + i * 90, 800);
    }
    const figure = text(c, L + W + room, y + 5, '', e, { anchor: 'end', size: 13, weight: 700, fill: c.theme.strong });
    counted(c, figure, d.value, s.unit);
    if (d.previousRank !== undefined) {
      const move = d.previousRank - (i + 1);
      const direction = move > 0 ? 'up' : move < 0 ? 'down' : 'same';
      const tag = svgEl('g', { transform: `translate(${c.w - 26} ${y - 5})`, 'data-direction': direction }, e);
      svgEl('path', { d: arrowPath(direction), fill: move > 0 ? GOOD : move < 0 ? BAD : c.theme.muted }, tag);
      if (move) text(c, 13, 9, String(Math.abs(move)), tag, { size: 11, fill: c.theme.muted });
    }
    if (c.anim)
      c.animate(
        e,
        [
          { opacity: 0, transform: 'translateX(-18px)' },
          { opacity: 1, transform: 'none' },
        ],
        450,
        i * 90,
      );
    tips(c, e, d.name, [{ color, name: d.detail ?? '', value: write(d.value) }]);
  });
}

export const ranking: ChartDefinition<RankingSpec> = {
  draw,
  describe: (s) =>
    [...s.data]
      .sort((a, b) => b.value - a.value)
      .slice(0, s.top ?? 10)
      .map((d, i) => `${i + 1} ${d.name} ${d.value}`)
      .join(', '),
  table: (s) => [['Name', 'Value', 'Previous rank'], ...s.data.map((d) => [d.name, d.value, d.previousRank ?? null])],
};
