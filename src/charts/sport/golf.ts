import { legend, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { GolfSpec } from '../../specs/sport.ts';
import { appear, series, tips } from '../shared.ts';
import { sum } from './kit.ts';

const EAGLE = '#e0a92e';
const BIRDIE = '#c8384f';
const BOGEY = '#4f7fc0';
/** The name of a score against the par. */
export function scoreName(diff: number): string {
  return diff <= -3
    ? 'Albatross'
    : diff === -2
      ? 'Eagle'
      : diff === -1
        ? 'Birdie'
        : diff === 0
          ? 'Par'
          : diff === 1
            ? 'Bogey'
            : diff === 2
              ? 'Double bogey'
              : `+${diff}`;
}
const toPar = (v: number) => (v === 0 ? 'E' : v > 0 ? `+${v}` : `−${-v}`);
const played = (s: GolfSpec, strokes: (number | null)[]) =>
  s.par
    .map((p, i) => [p, strokes[i]] as const)
    .filter((x): x is readonly [number, number] => Number.isFinite(x[1] ?? NaN));
export const scoreToPar = (s: GolfSpec, strokes: (number | null)[]): number =>
  sum(played(s, strokes).map(([p, v]) => v - p));

function draw(c: Ctx, s: GolfSpec): void {
  const holes = s.par.length;
  const players = s.players;
  if (!holes) return;
  const F = c.theme.font;
  const bottom =
    c.h > 170
      ? legend(c, [
          { name: 'Eagle', color: EAGLE },
          { name: 'Birdie', color: BIRDIE },
          { name: 'Bogey or worse', color: BOGEY },
        ])
      : 0;
  const nameW = Math.min(c.w * 0.24, 120);
  const half = Math.ceil(holes / 2);
  const wide = holes <= 9 || (c.w - nameW) / (holes + 4) >= 24;
  const blocks = wide
    ? [[0, holes]]
    : [
        [0, half],
        [half, holes],
      ];
  const range = (a: number, z: number) => Array.from({ length: z - a }, (_, i) => a + i);
  // Columns of a block: its holes, its subtotal, then the total and the score to par on the last block.
  const columnsOf = (b: number, a: number, z: number): (number | string)[] =>
    wide && holes > 9
      ? [...range(0, half), 'out', ...range(half, holes), 'in', 'tot', 'par']
      : [...range(a, z), ...(holes > 9 ? [b ? 'in' : 'out'] : []), ...(b === blocks.length - 1 ? ['tot', 'par'] : [])];
  const scale = (c.w - nameW) / Math.max(...blocks.map(([a, z], b) => columnsOf(b, a, z).length));
  const rowsPerBlock = players.length + 2;
  const rh = Math.max(
    10,
    Math.min(30, (c.h - bottom - 4) / (rowsPerBlock * blocks.length + (blocks.length - 1) * 0.4)),
  );
  const size = Math.max(8, Math.min(13, rh * 0.48, scale * 0.5));
  const g = series(c);
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  const span = (key: string | number) => (key === 'out' ? [0, half] : key === 'in' ? [half, holes] : [0, holes]);
  const label = (key: string | number) =>
    typeof key === 'number'
      ? String(key + 1)
      : key === 'out'
        ? 'Out'
        : key === 'in'
          ? 'In'
          : key === 'tot'
            ? 'Tot'
            : '±';
  blocks.forEach(([a, z], b) => {
    const top = b * rh * (rowsPerBlock + 0.4);
    const mid = (r: number) => top + (r + 0.5) * rh + size * 0.36;
    svgEl('rect', { x: 0, y: top, width: c.w, height: rh, rx: 4, fill: c.theme.strong, 'fill-opacity': 0.9 }, back);
    svgEl('rect', { x: 0, y: top + rh, width: c.w, height: rh, fill: c.theme.grid, 'fill-opacity': 0.6 }, back);
    text(c, 6, mid(0), 'Hole', back, { size, weight: 700, fill: c.theme.surface });
    text(c, 6, mid(1), 'Par', back, { size, weight: 600 });
    const columns = columnsOf(b, a, z);
    columns.forEach((key, j) => {
      const x = nameW + (j + 0.5) * scale;
      text(c, x, mid(0), label(key), back, { anchor: 'middle', size, weight: 700, fill: c.theme.surface });
      const parText =
        typeof key === 'number' ? String(s.par[key]) : key === 'par' ? '' : String(sum(s.par.slice(...span(key))));
      text(c, x, mid(1), parText, back, { anchor: 'middle', size, weight: typeof key === 'number' ? 400 : 700 });
    });
    players.forEach((p, r) => {
      const e = svgEl('g', { 'data-series': p.name }, g);
      const y = top + (r + 2) * rh;
      if (r % 2) svgEl('rect', { x: 0, y, width: c.w, height: rh, fill: c.theme.grid, 'fill-opacity': 0.3 }, e);
      const color = c.color(p.name, p.color, r);
      svgEl('rect', { x: 2, y: y + rh * 0.2, width: 3, height: rh * 0.6, rx: 1.5, fill: color }, e);
      text(c, 9, mid(r + 2), fit(p.name, nameW - 12, size, F), e, { size, weight: 600, fill: c.theme.strong });
      columns.forEach((key, j) => {
        const x = nameW + (j + 0.5) * scale;
        const cy = y + rh / 2;
        if (typeof key !== 'number') {
          const [from, to] = key === 'par' || key === 'tot' ? [0, holes] : span(key);
          const strokes = p.strokes.slice(from, to).filter((v): v is number => Number.isFinite(v ?? NaN));
          const v = key === 'par' ? scoreToPar(s, p.strokes) : sum(strokes);
          text(c, x, mid(r + 2), key === 'par' ? toPar(v) : strokes.length ? String(v) : '', e, {
            anchor: 'middle',
            size,
            weight: 800,
            fill: key === 'par' ? (v < 0 ? BIRDIE : v > 0 ? BOGEY : c.theme.strong) : c.theme.strong,
          });
          return;
        }
        const v = p.strokes[key];
        if (v === null || v === undefined || !Number.isFinite(v)) return;
        const diff = v - s.par[key];
        const cell = svgEl('g', {}, e);
        const q = Math.min(rh, scale) * 0.4;
        if (diff <= -2) svgEl('circle', { cx: x, cy, r: q, fill: EAGLE }, cell);
        if (diff === -1) svgEl('circle', { cx: x, cy, r: q, fill: 'none', stroke: BIRDIE, 'stroke-width': 1.6 }, cell);
        if (diff === 1)
          svgEl(
            'rect',
            { x: x - q, y: cy - q, width: 2 * q, height: 2 * q, fill: 'none', stroke: BOGEY, 'stroke-width': 1.6 },
            cell,
          );
        if (diff >= 2) svgEl('rect', { x: x - q, y: cy - q, width: 2 * q, height: 2 * q, rx: 1, fill: BOGEY }, cell);
        text(c, x, mid(r + 2), String(v), cell, {
          anchor: 'middle',
          size,
          weight: diff ? 700 : 400,
          fill: diff <= -2 || diff >= 2 ? '#ffffff' : diff === -1 ? BIRDIE : diff === 1 ? BOGEY : c.theme.label,
        });
        appear(c, cell, 100 + key * 45 + r * 30, 300);
        tips(c, cell, `${p.name}, hole ${key + 1}`, [
          {
            color: diff < 0 ? BIRDIE : diff > 0 ? BOGEY : undefined,
            name: `${scoreName(diff)}, par ${s.par[key]}`,
            value: String(v),
          },
        ]);
      });
    });
  });
}

export const golf: ChartDefinition<GolfSpec> = {
  draw,
  describe: (s) =>
    s.players
      .map((p) => ({ p, v: scoreToPar(s, p.strokes) }))
      .sort((a, b) => a.v - b.v)
      .map(({ p, v }) => `${p.name} ${toPar(v)}`)
      .join(', '),
  table: (s) => [
    ['Player', ...s.par.map((_, i) => `Hole ${i + 1}`), 'Total', 'To par'],
    ['Par', ...s.par, sum(s.par), null],
    ...s.players.map((p): Cell[] => [
      p.name,
      ...s.par.map((_, i) => p.strokes[i] ?? null),
      sum(p.strokes.map((v) => v ?? 0)),
      scoreToPar(s, p.strokes),
    ]),
  ],
};
