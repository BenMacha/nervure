import { text, type Ctx } from '../../../core/context.ts';
import { svgEl } from '../../../core/dom.ts';
import { polar, ringPath } from '../../../core/path.ts';
import type { Cell, ChartDefinition } from '../../../core/registry.ts';
import type { CarClusterSpec } from '../../../specs/themes-living.ts';
import { scaled } from '../../diagram/scaled.ts';
import { series, tips } from '../../shared.ts';
import { BAD, BLUE, clamp, fin, GOOD, icon, label, num, WATCH } from './kit.ts';

const SWEEP = 0.75 * Math.PI;
const angle = (f: number) => -SWEEP + 2 * SWEEP * clamp(f, 0, 1);
const roundStep = (span: number) => [1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000].find((s) => span / s <= 12) ?? 2000;

interface Dial {
  min: number;
  max: number;
  value: number;
  /** Labels every `step`, written by `show`. */
  step: number;
  show: (v: number) => string;
  zones: { from: number; to: number; color: string }[];
  figure: string;
  unit: string;
  name: string;
}

function dial(c: Ctx, g: SVGGElement, cx: number, cy: number, r: number, d: Dial, delay: number): void {
  const e = svgEl('g', { 'data-part': 'dial', 'data-series': d.name }, g);
  const span = d.max - d.min || 1;
  const f = (v: number) => (v - d.min) / span;
  svgEl('circle', { cx, cy, r, fill: c.theme.surface, stroke: c.theme.grid, 'stroke-width': 2 }, e);
  for (const z of d.zones)
    svgEl(
      'path',
      { d: ringPath(cx, cy, r * 0.8, r * 0.9, angle(f(z.from)), angle(f(z.to))), fill: z.color, opacity: 0.9 },
      e,
    );
  // ticks: long and numbered on each step, short between
  const minor = d.step / 5;
  for (let v = d.min, k = 0; v <= d.max + 1e-9 && k < 200; v += minor, k++) {
    const major = Math.abs(Math.round((v - d.min) / d.step) * d.step - (v - d.min)) < minor / 2;
    const a = angle(f(v));
    const [x1, y1] = polar(cx, cy, r * (major ? 0.78 : 0.84), a);
    const [x2, y2] = polar(cx, cy, r * 0.92, a);
    svgEl(
      'line',
      { x1, y1, x2, y2, stroke: c.theme.label, 'stroke-width': major ? 2 : 1, 'stroke-linecap': 'round' },
      e,
    );
    if (major && r >= 50) {
      const [tx, ty] = polar(cx, cy, r * 0.64, a);
      label(c, tx, ty + 4, d.show(v), e, { anchor: 'middle', size: Math.max(9, r * 0.12), fill: c.theme.label });
    }
  }
  // the needle turns from the start to its value
  const needle = svgEl('g', {}, e);
  const [nx, ny] = polar(cx, cy, r * 0.86, 0);
  svgEl(
    'path',
    { d: `M${cx - r * 0.035} ${cy}L${nx} ${ny}L${cx + r * 0.035} ${cy}Z`, fill: BAD, 'stroke-linejoin': 'round' },
    needle,
  );
  const to = (angle(f(d.value)) * 180) / Math.PI;
  needle.setAttribute('transform', `rotate(${to.toFixed(1)} ${cx} ${cy})`);
  if (c.anim) {
    needle.style.transformOrigin = `${cx}px ${cy}px`;
    needle.removeAttribute('transform');
    needle.style.transform = `rotate(${to}deg)`;
    c.animate(
      needle,
      [{ transform: `rotate(${(-SWEEP * 180) / Math.PI}deg)` }, { transform: `rotate(${to}deg)` }],
      1200,
      delay,
    );
  }
  svgEl('circle', { cx, cy, r: r * 0.09, fill: c.theme.strong }, e);
  const fig = text(c, cx, cy + r * 0.48, '', e, {
    anchor: 'middle',
    size: Math.max(11, r * 0.26),
    weight: 800,
    fill: c.theme.strong,
  });
  c.count(d.min, d.value, (v) => {
    fig.textContent = d.figure === 'rpm' ? num(c, v / 1000, 1) : num(c, v);
  });
  label(c, cx, cy + r * 0.66, d.unit, e, { anchor: 'middle', size: Math.max(9, r * 0.11), fill: c.theme.muted });
  tips(c, e, d.name, [{ color: BAD, name: '', value: `${num(c, d.value)} ${d.figure === 'rpm' ? 'rpm' : d.unit}` }]);
}

