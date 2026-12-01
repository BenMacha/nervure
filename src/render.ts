import { animate, fit, nextId, reducedMotion, svgEl, textWidth } from './dom.ts';
import { areaPath, barPath, linePath, polar, ringPath } from './path.ts';
import { labelStride, linear, niceDomain, type Domain } from './scale.ts';
import type { ChartHandle, ChartSpec, GaugeSpec, PieSpec, RadarSpec, RenderOptions, ScatterSpec, Series, Theme, XYSpec } from './types.ts';

const LIGHT: Theme = { strong: '#111827', label: '#374151', muted: '#6b7280', grid: '#e5e7eb', halo: '#ffffff', surface: '#ffffff', font: 'system-ui, sans-serif' };
const SIZE = 12;

interface Row { color?: string; name: string; value?: string }
interface Ctx {
  svg: SVGGElement; root: SVGSVGElement; top: number; w: number; h: number; theme: Theme; anim: boolean;
  fmt: (v: number, series?: string) => string;
  /** Shows the tooltip at a point of the drawing. */
  tip: (x: number, y: number, title: string, rows: Row[]) => void;
  hide: () => void;
}
const text = (c: Ctx, x: number, y: number, s: string, parent: Element, o: { anchor?: 'start' | 'middle' | 'end'; size?: number; fill?: string; weight?: number } = {}) =>
  svgEl('text', { x, y, 'text-anchor': o.anchor ?? 'start', 'font-size': o.size ?? SIZE, fill: o.fill ?? c.theme.label, 'font-weight': o.weight, 'font-family': c.theme.font }, parent, s);

/** Centred legend at the bottom, wrapped on several lines. Returns the height used. */
function legend(c: Ctx, items: { name: string; color: string; value?: string }[]): number {
  if (!items.length) return 0;
  const lines: { name: string; color: string; value?: string; w: number }[][] = [[]]; let used = 0;
  for (const it of items) {
    const label = fit(it.value ? `${it.name} ${it.value}` : it.name, c.w - 40, SIZE, c.theme.font);
    const w = 22 + textWidth(label, SIZE, c.theme.font) + 16;
    if (used + w > c.w && lines[lines.length - 1].length) { lines.push([]); used = 0; }
    lines[lines.length - 1].push({ ...it, name: label, w }); used += w;
  }
  const height = lines.length * 22 + 8;
  const g = svgEl('g', { 'data-part': 'legend' }, c.svg);
  lines.forEach((line, k) => {
    let x = (c.w - line.reduce((s, i) => s + i.w, 0)) / 2 + 8; const y = c.h - height + 8 + k * 22;
    for (const it of line) {
      svgEl('rect', { x, y: y + 1, width: 12, height: 12, rx: 3, fill: it.color }, g);
      text(c, x + 18, y + 11, it.name, g);
      x += it.w;
    }
  });
  return height;
}

function gradient(c: Ctx, color: string, from: number, to: number, horizontal = false): string {
  const id = nextId();
  const defs = c.svg.querySelector('defs') ?? svgEl('defs', {}, c.svg);
  const g = svgEl('linearGradient', horizontal ? { id, x1: 0, x2: 1, y1: 0, y2: 0 } : { id, x1: 0, x2: 0, y1: 0, y2: 1 }, defs);
  svgEl('stop', { offset: 0, 'stop-color': color, 'stop-opacity': from }, g);
  svgEl('stop', { offset: 1, 'stop-color': color, 'stop-opacity': to }, g);
  return `url(#${id})`;
}

const isNum = (v: number | null | undefined): v is number => v != null && Number.isFinite(v);

