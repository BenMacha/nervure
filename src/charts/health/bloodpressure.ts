import { isNum, legend, text, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { linePath } from '../../core/path.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import { niceDomain } from '../../core/scale.ts';
import type { BloodPressureSpec } from '../../specs/health.ts';
import { appear, series, tips, trace } from '../shared.ts';
import { ALERT, clamp, DEEP, HIGH, OK, plot, WATCH } from './kit.ts';

const NAMES = ['Normal', 'Elevated', 'Stage 1', 'Stage 2', 'Crisis'];
const COLORS = [OK, WATCH, HIGH, ALERT, DEEP];
/** Category of a reading, from 0 (normal) to 4 (crisis). */
export const bpLevel = (sys: number, dia: number): number =>
  sys > 180 || dia > 120 ? 4 : sys >= 140 || dia >= 90 ? 3 : sys >= 130 || dia >= 80 ? 2 : sys >= 120 ? 1 : 0;
const valid = (s: BloodPressureSpec) => (s.data ?? []).filter((d) => isNum(d.systolic) && isNum(d.diastolic));

function draw(c: Ctx, s: BloodPressureSpec): void {
  const list = valid(s);
  const name = (i: number) => s.labels?.[i] ?? NAMES[i];
  const lh = legend(
    c,
    COLORS.map((color, i) => ({ name: name(i), color })),
  );
  const top = (v: number) => Math.ceil(v / 10) * 10;
  const xd = niceDomain([], { min: 40, max: top(Math.max(130, ...list.map((d) => d.diastolic + 5))) });
  const yd = niceDomain([], { min: 70, max: top(Math.max(200, ...list.map((d) => d.systolic + 5))) });
  const p = plot(c, xd, yd, { xTitle: 'Diastolic (mmHg)', yTitle: 'Systolic (mmHg)', bottom: lh });
  // Regions from the largest to the smallest, each one laid on the ones before it.
  const zones: [number, number, number][] = [
    [xd.max, yd.max, 4],
    [120, 180, 3],
    [90, 140, 2],
    [80, 130, 1],
    [80, 120, 0],
  ];
  for (const [dx, sy, k] of zones) {
    const box = { x: p.L, y: p.y(sy), width: p.x(dx) - p.L, height: p.B - p.y(sy) };
    svgEl('rect', { ...box, fill: c.theme.surface }, p.back);
    svgEl('rect', { ...box, fill: COLORS[k], 'fill-opacity': 0.2 }, p.back);
  }
  for (const [, sy, k] of zones) {
    const room = (k === 4 ? p.y(180) : k === 0 ? p.B : p.y(zones[5 - k][1])) - p.y(sy);
    if (room >= 14 && p.R - p.L > 120)
      text(c, p.L + 5, p.y(sy) + 12, name(k), p.back, { size: 10, weight: 600, fill: c.theme.label });
  }
  if (!list.length) return;
  const g = series(c);
  const pts = list.map((d): [number, number] => [
    p.x(clamp(d.diastolic, xd.min, xd.max)),
    p.y(clamp(d.systolic, yd.min, yd.max)),
  ]);
  const path = svgEl(
    'path',
    { d: linePath(pts), fill: 'none', stroke: c.theme.muted, 'stroke-width': 1, 'stroke-opacity': 0.6 },
    g,
  );
  path.setAttribute('pointer-events', 'none');
  trace(c, path, 0, 900);
  list.forEach((d, i) => {
    const k = bpLevel(d.systolic, d.diastolic);
    const last = i === list.length - 1;
    const e = svgEl(
      'circle',
      { cx: pts[i][0], cy: pts[i][1], r: last ? 7 : 4.5, fill: COLORS[k], stroke: c.theme.halo, 'stroke-width': 1.5 },
      g,
    );
    appear(c, e, 200 + i * 40, 300);
    tips(c, e, d.label, [
      { color: COLORS[k], name: name(k), value: `${d.systolic}/${d.diastolic} mmHg` },
      ...(isNum(d.pulse) ? [{ name: 'Pulse', value: `${d.pulse} bpm` }] : []),
    ]);
    if (last) {
      const t = text(c, pts[i][0] + 10, pts[i][1] - 8, `${d.systolic}/${d.diastolic}`, g, {
        size: 12,
        weight: 700,
        fill: c.theme.strong,
      });
      if (pts[i][0] > p.R - 60) {
        t.setAttribute('text-anchor', 'end');
        t.setAttribute('x', String(pts[i][0] - 10));
      }
      appear(c, t, 600);
    }
  });
}

export const bloodpressure: ChartDefinition<BloodPressureSpec> = {
  draw,
  describe: (s) => {
    const list = valid(s);
    const d = list.at(-1);
    return d
      ? `${list.length} readings, the last ${d.systolic}/${d.diastolic} mmHg: ${NAMES[bpLevel(d.systolic, d.diastolic)]}`
      : 'No reading';
  },
  table: (s) => [
    ['Reading', 'Systolic', 'Diastolic', 'Pulse', 'Category'],
    ...valid(s).map((d): Cell[] => [
      d.label,
      d.systolic,
      d.diastolic,
      d.pulse ?? null,
      NAMES[bpLevel(d.systolic, d.diastolic)],
    ]),
  ],
};
