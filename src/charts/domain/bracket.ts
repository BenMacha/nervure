import { text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { BracketSpec } from '../../specs/domain.ts';
import { series, trace, appear } from '../shared.ts';

function draw(c: Ctx, s: BracketSpec): void {
  const n = s.rounds.length;
  if (!n) return;
  const col = c.w / n;
  const w = Math.max(20, Math.min(170, col * 0.78));
  const head = s.rounds.some((r) => r.name) ? 22 : 4;
  const back = svgEl('g', { 'data-part': 'links' }, c.svg);
  const g = series(c);
  const y = (k: number, i: number) => head + ((i + 0.5) / Math.max(1, s.rounds[k].matches.length)) * (c.h - head);
  const x = (k: number) => k * col + (col - w) / 2;
  const first = Math.max(1, s.rounds[0].matches.length);
  const h = Math.max(14, Math.min(44, ((c.h - head) / first) * 0.78));
  s.rounds.forEach((round, k) => {
    if (round.name)
      text(c, x(k) + w / 2, 13, fit(round.name, w, 12, c.theme.font), g, {
        anchor: 'middle',
        weight: 600,
        fill: c.theme.muted,
      });
    round.matches.forEach((m, i) => {
      const cy = y(k, i);
      const next = s.rounds.at(k + 1);
      if (next && k + 1 < n && next.matches.length) {
        const ny = y(k + 1, Math.min(next.matches.length - 1, Math.floor(i / 2)));
        const mid = (x(k) + w + x(k + 1)) / 2;
        trace(
          c,
          svgEl(
            'path',
            {
              d: `M${x(k) + w} ${cy}H${mid}V${ny}H${x(k + 1)}`,
              fill: 'none',
              stroke: c.theme.muted,
              'stroke-opacity': 0.6,
            },
            back,
          ),
          k * 350 + 300,
          500,
        );
      }
      const e = svgEl('g', { 'data-series': `${m.home}, ${m.away}` }, g);
      svgEl(
        'rect',
        { x: x(k), y: cy - h / 2, width: w, height: h, rx: 5, fill: c.theme.surface, stroke: c.theme.grid },
        e,
      );
      svgEl('line', { x1: x(k), x2: x(k) + w, y1: cy, y2: cy, stroke: c.theme.grid }, e);
      const won = m.score ? (m.score[0] > m.score[1] ? 0 : m.score[1] > m.score[0] ? 1 : -1) : -1;
      const size = Math.min(12, h * 0.34);
      [m.home, m.away].forEach((name, side) => {
        const ty = cy + (side ? h / 4 : -h / 4) + size * 0.36;
        const color = c.color(name, undefined, 0);
        if (won === side)
          svgEl('rect', { x: x(k), y: cy + (side ? 0 : -h / 2), width: 3, height: h / 2, fill: color }, e);
        text(c, x(k) + 9, ty, fit(name, w - 34, size, c.theme.font), e, {
          size,
          weight: won === side ? 700 : undefined,
          fill: won === -1 || won === side ? c.theme.strong : c.theme.muted,
        });
        if (m.score)
          text(c, x(k) + w - 8, ty, String(m.score[side]), e, {
            anchor: 'end',
            size,
            weight: won === side ? 700 : undefined,
          });
      });
      appear(c, e, k * 350 + i * 40);
    });
  });
}

export const bracket: ChartDefinition<BracketSpec> = {
  draw,
  describe: (s) =>
    s.rounds
      .map((r) =>
        `${r.name ?? ''} ${r.matches.map((m) => `${m.home} ${m.score?.join('-') ?? ''} ${m.away}`).join(', ')}`.trim(),
      )
      .join('; '),
  table: (s) => [
    ['Round', 'Home', 'Away', 'Score'],
    ...s.rounds.flatMap((r, i) =>
      r.matches.map((m): Cell[] => [r.name ?? String(i + 1), m.home, m.away, m.score ? m.score.join(' to ') : '']),
    ),
  ],
};