function drawXY(c: Ctx, s: XYSpec): void {
  const n = s.categories.length; const H = !!s.horizontal; const F = c.theme.font;
  const axes = s.axes?.length ? s.axes : [{}];
  const bars = s.series.filter((x) => x.kind === 'bar');
  const shown = s.series.filter((x) => x.legend !== false);
  const bottomLegend = s.legend ? legend(c, shown.map((x) => ({ name: x.name, color: x.color }))) : 0;

  const sum = (i: number, sign: 1 | -1, until = bars.length) => bars.slice(0, until).reduce((t, b) => { const v = b.data[i]; return isNum(v) && Math.sign(v) === sign ? t + v : t; }, 0);
  const domains: Domain[] = axes.map((a, k) => {
    const mine = s.series.filter((x) => (x.axis ?? 0) === k);
    const values = mine.flatMap((x) => [...x.data, ...(x.low ?? [])]).filter(isNum);
    if (s.stacked) s.categories.forEach((_, i) => values.push(sum(i, 1), sum(i, -1)));
    return niceDomain(values, { zero: mine.some((x) => x.kind === 'bar' || x.kind === 'area'), count: H ? Math.max(2, Math.floor(c.w / 110)) : Math.max(2, Math.floor(c.h / 60)), min: a.min, max: a.max });
  });

  const tickW = (d: Domain) => Math.max(0, ...d.ticks.map((t) => textWidth(c.fmt(t), SIZE, F)));
  const m = { t: 14, r: 14, b: bottomLegend + 26, l: 14 };
  const labelMax = Math.min(s.labelWidth ?? 150, c.w * 0.42);
  if (H) {
    m.l = 10 + Math.min(labelMax, Math.max(0, ...s.categories.map((x) => textWidth(x, SIZE, F))));
    const labelled = s.totals || bars.some((b) => b.showLabel);
    if (labelled) m.r = 12 + Math.max(0, ...s.categories.map((_, i) => textWidth(c.fmt(s.totals ? sum(i, 1) : Math.max(0, ...bars.map((b) => b.data[i] ?? 0))), SIZE, F)));
  } else {
    axes.forEach((a, k) => { const w = tickW(domains[k]) + 12; if (a.side === 'right') m.r = Math.max(m.r, w); else m.l = Math.max(m.l, w); });
    if (bars.some((b) => b.showLabel)) m.t = 24;
  }
  const L = m.l; const R = Math.max(L + 10, c.w - m.r); const T = m.t; const B = Math.max(T + 10, c.h - m.b);
  const value = domains.map((d) => (H ? linear(d, L, R) : linear(d, B, T)));
  const band = (H ? B - T : R - L) / Math.max(1, n);
  const centre = (i: number) => (H ? (s.reverse ? B - (i + 0.5) * band : T + (i + 0.5) * band) : L + (i + 0.5) * band);

  // Grid and axis labels
  const inside = (x: number, label: string) => { const half = textWidth(label, SIZE, F) / 2 + 2; return Math.max(half, Math.min(c.w - half, x)); };
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  const zero = (d: Domain) => Math.min(d.max, Math.max(d.min, 0));
  axes.forEach((a, k) => domains[k].ticks.forEach((t, j) => {
    const p = value[k](t);
    const skip = H ? labelStride(domains[k].ticks.length, R - L, tickW(domains[k]) + 12) : 1;
    if (k === 0 && s.grid !== false) svgEl('line', { ...(H ? { x1: p, x2: p, y1: T, y2: B } : { x1: L, x2: R, y1: p, y2: p }), stroke: c.theme.grid, 'stroke-dasharray': s.grid === 'dashed' ? '4 4' : undefined, 'stroke-width': t === 0 ? 1.5 : 1 }, back);
    if (H) { if (j % skip === 0) text(c, inside(p, c.fmt(t)), B + 18, c.fmt(t), back, { anchor: 'middle' }); }
    else text(c, a.side === 'right' ? R + 8 : L - 8, p + 4, c.fmt(t), back, { anchor: a.side === 'right' ? 'start' : 'end' });
  }));
  if (H) {
    const every = labelStride(n, B - T, 14);
    s.categories.forEach((x, i) => { if (i % every === 0) { const t = text(c, L - 8, centre(i) + 4, fit(x, m.l - 10, SIZE, F), back, { anchor: 'end' }); if (t.textContent !== x) svgEl('title', {}, t, x); } });
  } else {
    const w = Math.max(24, ...s.categories.map((x) => textWidth(x, SIZE, F))) + 10;
    const every = labelStride(n, R - L, Math.min(w, 90));
    s.categories.forEach((x, i) => { if (i % every === 0) { const t = fit(x, every * band - 4, SIZE, F); text(c, inside(centre(i), t), B + 18, t, back, { anchor: 'middle' }); } });
  }

  const marks = svgEl('g', { 'data-part': 'series' }, c.svg);
  // Bars
  const inner = band * 0.72; const thick = Math.max(1, s.stacked ? inner : inner / Math.max(1, bars.length));
  bars.forEach((b, k) => {
    const ax = b.axis ?? 0; const base = value[ax](zero(domains[ax]));
    b.data.forEach((v, i) => {
      if (!isNum(v)) return;
      let a = base; let z = value[ax](v);
      if (s.stacked) { if (v === 0) return; const before = sum(i, v > 0 ? 1 : -1, k); a = value[ax](before); z = value[ax](before + v); }
      const color = b.colors?.[i] ?? b.color;
      const fill = b.gradient ? gradient(c, color, 1, H ? 0.55 : 0.4, H) : color;
      const start = centre(i) - inner / 2 + (s.stacked ? 0 : k * thick); const gap = s.stacked ? 0 : Math.min(1, thick / 8);
      const last = !s.stacked || k === bars.length - 1 || bars.slice(k + 1).every((o) => !o.data[i]);
      const len = Math.abs(z - a); const positive = v >= 0;
      const p = svgEl('path', {
        d: H ? barPath(Math.min(a, z), start + gap, len, thick - 2 * gap, last ? 4 : 0, positive ? 'right' : 'left') : barPath(start + gap, Math.min(a, z), thick - 2 * gap, len, last ? 4 : 0, positive ? 'top' : 'bottom'),
        fill, 'data-series': b.name,
      }, marks);
      if (c.anim) { p.style.transformOrigin = H ? `${base}px 0` : `0 ${base}px`; animate(p, [{ transform: H ? 'scaleX(0)' : 'scaleY(0)' }, { transform: 'none' }], 700, Math.min(500, i * 25) + k * 40); }
      if (s.stacked && b.showLabel !== false && len > textWidth(c.fmt(v), 11, F) + 8 && H) text(c, (a + z) / 2, start + thick / 2 + 4, c.fmt(v), marks, { anchor: 'middle', size: 11, fill: '#ffffff' });
      if (!s.stacked && b.showLabel) {
        if (H) text(c, z + (positive ? 6 : -6), start + thick / 2 + 4, c.fmt(v, b.name), marks, { anchor: positive ? 'start' : 'end', size: 11 });
        else text(c, start + thick / 2, positive ? z - 6 : z + 14, c.fmt(v, b.name), marks, { anchor: 'middle', size: 11 });
      }
    });
  });
  if (s.totals && H) s.categories.forEach((_, i) => text(c, value[0](sum(i, 1)) + 6, centre(i) + 4, c.fmt(sum(i, 1)), marks, { size: 11, weight: 600 }));

  // Lines, areas, bands (vertical charts)
  if (!H) s.series.forEach((x: Series, k) => {
    if (x.kind === 'bar') return;
    const y = value[x.axis ?? 0];
    const top = x.data.map((v, i): [number, number] | null => (isNum(v) ? [centre(i), y(v)] : null));
    if (x.kind === 'band' || x.kind === 'area') {
      const floor = y(zero(domains[x.axis ?? 0]));
      const bottom = x.kind === 'band' ? (x.low ?? []).map((v, i): [number, number] | null => (isNum(v) ? [centre(i), y(v)] : null)) : top.map((p): [number, number] | null => (p ? [p[0], floor] : null));
      const area = svgEl('path', { d: areaPath(top, bottom), fill: x.kind === 'area' ? gradient(c, x.color, x.opacity ?? 0.25, 0.02) : x.color, 'fill-opacity': x.kind === 'band' ? x.opacity ?? 0.2 : undefined }, marks);
      if (c.anim) animate(area, [{ opacity: 0 }, { opacity: 1 }], 700, 250);
      if (x.kind === 'band') return;
    }
    const line = svgEl('path', { d: linePath(top), fill: 'none', stroke: x.color, 'stroke-width': x.width ?? 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'stroke-dasharray': x.dashed ? '6 4' : undefined, 'stroke-opacity': x.dashed ? 0.6 : undefined, 'data-series': x.name }, marks);
    if (c.anim) {
      if (x.dashed) animate(line, [{ opacity: 0 }, { opacity: 1 }], 600, 200);
      else { line.setAttribute('pathLength', '1'); animate(line, [{ strokeDasharray: '1', strokeDashoffset: '1' }, { strokeDasharray: '1', strokeDashoffset: '0' }], 1000, k * 80, 'cubic-bezier(.65,0,.35,1)'); }
    }
    // An isolated point between two gaps has no segment: its dot is always drawn.
    top.forEach((p, i) => {
      const alone = p && !top[i - 1] && !top[i + 1];
      if (!p || (x.dots === false && !alone) || (x.dashed && !alone)) return;
      const dot = svgEl('circle', { cx: p[0], cy: p[1], r: 4, fill: x.colors?.[i] ?? x.color, stroke: c.theme.halo, 'stroke-width': 2 }, marks);
      if (c.anim) animate(dot, [{ opacity: 0 }, { opacity: 1 }], 300, 400 + (i / Math.max(1, n)) * 600);
    });
  });

  // Hover: one zone for the whole plot, nearest category
  const guide = svgEl(H ? 'rect' : 'line', { stroke: H ? undefined : c.theme.muted, 'stroke-dasharray': H ? undefined : '3 3', fill: H ? c.theme.muted : undefined, 'fill-opacity': H ? 0.07 : undefined, visibility: 'hidden', 'pointer-events': 'none', 'data-part': 'guide' }, c.svg);
  const zone = svgEl('rect', { x: H ? 0 : L, y: T, width: H ? c.w : R - L, height: B - T, fill: 'transparent', 'data-part': 'hover' }, c.svg);
  const show = (px: number, py: number) => {
    const pos = H ? (s.reverse ? B - py : py - T) : px - L;
    const i = Math.max(0, Math.min(n - 1, Math.floor(pos / band)));
    if (!n) return;
    const at = centre(i);
    for (const [k, v] of Object.entries(H ? { x: 0, y: at - band / 2, width: c.w, height: band } : { x1: at, x2: at, y1: T, y2: B })) guide.setAttribute(k, String(v));
    guide.setAttribute('visibility', 'visible');
    const rows = s.series.flatMap((x): Row[] => { const v = x.data[i]; const lo = x.low?.[i]; return isNum(v) ? [{ color: x.colors?.[i] ?? x.color, name: x.name, value: x.kind === 'band' && isNum(lo) ? `${c.fmt(lo, x.name)} – ${c.fmt(v, x.name)}` : c.fmt(v, x.name) }] : []; });
    if (s.totals) rows.push({ name: 'Total', value: c.fmt(sum(i, 1)) });
    c.tip(H ? px : at, H ? at : py, s.categories[i], rows);
  };
  hover(c, zone, show, () => guide.setAttribute('visibility', 'hidden'));
}