/** A small bar with an icon: fuel or battery, temperature. */
function bar(
  c: Ctx,
  g: SVGGElement,
  x: number,
  y: number,
  w: number,
  f: number,
  name: string,
  ico: string,
  value: string,
  color: string,
): void {
  const e = svgEl('g', { 'data-part': 'level', 'data-series': name }, g);
  icon(e, ico, x + 8, y + 4, 14, c.theme.label);
  const bx = x + 20;
  const bw = Math.max(4, w - 20);
  svgEl('rect', { x: bx, y, width: bw, height: 8, rx: 4, fill: c.theme.grid }, e);
  const fill = svgEl('rect', { x: bx, y, width: Math.max(0.5, bw * clamp(f, 0, 1)), height: 8, rx: 4, fill: color }, e);
  if (c.anim) {
    fill.style.transformOrigin = `${bx}px ${y}px`;
    c.animate(fill, [{ transform: 'scaleX(0)' }, { transform: 'none' }], 900, 300);
  }
  svgEl('rect', { x, y: y - 6, width: w, height: 20, fill: 'transparent' }, e);
  tips(c, e, name, [{ color, name: '', value }]);
}

function draw(c0: Ctx, s: CarClusterSpec): void {
  const c = scaled(c0, 460, 230);
  const g = series(c);
  const W = c.w;
  const H = c.h;
  const r = Math.max(20, Math.min(W * 0.19, H * 0.44));
  const cy = H / 2 + r * 0.06;
  const [x1, x2] = [Math.max(r + 4, W * 0.22), Math.min(W - r - 4, W * 0.78)];
  const unit = s.speedUnit ?? 'km/h';
  const maxSpeed = Math.max(20, fin(s.maxSpeed, 220));
  dial(
    c,
    g,
    x1,
    cy,
    r,
    {
      min: 0,
      max: maxSpeed,
      value: clamp(fin(s.speed), 0, maxSpeed),
      step: roundStep(maxSpeed) * (maxSpeed / roundStep(maxSpeed) > 8 ? 2 : 1),
      show: (v) => num(c, v),
      zones: [],
      figure: 'speed',
      unit,
      name: 'Speed',
    },
    0,
  );
  if (s.electric || s.power != null) {
    const top = Math.max(20, fin(s.maxPower, 150));
    dial(
      c,
      g,
      x2,
      cy,
      r,
      {
        min: -50,
        max: top,
        value: clamp(fin(s.power), -50, top),
        step: roundStep(top + 50) * 2,
        show: (v) => num(c, v),
        zones: [{ from: -50, to: 0, color: GOOD }],
        figure: 'power',
        unit: 'kW',
        name: 'Power',
      },
      150,
    );
  } else {
    const max = Math.max(1000, fin(s.maxRpm, 7000));
    const red = clamp(fin(s.redline, max * 0.85), 0, max);
    dial(
      c,
      g,
      x2,
      cy,
      r,
      {
        min: 0,
        max,
        value: clamp(fin(s.rpm), 0, max),
        step: 1000,
        show: (v) => num(c, v / 1000),
        zones: [{ from: red, to: max, color: BAD }],
        figure: 'rpm',
        unit: '× 1000 rpm',
        name: 'Engine speed',
      },
      150,
    );
  }
  // between the dials: the gear, the levels, the range
  const mx = W / 2;
  const mw = Math.max(30, x2 - x1 - 2 * r - 16);
  const left = mx - mw / 2;
  if (s.gear) {
    const e = svgEl('g', { 'data-part': 'gear' }, g);
    const t = text(c, mx, cy - r * 0.35, s.gear, e, {
      anchor: 'middle',
      size: Math.min(40, r * 0.45),
      weight: 800,
      fill: c.theme.strong,
    });
    t.setAttribute('pointer-events', 'none');
    svgEl('rect', { x: mx - 20, y: cy - r * 0.8, width: 40, height: r * 0.55, fill: 'transparent' }, e);
    tips(c, e, 'Gear', [{ name: '', value: s.gear }]);
  }
  if (s.fuel != null && Number.isFinite(s.fuel)) {
    const f = clamp(s.fuel, 0, 100);
    bar(
      c,
      g,
      left,
      cy - 2,
      mw,
      f / 100,
      s.electric ? 'Battery' : 'Fuel',
      s.electric ? 'bolt' : 'fuel',
      `${num(c, f)} %`,
      f < 15 ? BAD : f < 30 ? WATCH : s.electric ? GOOD : BLUE,
    );
  }
  if (s.temperature != null && Number.isFinite(s.temperature)) {
    const t = s.temperature;
    const f = (t - 40) / 90;
    bar(c, g, left, cy + 22, mw, f, 'Temperature', 'temp', `${num(c, t)} °C`, t > 110 ? BAD : t < 70 ? BLUE : GOOD);
  }
  const lines = [
    s.range != null && Number.isFinite(s.range) ? `${num(c, s.range)} ${unit.replace(/\/h$/, '')} left` : '',
    s.odometer != null && Number.isFinite(s.odometer) ? `${num(c, s.odometer)} ${unit.replace(/\/h$/, '')}` : '',
  ].filter(Boolean);
  lines.forEach((l, i) =>
    label(c, mx, cy + 56 + i * 16, l, g, {
      anchor: 'middle',
      size: 11,
      weight: i ? 400 : 700,
      fill: i ? c.theme.muted : c.theme.strong,
    }),
  );
}

