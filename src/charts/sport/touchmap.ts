import { text, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { TouchMapSpec } from '../../specs/sport.ts';
import { ground } from '../domain/pitch.ts';
import { appear, percent, series, tips } from '../shared.ts';
import { box, clamp, mix } from './kit.ts';

const ok = (s: TouchMapSpec) => s.touches.filter(([a, b]) => Number.isFinite(a) && Number.isFinite(b));
/** Touches counted in a grid, then spread a little over the cells around. */
export function density(touches: [number, number][], cols: number, rows: number): number[][] {
  const raw = Array.from({ length: rows }, () => new Array<number>(cols).fill(0));
  for (const [a, b] of touches)
    raw[Math.min(rows - 1, Math.floor((clamp(b, 0, 100) / 100) * rows))][
      Math.min(cols - 1, Math.floor((clamp(a, 0, 100) / 100) * cols))
    ]++;
  return raw.map((line, j) =>
    line.map((_, i) => {
      let t = 0;
      let w = 0;
      for (let dj = -1; dj <= 1; dj++)
        for (let di = -1; di <= 1; di++) {
          const v = raw[j + dj]?.[i + di];
          if (v === undefined) continue;
          const k = di || dj ? 0.5 : 1;
          t += v * k;
          w += k;
        }
      return t / w;
    }),
  );
}
export const thirds = (touches: [number, number][]): number[] =>
  [0, 1, 2].map((k) => touches.filter(([a]) => Math.min(2, Math.floor(clamp(a, 0, 100) / (100 / 3))) === k).length);

function draw(c: Ctx, s: TouchMapSpec): void {
  const touches = ok(s);
  const head = c.h > 120 ? 20 : 0;
  const foot = c.h > 150 ? 22 : 0;
  if (head)
    text(c, 6, 14, `${s.player ? `${s.player} · ` : ''}${touches.length} touches · attack →`, c.svg, {
      size: 12,
      weight: 600,
      fill: c.theme.strong,
    });
  const p = box(c.w - 4, c.h - head - foot - 4, 1.54, 2, head + 2);
  ground(c, 'football', p.x, p.y, p.w, p.h);
  const cols = Math.round(clamp(s.cells ?? 12, 3, 40));
  const rows = Math.max(2, Math.round((cols * 68) / 105));
  const grid = density(touches, cols, rows);
  const most = Math.max(1e-9, ...grid.flat());
  const g = series(c);
  const cw = p.w / cols;
  const ch = p.h / rows;
  grid.forEach((line, j) =>
    line.forEach((v, i) => {
      const t = v / most;
      if (t < 0.06) return;
      const e = svgEl(
        'rect',
        {
          x: p.x + i * cw,
          y: p.y + j * ch,
          width: cw + 0.3,
          height: ch + 0.3,
          rx: Math.min(cw, ch) * 0.3,
          fill: t < 0.5 ? mix('#ffe066', '#f76707', t * 2) : mix('#f76707', '#c92a2a', t * 2 - 1),
          'fill-opacity': 0.25 + 0.6 * t,
        },
        g,
      );
      appear(c, e, 100 + (i + j) * 30, 500);
      tips(c, e, 'Touches', [{ name: 'here and around', value: String(Math.round(v * 10) / 10) }]);
    }),
  );
  [1, 2].forEach((k) =>
    svgEl(
      'line',
      {
        x1: p.x + (k * p.w) / 3,
        x2: p.x + (k * p.w) / 3,
        y1: p.y + 4,
        y2: p.y + p.h - 4,
        stroke: '#ffffff',
        'stroke-dasharray': '4 4',
        'stroke-opacity': 0.6,
      },
      g,
    ),
  );
  if (foot) {
    const share = thirds(touches);
    const names = p.w > 330 ? ['Own third', 'Middle', 'Final third'] : ['Own', 'Mid', 'Final'];
    share.forEach((n, k) =>
      text(c, p.x + ((k + 0.5) * p.w) / 3, p.y + p.h + 16, `${names[k]} ${percent(c, n, touches.length)}`, c.svg, {
        anchor: 'middle',
        size: 11,
        weight: 600,
      }),
    );
  }
}

export const touchmap: ChartDefinition<TouchMapSpec> = {
  draw,
  describe: (s) => {
    const t = ok(s);
    const [a, b, f] = thirds(t);
    return `${s.player ?? 'Player'}: ${t.length} touches; ${a} in the own third, ${b} in the middle, ${f} in the final third`;
  },
  table: (s) => [['Along', 'Across'], ...ok(s).map(([a, b]): Cell[] => [a, b])],
};