/** Mouse and touch on a zone, in drawing coordinates. */
function hover(c: Ctx, zone: Element, show: (x: number, y: number) => void, leave?: () => void): void {
  zone.addEventListener('pointermove', (e) => { const b = c.root.getBoundingClientRect(); const p = e as PointerEvent; show(p.clientX - b.left, p.clientY - b.top - c.top); });
  zone.addEventListener('pointerleave', () => { leave?.(); c.hide(); });
}

function drawPie(c: Ctx, s: PieSpec): void {
  const data = s.data.filter((d) => d.value > 0); const total = data.reduce((t, d) => t + d.value, 0);
  const pct = (v: number) => `${c.fmt(Math.round((v / total) * 1000) / 10)} %`;
  const wide = (s.labels ?? true) && c.w >= 420;
  const bottom = (s.labels ?? true) && !wide ? legend(c, data.map((d) => ({ name: d.name, color: d.color, value: pct(d.value) }))) : 0;
  const room = wide ? Math.min(150, 30 + Math.max(0, ...data.map((d) => textWidth(`${d.name} : ${pct(d.value)}`, 11, c.theme.font)))) : 8; const h = c.h - bottom;
  const r1 = Math.max(10, Math.min((c.w - 2 * room) / 2, h / 2 - (wide ? 18 : 8)) * (s.outer ?? 0.9)); const r0 = r1 * ((s.inner ?? 0.6) / (s.outer ?? 0.9));
  const cx = c.w / 2; const cy = h / 2;
  if (!total) { text(c, cx, cy, '–', c.svg, { anchor: 'middle', fill: c.theme.muted }); return; }
  let a = 0; const g = svgEl('g', { 'data-part': 'series' }, c.svg);
  const labels: { mid: number; text: string; right: boolean; y: number }[] = [];
  data.forEach((d, i) => {
    const end = a + (d.value / total) * Math.PI * 2; const mid = (a + end) / 2;
    const p = svgEl('path', { d: ringPath(cx, cy, r0, r1, a, end), fill: d.color, stroke: c.theme.halo, 'stroke-width': data.length > 1 ? 1.5 : 0, 'data-series': d.name }, g);
    if (c.anim) { p.style.transformOrigin = `${cx}px ${cy}px`; animate(p, [{ opacity: 0, transform: 'scale(.82)' }, { opacity: 1, transform: 'none' }], 600, i * 60); }
    hover(c, p, (x, y) => { p.setAttribute('opacity', '0.82'); c.tip(x, y, d.name, [{ color: d.color, name: s.title ?? '', value: `${c.fmt(d.value)} (${pct(d.value)})` }]); }, () => p.removeAttribute('opacity'));
    if (wide) labels.push({ mid, text: `${d.name} : ${pct(d.value)}`, right: Math.sin(mid) >= 0, y: cy - (r1 + 16) * Math.cos(mid) });
    a = end;
  });
  // Outside labels: pushed apart on each side, then joined to their slice
  for (const right of [true, false]) {
    const side = labels.filter((l) => l.right === right).sort((x, y) => x.y - y.y); const gap = 15;
    side.forEach((l, i) => { l.y = Math.max(l.y, i ? side[i - 1].y + gap : 12); });
    for (let i = side.length - 1, max = h - 6; i >= 0; i--) { side[i].y = Math.min(side[i].y, max); max = side[i].y - gap; }
    side.filter((l) => l.y >= 8).forEach((l) => {
      const [x0, y0] = polar(cx, cy, r1 + 2, l.mid); const x1 = right ? cx + r1 + 16 : cx - r1 - 16;
      svgEl('path', { d: `M${x0} ${y0}L${x1} ${l.y - 4}`, stroke: c.theme.grid, fill: 'none' }, g);
      const t = text(c, right ? x1 + 4 : x1 - 4, l.y, fit(l.text, right ? c.w - x1 - 8 : x1 - 8, 11, c.theme.font), g, { anchor: right ? 'start' : 'end', size: 11 });
      if (t.textContent !== l.text) svgEl('title', {}, t, l.text);
    });
  }
}