export const carcluster: ChartDefinition<CarClusterSpec> = {
  draw,
  describe: (s) =>
    [
      `${fin(s.speed)} ${s.speedUnit ?? 'km/h'}`,
      s.electric || s.power != null ? `${fin(s.power)} kW` : s.rpm != null ? `${s.rpm} rpm` : '',
      s.gear ? `gear ${s.gear}` : '',
      s.fuel != null ? `${s.electric ? 'battery' : 'fuel'} ${s.fuel} %` : '',
      s.temperature != null ? `${s.temperature} °C` : '',
    ]
      .filter(Boolean)
      .join(', ')
      .replace(/^/, 'Car dashboard: '),
  table: (s) => {
    const rows: Cell[][] = [['Gauge', 'Value', 'Unit']];
    rows.push(['Speed', fin(s.speed), s.speedUnit ?? 'km/h']);
    if (s.electric || s.power != null) rows.push(['Power', fin(s.power), 'kW']);
    else if (s.rpm != null) rows.push(['Engine speed', s.rpm, 'rpm']);
    if (s.fuel != null) rows.push([s.electric ? 'Battery' : 'Fuel', s.fuel, '%']);
    if (s.temperature != null) rows.push(['Temperature', s.temperature, '°C']);
    if (s.gear) rows.push(['Gear', s.gear, '']);
    if (s.range != null) rows.push(['Range', s.range, (s.speedUnit ?? 'km/h').replace(/\/h$/, '')]);
    if (s.odometer != null) rows.push(['Odometer', s.odometer, (s.speedUnit ?? 'km/h').replace(/\/h$/, '')]);
    return rows;
  },
};
