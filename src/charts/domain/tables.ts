import { clickable, inkOn, legend, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { TablesSpec } from '../../specs/domain.ts';
import { series, tips, centred } from '../shared.ts';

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
const paint = (c: Ctx, s: TablesSpec, states: string[], state: string): string =>
  c.color(state, s.colors?.[state] ?? PALETTE[state], states.indexOf(state));

function draw(c: Ctx, s: TablesSpec): void {
  const states = [...new Set(s.tables.map((t) => t.state))];
  const bottom = legend(
    c,
    states.map((name) => ({
      name,
      color: paint(c, s, states, name),
      value: String(s.tables.filter((t) => t.state === name).length),
    })),
    true,
  );
  const H = Math.max(20, c.h - bottom);
  const g = series(c);
  const r = Math.max(6, Math.min(c.w / 13, H / 9));
  svgEl(
    'rect',
    {
      x: 2,
      y: 2,
      width: Math.max(1, c.w - 4),
      height: Math.max(1, H - 6),
      rx: 10,
      fill: 'none',
      stroke: c.theme.grid,
      'stroke-width': 2,
    },
    g,
  );
  s.tables.forEach((t, i) => {
    if (c.hidden.has(t.state)) return;
    const color = paint(c, s, states, t.state);
    const x = r * 1.8 + (Math.max(0, Math.min(100, t.x)) / 100) * Math.max(0, c.w - r * 3.6);
    const y = r * 1.8 + (Math.max(0, Math.min(100, t.y)) / 100) * Math.max(0, H - r * 3.6);
    const e = svgEl('g', { 'data-series': t.state, transform: `translate(${x} ${y})` }, g);
    const inner = svgEl('g', {}, e);
    const seats = Math.max(0, Math.min(16, t.seats));
    const size = r * (0.75 + Math.min(8, seats) * 0.04);
    for (let k = 0; k < seats; k++) {
      const a = (k / seats) * Math.PI * 2 - Math.PI / 2;
      const d = size * (t.round === false ? 1.42 : 1.36);
      svgEl(
        'circle',
        { cx: d * Math.cos(a), cy: d * Math.sin(a), r: size * 0.24, fill: color, 'fill-opacity': 0.45 },
        inner,
      );
    }
    if (t.round === false)
      svgEl('rect', { x: -size, y: -size * 0.8, width: size * 2, height: size * 1.6, rx: 4, fill: color }, inner);
    else svgEl('circle', { r: size, fill: color }, inner);
    centred(c, inner, t.name, 0, 0, size * 1.6, {
      size: Math.max(7, size * 0.5),
      weight: 700,
      fill: inkOn(color),
      lines: 1,
    });
    if (c.anim)
      c.animate(inner, [{ transform: 'scale(0)' }, { transform: 'none' }], 450, i * 60, 'cubic-bezier(.34,1.4,.64,1)');
    tips(c, e, t.name, [{ color, name: t.state, value: `${t.seats}` }, ...(t.detail ? [{ name: t.detail }] : [])]);
    if (s.onTableClick)
      clickable(e, t.name, () => {
        s.onTableClick?.(t.name);
      });
  });
}

export const tables: ChartDefinition<TablesSpec> = {
  draw,
  describe: (s) => s.tables.map((t) => `${t.name} ${t.state}`).join(', '),
  table: (s) => [
    ['Table', 'Seats', 'State', 'Detail'],
    ...s.tables.map((t) => [t.name, t.seats, t.state, t.detail ?? '']),
  ],
};
