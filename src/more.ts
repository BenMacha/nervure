import { clickable, hover, inkOn, isNum, SIZE, text, type Ctx } from './ctx.ts';
import { animate, fit, svgEl, textWidth } from './dom.ts';
import { packCircles, squarify } from './layout.ts';
import { barPath, polar } from './path.ts';
import { labelStride, linear, niceDomain } from './scale.ts';
import type { FunnelSpec, HeatmapSpec, Item, PackSpec, TimelineSpec, TreemapSpec, TreeNode, TreeSpec, WaterfallSpec } from './types.ts';

const series = (c: Ctx) => svgEl('g', { 'data-part': 'series' }, c.svg);
const shown = (c: Ctx, d: Item) => d.label ?? c.fmt(d.value);
const positive = (c: Ctx, data: Item[]) => data.filter((d) => d.value > 0).sort((a, b) => b.value - a.value).map((d, i) => ({ ...d, color: c.color(d.name, d.color, i) }));
function item(c: Ctx, e: SVGElement, d: Item & { color: string }, onItemClick?: (id: string) => void): void {
  hover(c, e, (x, y) => { e.setAttribute('opacity', '0.85'); c.tip(x, y, d.name, [{ color: d.color, name: '', value: shown(c, d) }]); }, () => e.removeAttribute('opacity'));
  if (onItemClick && d.id !== undefined) clickable(e, d.name, () => onItemClick(d.id!));
}
/** Name and value in the middle of a shape, only if they fit. */
function caption(c: Ctx, parent: Element, d: Item & { color: string }, cx: number, cy: number, w: number, h: number): void {
  const fill = inkOn(d.color); const F = c.theme.font; const value = shown(c, d);
  if (w < 34 || h < 16) return;
  const two = h >= 34 && textWidth(value, 11, F) <= w;
  const name = fit(d.name, w, 11, F);
  if (name.length < 3 && name !== d.name) return;
  text(c, cx, cy + (two ? -2 : 4), name, parent, { anchor: 'middle', size: 11, fill });
  if (two) text(c, cx, cy + 13, value, parent, { anchor: 'middle', size: 11, weight: 700, fill });
}

export function drawTreemap(c: Ctx, s: TreemapSpec): void {
  const data = positive(c, s.data); const g = series(c);
  squarify(data.map((d) => d.value), { x: 0, y: 0, w: c.w, h: c.h }).forEach((b, i) => {
    const d = data[i]; const w = Math.max(0, b.w - 2); const h = Math.max(0, b.h - 2);
    const p = svgEl('rect', { x: b.x + 1, y: b.y + 1, width: w, height: h, rx: 4, fill: d.color, 'data-series': d.name }, g);
    if (c.anim) { p.style.transformOrigin = `${b.x + b.w / 2}px ${b.y + b.h / 2}px`; animate(p, [{ opacity: 0, transform: 'scale(.8)' }, { opacity: 1, transform: 'none' }], 450, Math.min(500, i * 18)); }
    item(c, p, d, s.onItemClick);
    const label = svgEl('g', { 'pointer-events': 'none' }, g); caption(c, label, d, b.x + b.w / 2, b.y + b.h / 2, w - 10, h - 4);
  });
}

export function drawPack(c: Ctx, s: PackSpec): void {
  const data = positive(c, s.data); if (!data.length) return;
  const g = series(c); const circles = packCircles(data.map((d) => Math.sqrt(d.value)));
  const x0 = Math.min(...circles.map((p) => p.x - p.r)); const x1 = Math.max(...circles.map((p) => p.x + p.r)); const y0 = Math.min(...circles.map((p) => p.y - p.r)); const y1 = Math.max(...circles.map((p) => p.y + p.r));
  const k = Math.min((c.w - 8) / (x1 - x0), (c.h - 8) / (y1 - y0));
  circles.forEach((p, i) => {
    const d = data[i]; const cx = c.w / 2 + (p.x - (x0 + x1) / 2) * k; const cy = c.h / 2 + (p.y - (y0 + y1) / 2) * k; const r = Math.max(1, p.r * k - 1.5);
    const e = svgEl('circle', { cx, cy, r, fill: d.color, 'data-series': d.name }, g);
    if (c.anim) { e.style.transformOrigin = `${cx}px ${cy}px`; animate(e, [{ transform: 'scale(0)' }, { transform: 'none' }], 600, Math.min(500, i * 20)); }
    item(c, e, d, s.onItemClick);
    const label = svgEl('g', { 'pointer-events': 'none' }, g); caption(c, label, d, cx, cy, r * 1.6, r * 1.2);
  });
}