function drawRadar(c: Ctx, s: RadarSpec): void {
  const n = s.indicators.length; if (!n) return;
  const bottom = s.series.length > 1 ? legend(c, s.series) : 0;
  const cx = c.w / 2; const cy = (c.h - bottom) / 2; const r = Math.max(10, Math.min(c.w / 2 - 80, cy - 26));
  const max = niceDomain([...s.series.flatMap((x) => x.values), ...s.indicators.map((i) => i.max ?? 0)], { zero: true, count: 4, min: 0 });
  const at = (i: number, v: number) => polar(cx, cy, (v / (max.max || 1)) * r, (i / n) * Math.PI * 2);
  const ring = (f: (i: number) => number) => `${linePath(s.indicators.map((_, i) => at(i, f(i))))}Z`;
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  max.ticks.filter((t) => t > 0).forEach((t) => { svgEl('path', { d: ring(() => t), fill: 'none', stroke: c.theme.grid }, back); if (t < max.max) text(c, cx + 4, cy - (t / max.max) * r - 3, c.fmt(t), back, { size: 10, fill: c.theme.muted }); });
  s.indicators.forEach((ind, i) => {
    const [x, y] = at(i, max.max); svgEl('line', { x1: cx, y1: cy, x2: x, y2: y, stroke: c.theme.grid }, back);
    const [lx, ly] = polar(cx, cy, r + 12, (i / n) * Math.PI * 2); const dx = lx - cx; const anchor = Math.abs(dx) < 8 ? 'middle' : dx > 0 ? 'start' : 'end';
    const t = text(c, lx, ly + 4, fit(ind.name, anchor === 'middle' ? 160 : anchor === 'start' ? c.w - lx - 4 : lx - 4, 11, c.theme.font), back, { anchor, size: 11 }); if (t.textContent !== ind.name) svgEl('title', {}, t, ind.name);
  });
  const marks = svgEl('g', { 'data-part': 'series' }, c.svg);
  s.series.forEach((x, k) => {
    const p = svgEl('path', { d: ring((i) => x.values[i] ?? 0), fill: x.color, 'fill-opacity': 0.2, stroke: x.color, 'stroke-width': 2, 'stroke-linejoin': 'round' }, marks);
    if (c.anim) { p.style.transformOrigin = `${cx}px ${cy}px`; animate(p, [{ transform: 'scale(0)' }, { transform: 'none' }], 800, k * 120); }
  });
  const zone = svgEl('circle', { cx, cy, r: r + 10, fill: 'transparent', 'data-part': 'hover' }, c.svg);
  hover(c, zone, (px, py) => {
    const i = ((Math.round((Math.atan2(px - cx, cy - py) / (Math.PI * 2)) * n) % n) + n) % n;
    c.tip(px, py, s.indicators[i].name, s.series.map((x) => ({ color: x.color, name: x.name, value: c.fmt(x.values[i] ?? 0, x.name) })));
  });
}

