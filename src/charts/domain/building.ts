import { clickable, inkOn, legend, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { BuildingSpec } from '../../specs/domain.ts';
import { series, appear, tips, centred } from '../shared.ts';

const PALETTE: Record<string, string> = {
  free: '#3aa76d',
  available: '#3aa76d',
  let: '#4f9dde',
  rented: '#4f9dde',
  sold: '#c8384f',
  busy: '#c8384f',
  occupied: '#c8384f',
  reserved: '#e9b44c',
  booked: '#e9b44c',
  closed: '#9aa5ad',
};
const paint = (c: Ctx, s: BuildingSpec, states: string[], state: string): string =>
  c.color(state, s.colors?.[state] ?? PALETTE[state], states.indexOf(state));

function draw(c: Ctx, s: BuildingSpec): void {
  const n = s.floors.length;
  if (!n) return;
  const states = [...new Set(s.floors.flatMap((f) => f.units.map((u) => u.state)))];
  const count = (state: string) => s.floors.reduce((t, f) => t + f.units.filter((u) => u.state === state).length, 0);
  const bottom = legend(
    c,
    states.map((name) => ({ name, color: paint(c, s, states, name), value: String(count(name)) })),
    true,
  );
  const F = c.theme.font;
  const L = 10 + Math.min(c.w * 0.3, Math.max(0, ...s.floors.map((f) => textWidth(f.name, 11, F))));
  const roof = Math.min(26, c.h * 0.1);
  const H = Math.max(10, c.h - bottom - roof - 8);
  const step = H / n;
  const most = Math.max(1, ...s.floors.map((f) => f.units.length));
  const W = Math.max(10, Math.min(c.w - L - 4, step * most * 2.4));
  const x = L + (c.w - L - W) / 2;
  const g = series(c);
  svgEl(
    'path',
    { d: `M${x - 6} ${roof}L${x + W / 2} 2L${x + W + 6} ${roof}Z`, fill: c.theme.muted, 'fill-opacity': 0.55 },
    g,
  );
  svgEl('rect', { x, y: roof, width: W, height: H, fill: c.theme.grid, 'fill-opacity': 0.5, stroke: c.theme.muted }, g);
  svgEl(
    'path',
    { d: `M${Math.max(0, x - 24)} ${roof + H}H${Math.min(c.w, x + W + 24)}`, stroke: c.theme.muted, 'stroke-width': 3 },
    g,
  );
  s.floors.forEach((f, i) => {
    const y = roof + i * step;
    text(c, x - 8, y + step / 2 + 4, fit(f.name, L, 11, F), g, { anchor: 'end', size: 11 });
    const w = W / Math.max(1, f.units.length);
    f.units.forEach((u, j) => {
      if (c.hidden.has(u.state)) return;
      const color = paint(c, s, states, u.state);
      const e = svgEl('g', { 'data-series': u.state }, g);
      svgEl(
        'rect',
        { x: x + j * w + w * 0.08, y: y + step * 0.12, width: w * 0.84, height: step * 0.76, rx: 3, fill: color },
        e,
      );
      if (w > 22 && step > 15)
        centred(c, e, u.name, x + (j + 0.5) * w, y + step / 2, w * 0.76, {
          size: Math.min(11, step * 0.42),
          fill: inkOn(color),
          lines: 1,
        });
      appear(c, e, (n - i) * 120 + j * 50, 300);
      tips(c, e, u.name, [{ color, name: f.name, value: u.state }]);
      if (s.onUnitClick)
        clickable(e, u.name, () => {
          s.onUnitClick?.(u.name);
        });
    });
  });
}

export const building: ChartDefinition<BuildingSpec> = {
  draw,
  describe: (s) =>
    s.floors.map((f) => `${f.name}: ${f.units.map((u) => `${u.name} ${u.state}`).join(', ')}`).join('; '),
  table: (s) => [
    ['Floor', 'Unit', 'State'],
    ...s.floors.flatMap((f) => f.units.map((u): Cell[] => [f.name, u.name, u.state])),
  ],
};
