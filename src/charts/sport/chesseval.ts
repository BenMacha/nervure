import { addMark, clickable, hover, legend, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import { linePath } from '../../core/path.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { ChessEvalSpec } from '../../specs/sport.ts';
import { appear, grow, series, tips } from '../shared.ts';

const DARK = '#403d39';
const LIGHT = '#f0efea';
export const SLIPS = { blunder: '#d62f3a', mistake: '#ee8a35', inaccuracy: '#e0b52e' } as const;
type Slip = keyof typeof SLIPS;
/** White's chance, from −1 (Black wins) to 1, after an evaluation in pawns. */
export const chance = (v: number): number => (Math.abs(v) >= 100 ? Math.sign(v) : 2 / (1 + Math.exp(-0.4 * v)) - 1);
const evals = (s: ChessEvalSpec) => s.evals.map((v) => (Number.isFinite(v) ? v : 0));
/** Bad moves: how much of his chance the side that moved gave away. */
export function slips(list: number[]): { ply: number; kind: Slip }[] {
  const out: { ply: number; kind: Slip }[] = [];
  list.forEach((v, i) => {
    const before = chance(i ? list[i - 1] : 0.2);
    const lost = ((i % 2 ? 1 : -1) * (chance(v) - before) * 100) / 2;
    const kind: Slip | null = lost >= 30 ? 'blunder' : lost >= 18 ? 'mistake' : lost >= 9 ? 'inaccuracy' : null;
    if (kind) out.push({ ply: i + 1, kind });
  });
  return out;
}
const said = (v: number) =>
  Math.abs(v) >= 100 ? `${v > 0 ? '' : '−'}M` : `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(1)}`;
const moveName = (s: ChessEvalSpec, ply: number) =>
  `${Math.ceil(ply / 2)}${ply % 2 ? '.' : '…'} ${s.moves?.[ply - 1] ?? ''}`.trim();

function draw(c: Ctx, s: ChessEvalSpec): void {
  const list = evals(s);
  const n = list.length;
  const found = slips(list);
  const bottom =
    c.h > 160 && found.length
      ? legend(
          c,
          (Object.keys(SLIPS) as Slip[]).map((k) => ({ name: `${k[0].toUpperCase()}${k.slice(1)}`, color: SLIPS[k] })),
        )
      : 0;
  const head = (s.white || s.black) && c.h > 120 ? 20 : 0;
  if (head)
    text(c, 6, 14, fit(`${s.white ?? 'White'} – ${s.black ?? 'Black'}`, c.w - 12, 12, c.theme.font), c.svg, {
      size: 12,
      weight: 700,
      fill: c.theme.strong,
    });
  const L = 22;
  const R = c.w - 6;
  const T = head + 4;
  const B = c.h - bottom - 18;
  if (B - T < 10) return;
  const mid = (T + B) / 2;
  const y = (v: number) => mid - chance(v) * ((B - T) / 2);
  const x = (ply: number) => L + 8 + ((ply - 0.5) / Math.max(1, n)) * (R - L - 8);
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  const last = n ? list[n - 1] : 0;
  svgEl('rect', { x: 2, y: T, width: 14, height: B - T, rx: 2, fill: DARK }, back);
  const bar = svgEl(
    'rect',
    { x: 2, y: y(last), width: 14, height: Math.max(0, B - y(last)), rx: 2, fill: LIGHT, stroke: DARK },
    back,
  );
  grow(c, bar, 0, B, 'Y', 0, 1200);
  svgEl('rect', { x: L, y: T, width: R - L, height: B - T, fill: DARK, rx: 3 }, back);
  for (let m = 10; m * 2 <= n + 1; m += 10)
    text(c, x(m * 2 - 1), B + 13, String(m), back, { anchor: 'middle', size: 10, fill: c.theme.muted });
  if (!n) return;
  const g = series(c);
  const pts = list.map((v, i): [number, number] => [x(i + 1), y(v)]);
  const plot = svgEl('g', {}, g);
  svgEl(
    'path',
    {
      d: `M${L} ${mid}L${linePath(pts).slice(1)}L${R} ${pts[n - 1][1]}L${R} ${B}L${L} ${B}Z`,
      fill: LIGHT,
      'data-series': 'White',
    },
    plot,
  );
  svgEl('line', { x1: L, x2: R, y1: mid, y2: mid, stroke: '#8a8580', 'stroke-dasharray': '3 3' }, plot);
  grow(c, plot, L, 0, 'X', 0, 1200);
  const cursor = svgEl(
    'line',
    { y1: T, y2: B, stroke: '#4f9dde', 'stroke-width': 1.5, opacity: 0, 'pointer-events': 'none' },
    g,
  );
  hover(
    c,
    plot,
    (mx, my) => {
      const ply = Math.max(1, Math.min(n, Math.round(((mx - L - 8) / (R - L - 8)) * n + 0.5)));
      cursor.setAttribute('x1', String(x(ply)));
      cursor.setAttribute('x2', String(x(ply)));
      cursor.setAttribute('opacity', '0.9');
      c.tip(mx, my, moveName(s, ply), [{ name: 'evaluation', value: said(list[ply - 1]) }]);
    },
    () => cursor.setAttribute('opacity', '0'),
  );
  if (!found.length) addMark(c, { x: x(n), y: y(last), label: `Final evaluation ${said(last)}` });
  found.forEach((f, i) => {
    const [px, py] = pts[f.ply - 1];
    const dot = svgEl(
      'circle',
      {
        cx: px,
        cy: py,
        r: Math.max(3, Math.min(6, (R - L) / n / 1.5)),
        fill: SLIPS[f.kind],
        stroke: '#ffffff',
        'stroke-width': 1.2,
      },
      g,
    );
    appear(c, dot, 1200 + i * 80);
    tips(c, dot, moveName(s, f.ply), [
      {
        color: SLIPS[f.kind],
        name: `${f.kind} by ${f.ply % 2 ? 'White' : 'Black'}`,
        value: `${said(list[f.ply - 2] ?? 0.2)} → ${said(list[f.ply - 1])}`,
      },
    ]);
    if (s.onItemClick) clickable(dot, moveName(s, f.ply), () => s.onItemClick?.(String(f.ply)));
  });
}

export const chesseval: ChartDefinition<ChessEvalSpec> = {
  draw,
  describe: (s) => {
    const list = evals(s);
    const found = slips(list);
    return `${s.white ?? 'White'} against ${s.black ?? 'Black'}, ${Math.ceil(list.length / 2)} moves, final evaluation ${said(list.at(-1) ?? 0)}; ${
      found.filter((f) => f.kind === 'blunder').length
    } blunders, ${found.filter((f) => f.kind === 'mistake').length} mistakes`;
  },
  table: (s) => {
    const found = new Map(slips(evals(s)).map((f) => [f.ply, f.kind]));
    return [
      ['Move', 'Side', 'Played', 'Evaluation', 'Note'],
      ...evals(s).map((v, i): Cell[] => [
        Math.ceil((i + 1) / 2),
        i % 2 ? 'Black' : 'White',
        s.moves?.[i] ?? null,
        v,
        found.get(i + 1) ?? null,
      ]),
    ];
  },
};