export function drawFunnel(c: Ctx, s: FunnelSpec): void {
  const data = s.data.map((d, i) => ({ ...d, color: c.color(d.name, d.color, i) })); if (!data.length) return;
  const g = series(c); const max = Math.max(1, ...data.map((d) => d.value)); const row = c.h / data.length; const F = c.theme.font;
  const side = Math.min(c.w * 0.35, 12 + Math.max(0, ...data.map((d) => textWidth(d.name, SIZE, F)))); const W = c.w - side - 64; const mid = side + W / 2;
  const half = (v: number) => Math.max(2, (Math.max(0, v) / max) * W) / 2;
  data.forEach((d, i) => {
    const y = i * row + 2; const h = row - 4; const a = half(d.value); const b = data[i + 1] ? half(data[i + 1].value) : a;
    const p = svgEl('path', { d: `M${mid - a} ${y}H${mid + a}L${mid + b} ${y + h}H${mid - b}Z`, fill: d.color, 'data-series': d.name }, g);
    if (c.anim) { p.style.transformOrigin = `${mid}px 0`; animate(p, [{ transform: 'scaleX(0)' }, { transform: 'none' }], 600, i * 90); }
    item(c, p, d, s.onItemClick);
    text(c, side - 6, y + h / 2 + 4, fit(d.name, side - 8, SIZE, F), g, { anchor: 'end' });
    const inside = textWidth(shown(c, d), SIZE, F) + 12 < Math.min(a, b) * 2;
    const t = text(c, inside ? mid : mid + Math.max(a, b) + 6, y + h / 2 + 4, shown(c, d), g, { anchor: inside ? 'middle' : 'start', weight: 700, fill: inside ? inkOn(d.color) : c.theme.label }); t.setAttribute('pointer-events', 'none');
    const base = s.rate === 'previous' ? data[i - 1]?.value : data[0].value;
    if (s.rate !== false && i > 0 && base) text(c, c.w - 2, y + h / 2 + 4, `${c.fmt(Math.round((d.value / base) * 1000) / 10)} %`, g, { anchor: 'end', size: 11, fill: c.theme.muted });
  });
}

export function drawWaterfall(c: Ctx, s: WaterfallSpec): void {
  const n = s.data.length; if (!n) return;
  let level = 0; const steps = s.data.map((d) => { const from = d.total ? 0 : level; const to = d.total ? d.value : level + d.value; level = to; return { ...d, from, to }; });
  const D = niceDomain(steps.flatMap((d) => [d.from, d.to]), { zero: true, count: Math.max(2, Math.floor(c.h / 60)) }); const F = c.theme.font;
  const L = 12 + Math.max(0, ...D.ticks.map((t) => textWidth(c.fmt(t), SIZE, F))); const R = c.w - 10; const T = 22; const B = c.h - 26; const y = linear(D, B, T); const band = (R - L) / n;
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  D.ticks.forEach((t) => { svgEl('line', { x1: L, x2: R, y1: y(t), y2: y(t), stroke: c.theme.grid }, back); text(c, L - 8, y(t) + 4, c.fmt(t), back, { anchor: 'end' }); });
  const g = series(c); const every = labelStride(n, R - L, Math.min(90, 10 + Math.max(0, ...s.data.map((d) => textWidth(d.name, SIZE, F)))));
  steps.forEach((d, i) => {
    const x = L + i * band + band * 0.14; const w = band * 0.72; const up = d.to >= d.from; const top = y(Math.max(d.from, d.to)); const h = Math.max(1, Math.abs(y(d.from) - y(d.to)));
    const color = d.color ?? (d.total ? s.totalColor ?? c.theme.palette[0] : up ? s.up ?? '#2a9d8f' : s.down ?? '#d1495b');
    const p = svgEl('path', { d: barPath(x, top, w, h, 4, up ? 'top' : 'bottom'), fill: color, 'data-series': d.name }, g);
    if (c.anim) { p.style.transformOrigin = `0 ${y(d.from)}px`; animate(p, [{ transform: 'scaleY(0)' }, { transform: 'none' }], 450, i * 90); }
    hover(c, p, (px, py) => c.tip(px, py, d.name, [{ color, name: '', value: `${!d.total && d.value > 0 ? '+' : ''}${c.fmt(d.value)}` }]));
    if (i + 1 < n) svgEl('line', { x1: x + w, x2: x + band, y1: y(d.to), y2: y(d.to), stroke: c.theme.muted, 'stroke-dasharray': '2 3' }, g);
    text(c, x + w / 2, top - 6, `${!d.total && d.value > 0 ? '+' : ''}${c.fmt(d.value)}`, g, { anchor: 'middle', size: 11 });
    if (i % every === 0) text(c, L + (i + 0.5) * band, B + 18, fit(d.name, band * every - 4, SIZE, F), back, { anchor: 'middle' });
  });
}

