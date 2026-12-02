import { isNum, legend, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { linePath } from '../../core/path.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { AudiogramSpec } from '../../specs/health.ts';
import { appear, series, tips, trace } from '../shared.ts';
import { ALERT, band, clamp, DEEP, FAIR, HIGH, names, OK, plot, WATCH } from './kit.ts';

const FREQUENCIES = [250, 500, 1000, 2000, 4000, 8000];
const BANDS: [number, number, string, string][] = [
  [-10, 25, 'Normal', OK],
  [25, 40, 'Mild', FAIR],
  [40, 55, 'Moderate', WATCH],
  [55, 70, 'Moderately severe', HIGH],
  [70, 90, 'Severe', ALERT],
  [90, 120, 'Profound', DEEP],
];
/** Band of a level of hearing, from its threshold in decibels. */
export const lossOf = (db: number): string => (BANDS.find(([, to]) => db <= to) ?? BANDS[5])[2];
/** Mean of the thresholds at 500, 1000, 2000 and 4000 Hz, when all four are known. */
export function pta(s: AudiogramSpec, ear: 'right' | 'left'): number | null {
  const f = s.frequencies ?? FREQUENCIES;
  const v = [500, 1000, 2000, 4000].map((k) => s[ear]?.[f.indexOf(k)]);
  return v.every(isNum) ? Math.round(v.reduce((a, b) => a + b, 0) / 4) : null;
}
const hz = (f: number) => (f >= 1000 ? `${f / 1000}k` : String(f));

function draw(c: Ctx, s: AudiogramSpec): void {
  const f = s.frequencies ?? FREQUENCIES;
  if (!f.length) return;
  const ears = [
    { key: 'right' as const, name: 'Right ear', color: '#d1495b', data: s.right ?? [] },
    { key: 'left' as const, name: 'Left ear', color: '#4f9dde', data: s.left ?? [] },
  ];
  const lh = legend(c, ears, true);
  const ticks = c.h > 300 ? [-10, 0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120] : [0, 20, 40, 60, 80, 100, 120];
  const p = plot(
    c,
    names(f.length),
    { min: -10, max: 120, ticks },
    { x: (i) => hz(f[i] ?? 0), xTitle: 'Frequency (Hz)', yTitle: 'dB HL', bottom: lh, flip: true },
  );
  BANDS.forEach(([a, b, name, color]) => band(c, p, a, b, color, name, 0.12));
  const g = series(c);
  ears.forEach((ear, k) => {
    if (c.hidden.has(ear.name)) return;
    const pts = f.map((_, i): [number, number] | null =>
      isNum(ear.data[i]) ? [p.x(i), p.y(clamp(ear.data[i], -10, 120))] : null,
    );
    const line = svgEl(
      'path',
      {
        d: linePath(pts),
        fill: 'none',
        stroke: ear.color,
        'stroke-width': 1.8,
        'stroke-dasharray': k ? '5 3' : undefined,
        'data-series': ear.name,
      },
      g,
    );
    line.setAttribute('pointer-events', 'none');
    trace(c, line, k * 300, 900);
    pts.forEach((q, i) => {
      if (!q) return;
      const [x, y] = q;
      const e = svgEl('g', { 'data-series': ear.name }, g);
      // The usual marks: a ring for the right ear, a cross for the left one.
      if (k === 0)
        svgEl('circle', { cx: x, cy: y, r: 5.5, fill: c.theme.surface, stroke: ear.color, 'stroke-width': 2.2 }, e);
      else {
        svgEl('rect', { x: x - 6, y: y - 6, width: 12, height: 12, fill: 'transparent' }, e);
        svgEl(
          'path',
          {
            d: `M${x - 5} ${y - 5}L${x + 5} ${y + 5}M${x + 5} ${y - 5}L${x - 5} ${y + 5}`,
            stroke: ear.color,
            'stroke-width': 2.4,
            'stroke-linecap': 'round',
          },
          e,
        );
      }
      appear(c, e, 200 + k * 300 + i * 80, 250);
      const db = ear.data[i]!;
      tips(c, e, `${f[i]} Hz`, [{ color: ear.color, name: ear.name, value: `${db} dB` }, { name: lossOf(db) }]);
    });
  });
}

export const audiogram: ChartDefinition<AudiogramSpec> = {
  draw,
  describe: (s) =>
    (['right', 'left'] as const)
      .map((e) => {
        const v = pta(s, e);
        return `${e === 'right' ? 'Right' : 'Left'} ear ${v === null ? 'not measured' : `${v} dB, ${lossOf(v).toLowerCase()}`}`;
      })
      .join('; '),
  table: (s) => [
    ['Frequency (Hz)', 'Right ear (dB)', 'Left ear (dB)'],
    ...(s.frequencies ?? FREQUENCIES).map((f, i): Cell[] => [f, s.right?.[i] ?? null, s.left?.[i] ?? null]),
  ],
};