function drawGauge(c: Ctx, s: GaugeSpec): void {
  const max = s.max ?? 100; const f = Math.max(0, Math.min(1, s.value / (max || 1)));
  const r = Math.max(10, Math.min(c.w / 2 - 12, c.h - 46)); const cx = c.w / 2; const cy = Math.min(c.h - 30, (c.h + r) / 2); const w = r * 0.4;
  const arc = `M${cx - r + w / 2} ${cy}A${r - w / 2} ${r - w / 2} 0 0 1 ${cx + r - w / 2} ${cy}`;
  svgEl('path', { d: arc, fill: 'none', stroke: c.theme.grid, 'stroke-width': w }, c.svg);
  if (f > 0) {
    const p = svgEl('path', { d: arc, fill: 'none', stroke: s.color, 'stroke-width': w, pathLength: 1, 'stroke-dasharray': `${f} 2`, 'data-part': 'series' }, c.svg);
    if (c.anim) animate(p, [{ strokeDasharray: '0 2' }, { strokeDasharray: `${f} 2` }], 1100);
  }
  text(c, cx, cy - 6, `${c.fmt(s.value)}${s.unit ?? ''}`, c.svg, { anchor: 'middle', size: 24, weight: 700 });
  if (s.name) text(c, cx, cy + 20, fit(s.name, c.w - 8, SIZE, c.theme.font), c.svg, { anchor: 'middle', fill: c.theme.muted });
}

