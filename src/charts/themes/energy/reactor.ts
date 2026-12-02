import { addMark, isNum, text, type Ctx, type Row } from '../../../core/context.ts';
import { fit, nextId, svgEl } from '../../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../../core/registry.ts';
import type { ReactorSpec } from '../../../specs/themes-energy.ts';
import { appear, grow, series, tips } from '../../shared.ts';
import { ALERT, clamp, HIGH, LOW, OK, WATCH } from './kit.ts';

const GLOW = '#4fb3ff';
const STEEL = '#7d8794';
const ROD = '#3a4249';
const FUEL = '#e9b44c';
const STATES: Record<NonNullable<ReactorSpec['state']>, [string, string]> = {
  running: ['Running', OK],
  starting: ['Starting', LOW],
  stopping: ['Stopping', WATCH],
  shutdown: ['Shut down', '#9aa5ad'],
  refuelling: ['Refuelling', HIGH],
};

function draw(c: Ctx, s: ReactorSpec): void {
  if (!isNum(s.power) || !isNum(s.rods)) return;
  const power = clamp(s.power, 0, 120);
  const rods = clamp(s.rods, 0, 100);
  const g = series(c);
  const F = c.theme.font;
  const side = c.w >= 300 ? Math.min(220, c.w * 0.5) : 0;
  const W = c.w - side;
  // The vessel.
  const vh = Math.max(20, c.h - 16);
  const vw = Math.max(12, Math.min(W - 16, vh * 0.55));
  const vx = (W - vw) / 2;
  const vy = 8;
  const id = nextId();
  const defs = c.svg.querySelector('defs') ?? svgEl('defs', {}, c.svg);
  const grad = svgEl('radialGradient', { id }, defs);
  svgEl('stop', { offset: 0, 'stop-color': GLOW, 'stop-opacity': 0.15 + 0.6 * (power / 100) }, grad);
  svgEl('stop', { offset: 1, 'stop-color': GLOW, 'stop-opacity': 0.05 }, grad);
  svgEl(
    'rect',
    {
      x: vx,
      y: vy,
      width: vw,
      height: vh,
      rx: vw / 2,
      fill: STEEL,
      'fill-opacity': 0.25,
      stroke: STEEL,
      'stroke-width': 3,
    },
    g,
  );
  svgEl(
    'rect',
    {
      x: vx + 5,
      y: vy + 5,
      width: Math.max(1, vw - 10),
      height: Math.max(1, vh - 10),
      rx: Math.max(1, vw / 2 - 5),
      fill: `url(#${id})`,
    },
    g,
  );
  // The core: assemblies of fuel, and the rods that go down into it.
  const cx0 = vx + vw * 0.16;
  const cw = vw * 0.68;
  const cy0 = vy + vh * 0.38;
  const chh = vh * 0.46;
  const n = Math.max(3, Math.min(9, Math.floor(cw / 9)));
  const step = cw / n;
  const core = svgEl('g', { 'data-part': 'core' }, g);
  for (let k = 0; k < n; k++)
    svgEl(
      'rect',
      {
        x: cx0 + k * step + step * 0.18,
        y: cy0,
        width: step * 0.64,
        height: chh,
        rx: 1.5,
        fill: FUEL,
        'fill-opacity': 0.85,
      },
      core,
    );
  const depth = (rods / 100) * chh;
  const top = vy + vh * 0.12;
  const rodsG = svgEl('g', { 'data-part': 'rods' }, g);
  for (let k = 1; k < n; k++) {
    const x = cx0 + k * step - step * 0.12;
    const e = svgEl(
      'rect',
      { x, y: top, width: step * 0.24, height: Math.max(0.5, cy0 - top + depth), fill: ROD },
      rodsG,
    );
    grow(c, e, x, top, 'Y', 200, 900);
  }
  svgEl('rect', { x: cx0 - 2, y: top - 4, width: cw + 4, height: 4, fill: ROD }, rodsG);
  appear(c, core, 0, 600);
  const [word, sc] = STATES[s.state ?? (power > 0 ? 'running' : 'shutdown')];
  const rows: Row[] = [
    { color: sc, name: 'State', value: word },
    {
      name: 'Power',
      value: `${c.fmt(s.power)} %${isNum(s.nominal) ? ` · ${c.fmt(Math.round((s.nominal * s.power) / 100))} MW` : ''}`,
    },
    { name: 'Rods in', value: `${c.fmt(rods)} %` },
    ...(isNum(s.temperature) ? [{ name: 'Coolant', value: `${c.fmt(s.temperature)} °C` }] : []),
    ...(isNum(s.pressure) ? [{ name: 'Pressure', value: `${c.fmt(s.pressure)} bar` }] : []),
  ];
  addMark(c, {
    el: core,
    x: vx + vw / 2,
    y: cy0,
    title: s.name ?? 'Reactor',
    rows,
    label: [s.name ?? 'Reactor', ...rows.map((r) => `${r.name}: ${r.value}`)].join(', '),
    point: { label: s.name ?? 'Reactor', value: s.power, index: 0 },
  });
  if (!side) return;
  // Readings on the side, each with its bar.
  const sx = W + 6;
  const sw = side - 14;
  let y = 14;
  text(c, sx, y + 4, fit(s.name ?? 'Reactor', sw - 80, 13, F), g, { size: 13, weight: 700, fill: c.theme.strong });
  svgEl('rect', { x: sx + sw - 74, y: y - 9, width: 74, height: 18, rx: 9, fill: sc }, g);
  text(c, sx + sw - 37, y + 4, word, g, { anchor: 'middle', size: 10, weight: 700, fill: '#ffffff' });
  y += 26;
  const gauges: [string, string, number, string][] = [
    [
      'Power',
      `${c.fmt(s.power)} %${isNum(s.nominal) ? `  ·  ${c.fmt(Math.round((s.nominal * s.power) / 100))} MW` : ''}`,
      power / 100,
      power > 102 ? ALERT : GLOW,
    ],
    ['Rods in the core', `${c.fmt(rods)} %`, rods / 100, ROD],
  ];
  if (isNum(s.temperature))
    gauges.push([
      'Coolant',
      `${c.fmt(s.temperature)} °C`,
      clamp((s.temperature - 250) / 100, 0, 1),
      s.temperature > 330 ? ALERT : HIGH,
    ]);
  if (isNum(s.pressure))
    gauges.push([
      'Primary pressure',
      `${c.fmt(s.pressure)} bar`,
      clamp(s.pressure / 172, 0, 1),
      s.pressure > 165 ? ALERT : LOW,
    ]);
  const room = Math.max(30, Math.min(48, (c.h - y - 4) / gauges.length));
  gauges.forEach(([name, value, t, color], i) => {
    text(c, sx, y + 10, fit(name, sw * 0.42, 11, F), g, { size: 11, fill: c.theme.muted });
    text(c, sx + sw, y + 10, value, g, { anchor: 'end', size: 12, weight: 700, fill: c.theme.strong });
    svgEl('rect', { x: sx, y: y + 16, width: sw, height: 6, rx: 3, fill: c.theme.grid }, g);
    const bar = svgEl(
      'rect',
      { x: sx, y: y + 16, width: Math.max(0, sw * clamp(t, 0, 1)), height: 6, rx: 3, fill: color },
      g,
    );
    grow(c, bar, sx, y, 'X', 200 + i * 100, 700);
    const hit = svgEl('rect', { x: sx, y, width: sw, height: 26, fill: 'transparent' }, g);
    tips(c, hit, name, [{ color, name: '', value }]);
    y += room;
  });
}

export const reactor: ChartDefinition<ReactorSpec> = {
  draw,
  describe: (s) =>
    `${s.name ?? 'Reactor'}: ${s.power} % power, rods ${s.rods} % in${isNum(s.temperature) ? `, ${s.temperature} °C` : ''}`,
  table: (s) => {
    const rows: Cell[][] = [
      ['Reading', 'Value'],
      ['Power (%)', s.power],
      ['Rods in (%)', s.rods],
    ];
    if (isNum(s.nominal)) rows.push(['Power (MW)', Math.round((s.nominal * s.power) / 100)]);
    if (isNum(s.temperature)) rows.push(['Coolant (°C)', s.temperature]);
    if (isNum(s.pressure)) rows.push(['Pressure (bar)', s.pressure]);
    if (s.state) rows.push(['State', s.state]);
    return rows;
  },
};