export function drawHeatmap(c: Ctx, s: HeatmapSpec): void {
  const F = c.theme.font; const color = c.color('heatmap', s.color, 0);
  const L = 10 + Math.min(s.labelWidth ?? 140, c.w * 0.35, Math.max(0, ...s.rows.map((r) => textWidth(r, SIZE, F)))); const B = c.h - 24; const W = (c.w - L) / Math.max(1, s.columns.length); const H = B / Math.max(1, s.rows.length);
  const all = s.values.flat().filter(isNum); const lo = Math.min(...all, Infinity); const hi = Math.max(...all, -Infinity);
  const g = series(c); const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  s.rows.forEach((r, i) => { if (i % labelStride(s.rows.length, B, 14) === 0) { const t = text(c, L - 8, (i + 0.5) * H + 4, fit(r, L - 10, SIZE, F), back, { anchor: 'end' }); if (t.textContent !== r) svgEl('title', {}, t, r); } });
  const every = labelStride(s.columns.length, c.w - L, 8 + Math.max(16, ...s.columns.map((x) => textWidth(x, SIZE, F))));
  s.columns.forEach((x, j) => { if (j % every === 0) text(c, L + (j + 0.5) * W, B + 17, x, back, { anchor: 'middle' }); });
  s.rows.forEach((r, i) => s.columns.forEach((x, j) => {
    const v = s.values[i]?.[j]; const f = isNum(v) ? (hi > lo ? (v - lo) / (hi - lo) : 1) : null;
    const e = svgEl('rect', { x: L + j * W + 1, y: i * H + 1, width: Math.max(0, W - 2), height: Math.max(0, H - 2), rx: 3, fill: f == null ? c.theme.grid : color, 'fill-opacity': f == null ? 0.5 : 0.1 + 0.9 * f }, g);
    if (c.anim) animate(e, [{ opacity: 0 }, { opacity: 1 }], 350, Math.min(600, (i + j) * 18));
    hover(c, e, (px, py) => c.tip(px, py, `${r} · ${x}`, [{ name: '', value: isNum(v) ? c.fmt(v) : '–' }]));
    if (s.labels && isNum(v) && W > textWidth(c.fmt(v), 11, F) + 4 && H > 15) { const t = text(c, L + (j + 0.5) * W, (i + 0.5) * H + 4, c.fmt(v), g, { anchor: 'middle', size: 11, fill: f! > 0.8 ? inkOn(color) : c.theme.strong }); t.setAttribute('pointer-events', 'none'); }
  }));
}

const DAY = 86400000;
/** First days of the months, quarters or years between two dates, about `count` of them. */
export function dateTicks(from: number, to: number, count: number): number[] {
  const months = Math.max(1, (to - from) / (30.44 * DAY)); const step = [1, 2, 3, 6, 12, 24, 60, 120].find((m) => months / m <= count) ?? 240;
  const start = new Date(from); const d = new Date(start.getFullYear(), Math.floor(start.getMonth() / step) * step, 1); const out: number[] = [];
  while (d.getTime() <= to) { if (d.getTime() >= from) out.push(d.getTime()); d.setMonth(d.getMonth() + step); }
  return out;
}