function drawScatter(c: Ctx, s: ScatterSpec): void {
  const X = niceDomain(s.data.map((p) => p.x), { count: Math.max(2, Math.floor(c.w / 110)) }); const Y = niceDomain(s.data.map((p) => p.y), { count: Math.max(2, Math.floor(c.h / 60)) });
  const L = 18 + Math.max(0, ...Y.ticks.map((t) => textWidth(c.fmt(t), SIZE, c.theme.font))) + (s.yLabel ? 16 : 0); const R = c.w - 20; const T = 20; const B = c.h - (s.xLabel ? 46 : 28);
  const x = linear(X, L, R); const y = linear(Y, B, T); const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  Y.ticks.forEach((t) => { svgEl('line', { x1: L, x2: R, y1: y(t), y2: y(t), stroke: c.theme.grid }, back); text(c, L - 8, y(t) + 4, c.fmt(t), back, { anchor: 'end' }); });
  X.ticks.forEach((t) => { svgEl('line', { x1: x(t), x2: x(t), y1: T, y2: B, stroke: c.theme.grid }, back); text(c, x(t), B + 18, c.fmt(t), back, { anchor: 'middle' }); });
  if (s.xLabel) text(c, (L + R) / 2, c.h - 6, s.xLabel, back, { anchor: 'middle', fill: c.theme.muted, size: 11 });
  if (s.yLabel) text(c, 0, 0, s.yLabel, back, { anchor: 'middle', fill: c.theme.muted, size: 11 }).setAttribute('transform', `translate(12 ${(T + B) / 2}) rotate(-90)`);
  const marks = svgEl('g', { 'data-part': 'series' }, c.svg);
  s.data.slice().sort((a, b) => (b.r ?? 0) - (a.r ?? 0)).forEach((p, i) => {
    const color = p.color ?? s.color; const clickable = !!s.onPointClick && p.id !== undefined;
    const dot = svgEl('circle', { cx: x(p.x), cy: y(p.y), r: 4 + (Math.max(0, Math.min(100, p.r ?? 0)) / 100) * 14, fill: color, 'fill-opacity': p.color ? 0.55 : 0.35, stroke: color, 'stroke-opacity': 0.8, tabindex: clickable ? 0 : undefined, role: clickable ? 'button' : undefined, 'aria-label': clickable ? p.label : undefined }, marks);
    if (clickable) { dot.style.cursor = 'pointer'; dot.addEventListener('click', () => s.onPointClick!(p)); dot.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); s.onPointClick!(p); } }); }
    hover(c, dot, (px, py) => { const lines = s.tooltip?.(p, (v) => c.fmt(v)) ?? [p.label, `${c.fmt(p.x)} · ${c.fmt(p.y)}`]; c.tip(px, py, lines[0] ?? '', lines.slice(1).map((name) => ({ name }))); });
    if (c.anim) { dot.style.transformOrigin = `${x(p.x)}px ${y(p.y)}px`; animate(dot, [{ transform: 'scale(0)' }, { transform: 'none' }], 500, Math.min(600, i * 12)); }
  });
}

