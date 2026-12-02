import { legend, text, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { DentalSpec, ToothState } from '../../specs/health.ts';
import { appear, series, tips } from '../shared.ts';
import { ALERT, HIGH, LOW, WATCH } from './kit.ts';

const STATES: ToothState[] = ['healthy', 'caries', 'filled', 'crown', 'root', 'implant', 'missing'];
const WORDS: Record<ToothState, string> = {
  healthy: 'Healthy',
  caries: 'Caries',
  filled: 'Filling',
  crown: 'Crown',
  root: 'Root canal',
  implant: 'Implant',
  missing: 'Missing',
};
const FILLS: Partial<Record<ToothState, string>> = {
  caries: ALERT,
  filled: LOW,
  crown: WATCH,
  root: HIGH,
  implant: '#7a5195',
};
/** Width of a tooth from the middle: incisors, canine, premolars, molars. */
const WIDTH = [0.86, 0.7, 0.8, 0.74, 0.74, 1.1, 1.02, 0.94];
/** FDI numbers from the left of the drawing (the right of the patient) to its right. */
export const UPPER = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28];
export const LOWER = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];
const stateOf = (s: DentalSpec) => new Map((s.data ?? []).map((d) => [d.tooth, d]));

function draw(c: Ctx, s: DentalSpec): void {
  const known = stateOf(s);
  const word = (k: ToothState) => s.labels?.[k] ?? WORDS[k];
  const fill = (k: ToothState) => FILLS[k] ?? c.theme.grid;
  const used = STATES.filter((k) => k === 'healthy' || [...known.values()].some((d) => d.state === k));
  const lh = legend(
    c,
    used.map((k) => ({ name: word(k), color: k === 'missing' ? c.theme.muted : fill(k) })),
  );
  const H = c.h - lh;
  const gap = Math.max(8, H * 0.06);
  // The largest tooth, and room for it and its number between the arch and the edge.
  const cap = Math.max(4, H * 0.09);
  const b = Math.max(10, H / 2 - gap / 2 - cap * 0.7 - 14);
  const a = Math.max(20, Math.min(c.w / 2 - 26, b * 1.8));
  const cx = c.w / 2;
  const g = series(c);
  let order = 0;
  [UPPER, LOWER].forEach((teeth, arch) => {
    const cy = H / 2 + (arch ? gap / 2 : -gap / 2);
    const dir = arch ? 1 : -1;
    // A half ellipse cut in small steps, to place teeth by length along it.
    const steps = 120;
    const pts = Array.from({ length: steps + 1 }, (_, i): [number, number] => {
      const t = Math.PI - (i / steps) * Math.PI;
      return [cx + a * Math.cos(t), cy + dir * b * Math.sin(t)];
    });
    const len = [0];
    for (let i = 1; i <= steps; i++)
      len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = len[steps];
    const widths = teeth.map((n) => WIDTH[(n % 10) - 1] ?? 1);
    const unit = total / widths.reduce((x, y) => x + y, 0);
    let run = 0;
    teeth.forEach((n, i) => {
      const at = (run + widths[i] / 2) * unit;
      run += widths[i];
      const k = Math.max(
        1,
        len.findIndex((l) => l >= at),
      );
      const [x, y] = pts[k];
      const angle = (Math.atan2(pts[k][1] - pts[k - 1][1], pts[k][0] - pts[k - 1][0]) * 180) / Math.PI;
      const w = widths[i] * Math.min(unit * 0.86, cap / 1.1);
      const h = w * (n % 10 <= 3 ? 1.3 : 1.05);
      const d = known.get(n);
      const state = d?.state && STATES.includes(d.state) ? d.state : 'healthy';
      const e = svgEl('g', { 'data-series': state, transform: `rotate(${Math.round(angle * 10) / 10} ${x} ${y})` }, g);
      const missing = state === 'missing';
      svgEl(
        'rect',
        {
          x: x - w / 2,
          y: y - h / 2,
          width: w,
          height: h,
          rx: Math.min(w, h) * 0.38,
          fill: missing ? 'none' : fill(state),
          stroke: missing ? c.theme.muted : state === 'healthy' ? c.theme.muted : c.theme.halo,
          'stroke-width': missing ? 1.2 : 1,
          'stroke-dasharray': missing ? '3 2' : undefined,
        },
        e,
      );
      if (state === 'implant')
        svgEl(
          'line',
          { x1: x, x2: x, y1: y - h * 0.3, y2: y + h * 0.3, stroke: '#ffffff', 'stroke-width': Math.max(1, w * 0.12) },
          e,
        );
      appear(c, e, order++ * 22, 250);
      tips(c, e, `Tooth ${n}`, [{ color: missing ? undefined : fill(state), name: word(state), value: d?.note }]);
      // The number, outside the arch.
      if (w >= 11) {
        const gx = (x - cx) / (a * a);
        const gy = (y - cy) / (b * b);
        const off = (h / 2 + 8) / (Math.hypot(gx, gy) || 1);
        text(c, x + gx * off, y + gy * off + 3, String(n), g, { anchor: 'middle', size: 9, fill: c.theme.muted });
      }
    });
  });
  if (c.w >= 260) {
    text(c, 4, H / 2 + 4, 'R', g, { size: 11, weight: 700, fill: c.theme.muted });
    text(c, c.w - 4, H / 2 + 4, 'L', g, { anchor: 'end', size: 11, weight: 700, fill: c.theme.muted });
  }
}

export const dental: ChartDefinition<DentalSpec> = {
  draw,
  describe: (s) => {
    const list = s.data ?? [];
    const parts = STATES.slice(1)
      .map((k) => [k, list.filter((d) => d.state === k).length] as const)
      .filter(([, n]) => n)
      .map(([k, n]) => `${n} ${WORDS[k].toLowerCase()}`);
    return `32 teeth${parts.length ? `: ${parts.join(', ')}` : ', all healthy'}`;
  },
  table: (s) => {
    const known = stateOf(s);
    return [
      ['Tooth', 'State', 'Note'],
      ...[...UPPER, ...LOWER].map((n): Cell[] => [n, known.get(n)?.state ?? 'healthy', known.get(n)?.note ?? '']),
    ];
  },
};