export function drawTimeline(c: Ctx, s: TimelineSpec): void {
  const n = s.rows.length; if (!n) return;
  const F = c.theme.font; const date = s.formatDate ?? ((t: number) => new Date(t).toLocaleDateString(c.locale, { month: 'short', year: 'numeric' }));
  const times = [...(s.bars ?? []).flatMap((b) => [b.start, b.end]), ...(s.marks ?? []).map((m) => m.at), ...(isNum(s.now) ? [s.now] : [])].filter(Number.isFinite);
  let lo = Math.min(...times); let hi = Math.max(...times); if (!times.length) { lo = 0; hi = DAY; } const pad = Math.max(DAY, (hi - lo) * 0.03); lo -= pad; hi += pad;
  const L = 10 + Math.min(s.labelWidth ?? 220, c.w * 0.38, Math.max(0, ...s.rows.map((r) => textWidth(r, 11, F)))); const R = c.w - 10; const T = isNum(s.now) ? 16 : 4; const B = c.h - 24; const H = (B - T) / n;
  const x = (t: number) => L + ((t - lo) / (hi - lo)) * (R - L); const row = (name: string) => T + s.rows.indexOf(name) * H;
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  dateTicks(lo, hi, Math.max(1, Math.floor((R - L) / 80))).forEach((t) => { svgEl('line', { x1: x(t), x2: x(t), y1: T, y2: B, stroke: c.theme.grid }, back); text(c, x(t), B + 17, date(t), back, { anchor: 'middle', size: 11 }); });
  s.rows.forEach((r, i) => { svgEl('line', { x1: L, x2: R, y1: T + (i + 1) * H, y2: T + (i + 1) * H, stroke: c.theme.grid, 'stroke-opacity': 0.6 }, back); const t = text(c, L - 8, T + (i + 0.5) * H + 4, fit(r, L - 10, 11, F), back, { anchor: 'end', size: 11 }); if (t.textContent !== r) svgEl('title', {}, t, r); });
  const g = series(c);
  (s.bars ?? []).forEach((b, i) => {
    if (!s.rows.includes(b.row)) return;
    const color = c.color(b.label ?? b.row, b.color, i); const w = Math.max(3, x(b.end) - x(b.start));
    const e = svgEl('rect', { x: x(b.start), y: row(b.row) + H * 0.25, width: w, height: H * 0.5, rx: Math.min(4, w / 2), fill: color }, g);
    if (c.anim) { e.style.transformOrigin = `${x(b.start)}px 0`; animate(e, [{ transform: 'scaleX(0)' }, { transform: 'none' }], 500, Math.min(600, i * 50)); }
    hover(c, e, (px, py) => c.tip(px, py, b.label ?? b.row, (b.detail ? b.detail.split('\n') : [`${date(b.start)} – ${date(b.end)}`]).map((name) => ({ name }))));
  });
  (s.marks ?? []).forEach((m, i) => {
    if (!s.rows.includes(m.row)) return;
    const color = c.color(m.label ?? m.row, m.color, i); const cx = x(m.at); const cy = row(m.row) + H / 2;
    const e = svgEl('path', { d: `M${cx} ${cy - 8}L${cx + 8} ${cy}L${cx} ${cy + 8}L${cx - 8} ${cy}Z`, fill: color, stroke: c.theme.halo, 'stroke-width': 1.5 }, g);
    if (c.anim) { e.style.transformOrigin = `${cx}px ${cy}px`; animate(e, [{ transform: 'scale(0)' }, { transform: 'none' }], 400, 200 + i * 60); }
    hover(c, e, (px, py) => c.tip(px, py, m.label ?? date(m.at), []));
    if (s.onItemClick && m.id !== undefined) clickable(e, m.label ?? date(m.at), () => s.onItemClick!(m.id!));
  });
  if (isNum(s.now)) { svgEl('line', { x1: x(s.now), x2: x(s.now), y1: T, y2: B, stroke: c.theme.muted, 'stroke-width': 1.5, 'stroke-dasharray': '4 4', 'pointer-events': 'none' }, c.svg); if (s.nowLabel) text(c, Math.max(L + 20, Math.min(R - 20, x(s.now))), 10, s.nowLabel, c.svg, { anchor: 'middle', size: 10, fill: c.theme.muted }); }
}