function describe(s: ChartSpec): string {
  if (s.description) return s.description;
  if (s.type === 'xy') return `${s.series.map((x) => x.name).join(', ')} (${s.categories.length})`;
  if (s.type === 'pie') return s.data.map((d) => `${d.name} ${d.value}`).join(', ');
  if (s.type === 'gauge') return `${s.name ?? ''} ${s.value}${s.unit ?? ''}`.trim();
  if (s.type === 'radar') return s.series.map((x) => x.name).join(', ');
  return `${s.data.length} points`;
}

/** Draws a chart inside `host`, which must have a size. The drawing follows the size of `host`. */
export function createChart(host: HTMLElement, first: ChartSpec, options: RenderOptions = {}): ChartHandle {
  let spec = first; let opts = options; let played = false; let frame = 0;
  if (typeof getComputedStyle === 'function' && getComputedStyle(host).position === 'static') host.style.position = 'relative';
  const svg = svgEl('svg', { role: 'img', style: 'display:block;width:100%;height:100%;overflow:visible' }, host);
  const tip = document.createElement('div');
  tip.setAttribute('role', 'tooltip');
  tip.style.cssText = 'position:absolute;left:0;top:0;z-index:20;pointer-events:none;opacity:0;transition:opacity .12s;max-width:320px;padding:8px 10px;border-radius:8px;font-size:12px;line-height:1.45;box-shadow:0 6px 20px -6px rgba(0,0,0,.28)';
  host.appendChild(tip);

  const draw = () => {
    const w = host.clientWidth || 600; const h = host.clientHeight || 320;
    const theme: Theme = { ...LIGHT, ...opts.theme };
    const nf = new Intl.NumberFormat(opts.locale, { maximumFractionDigits: 2 });
    svg.replaceChildren();
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.setAttribute('aria-label', spec.title ? `${spec.title}. ${describe(spec)}` : describe(spec));
    Object.assign(tip.style, { background: theme.surface, color: theme.label, border: `1px solid ${theme.grid}`, fontFamily: theme.font });
    const hide = () => { tip.style.opacity = '0'; };
    hide();
    const top = Math.min(spec.insetTop ?? 0, h / 2);
    const g = svgEl('g', top ? { transform: `translate(0 ${top})` } : {}, svg);
    const ctx: Ctx = {
      svg: g, root: svg, top, w, h: h - top, theme, anim: !played && opts.animate !== false && !reducedMotion(), hide,
      fmt: spec.format ?? ((v) => nf.format(v)),
      tip: (x, y, title, rows) => {
        // textContent only: names and categories come from data and are never parsed as HTML.
        const head = document.createElement('div'); head.textContent = title; head.style.cssText = `font-weight:600;color:${theme.strong}`;
        tip.replaceChildren(head, ...rows.map((r) => {
          const line = document.createElement('div'); line.style.cssText = 'display:flex;align-items:center;gap:6px;white-space:nowrap';
          if (r.color) { const dot = document.createElement('span'); dot.style.cssText = `width:9px;height:9px;border-radius:3px;flex:none;background:${r.color}`; line.appendChild(dot); }
          line.append(r.value !== undefined && r.name ? `${r.name} : ` : r.name);
          if (r.value !== undefined) { const b = document.createElement('b'); b.textContent = r.value; line.appendChild(b); }
          return line;
        }));
        const tw = tip.offsetWidth; const th = tip.offsetHeight;
        tip.style.transform = `translate(${Math.round(Math.max(0, x + 14 + tw > w ? x - tw - 14 : x + 14))}px,${Math.round(Math.max(0, Math.min(h - th, y + top - th / 2)))}px)`;
        tip.style.opacity = '1';
      },
    };
    if (spec.type === 'xy') drawXY(ctx, spec); else if (spec.type === 'pie') drawPie(ctx, spec); else if (spec.type === 'radar') drawRadar(ctx, spec); else if (spec.type === 'gauge') drawGauge(ctx, spec); else drawScatter(ctx, spec);
    spec.decorate?.({ svg, width: w, height: h, theme });
    played = true;
  };
  draw();

  const size = () => `${host.clientWidth}x${host.clientHeight}`;
  let last = size();
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(() => {
    if (size() === last) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => { last = size(); draw(); });
  }) : null;
  observer?.observe(host);

  const toSVG = () => {
    const copy = svg.cloneNode(true) as SVGSVGElement; const [, , w, h] = svg.getAttribute('viewBox')!.split(' ');
    copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); copy.setAttribute('width', w); copy.setAttribute('height', h);
    copy.removeAttribute('style');
    // CSS variables mean nothing outside the page: replaced by their computed colour.
    const from = svg.querySelectorAll<SVGElement>('*'); const to = copy.querySelectorAll<SVGElement>('*');
    from.forEach((e, i) => (['fill', 'stroke', 'stop-color'] as const).forEach((a) => { if (e.getAttribute(a)?.includes('var(')) to[i].setAttribute(a, getComputedStyle(e).getPropertyValue(a)); }));
    copy.querySelectorAll('[data-part="hover"],[data-part="guide"]').forEach((e) => e.remove());
    return new XMLSerializer().serializeToString(copy);
  };
  return {
    svg,
    update(next, o) { spec = next; if (o) opts = o; played = false; draw(); },
    resize: draw,
    destroy() { observer?.disconnect(); cancelAnimationFrame(frame); svg.remove(); tip.remove(); },
    toSVG,
    async toPNG(scale = 2, background = opts.theme?.surface ?? LIGHT.surface) {
      const [, , w, h] = svg.getAttribute('viewBox')!.split(' ').map(Number);
      const img = new Image();
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(toSVG())}`;
      await img.decode();
      const cv = document.createElement('canvas'); cv.width = w * scale; cv.height = h * scale;
      const g = cv.getContext('2d')!; g.fillStyle = background; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(img, 0, 0, cv.width, cv.height);
      return new Promise<Blob>((ok, ko) => cv.toBlob((b) => (b ? ok(b) : ko(new Error('PNG export failed'))), 'image/png'));
    },
  };
}