export function drawTree(c: Ctx, s: TreeSpec): void {
  interface Placed { node: TreeNode; depth: number; a: number; parent?: Placed }
  const all: Placed[] = []; let leaves = 0; let deepest = 0;
  const open = (node: TreeNode) => (c.folded.has(node) ? [] : node.children ?? []);
  const walk = (node: TreeNode, depth: number, parent?: Placed): Placed => {
    const me: Placed = { node, depth, a: 0, parent }; all.push(me); deepest = Math.max(deepest, depth);
    const kids = open(node).map((k) => walk(k, depth + 1, me));
    me.a = kids.length ? (kids[0].a + kids[kids.length - 1].a) / 2 : leaves++;
    return me;
  };
  walk(s.root, 0);
  const cx = c.w / 2; const cy = c.h / 2; const labelDepth = s.labelDepth ?? 1;
  const R = Math.max(20, Math.min(c.w, c.h) / 2 - (deepest <= labelDepth ? 70 : 14)); const angle = (p: Placed) => ((p.a + 0.5) / Math.max(1, leaves)) * Math.PI * 2;
  const at = (p: Placed): [number, number] => (p.depth === 0 ? [cx, cy] : polar(cx, cy, (p.depth / Math.max(1, deepest)) * R, angle(p)));
  const links = svgEl('g', { 'data-part': 'axes' }, c.svg); const g = series(c);
  all.forEach((p) => { if (!p.parent) return; const [x, y] = at(p); const [px, py] = at(p.parent); const [mx, my] = polar(cx, cy, ((p.depth - 0.5) / Math.max(1, deepest)) * R, angle(p)); const l = svgEl('path', { d: `M${px} ${py}Q${mx} ${my} ${x} ${y}`, fill: 'none', stroke: c.theme.grid, 'stroke-width': 1.2 }, links); if (c.anim) animate(l, [{ opacity: 0 }, { opacity: 1 }], 400, 150 + p.depth * 200); });
  all.forEach((p, i) => {
    const [x, y] = at(p); const kids = p.node.children?.length ?? 0; const folded = c.folded.has(p.node); const color = c.color(p.node.name, p.node.color, p.depth);
    const e = svgEl('circle', { cx: x, cy: y, r: [13, 8, 6, 4][Math.min(3, p.depth)], fill: color, 'fill-opacity': folded ? 0.45 : 1, stroke: c.theme.halo, 'stroke-width': 1.5 }, g);
    if (c.anim) { e.style.transformOrigin = `${x}px ${y}px`; animate(e, [{ transform: 'scale(0)' }, { transform: 'none' }], 400, p.depth * 200 + Math.min(300, i * 2)); }
    hover(c, e, (px, py) => c.tip(px, py, p.node.name, kids ? [{ name: String(kids) }] : []));
    if (kids) clickable(e, p.node.name, () => { if (folded) c.folded.delete(p.node); else c.folded.add(p.node); c.redraw(); });
    if (p.depth <= labelDepth) {
      const right = p.depth === 0 || Math.sin(angle(p)) >= 0;
      const t = p.depth === 0 ? text(c, x, y - 18, fit(p.node.name, 180, SIZE, c.theme.font), g, { anchor: 'middle', weight: 700, fill: c.theme.strong }) : text(c, x + (right ? 11 : -11), y + 4, fit(p.node.name, 120, 10, c.theme.font), g, { anchor: right ? 'start' : 'end', size: 10 });
      t.setAttribute('paint-order', 'stroke'); t.setAttribute('stroke', c.theme.surface); t.setAttribute('stroke-width', '3'); t.setAttribute('pointer-events', 'none');
    }
  });
}
