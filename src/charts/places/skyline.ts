import { clickable, inkOn, isNum, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { SkylineSpec } from '../../specs/places.ts';
import { scaled } from '../diagram/scaled.ts';
import { appear, grow, series, tips } from '../shared.ts';
import { label } from './kit.ts';

const list = (s: SkylineSpec) => (s.data ?? []).filter((d) => isNum(d.value) && d.value >= 0);

/** Outline of a building from its foot, `h` high, with its roof. */
function outline(x: number, base: number, w: number, h: number, roof: string): { d: string; top: number } {
  const r = roof === 'flat' ? 0 : Math.min(h * 0.22, w * (roof === 'spire' ? 1.2 : 0.5));
  const t = base - h + r;
  const m = x + w / 2;
  const body = `M${x} ${base}V${t}`;
  const end = `V${base}Z`;
  switch (roof) {
    case 'spire':
      return { d: `${body}H${m - w * 0.18}L${m} ${base - h}L${m + w * 0.18} ${t}H${x + w}${end}`, top: base - h };
    case 'dome':
      return { d: `${body}H${m - w * 0.36}A${w * 0.36} ${r} 0 0 1 ${m + w * 0.36} ${t}H${x + w}${end}`, top: base - h };
    case 'gable':
      return { d: `${body}L${m} ${base - h}L${x + w} ${t}${end}`, top: base - h };
    case 'stepped':
      return {
        d: `${body}H${x + w * 0.15}V${t - r / 2}H${x + w * 0.3}V${base - h}H${x + w * 0.7}V${t - r / 2}H${x + w * 0.85}V${t}H${x + w}${end}`,
        top: base - h,
      };
    default:
      return { d: `${body}H${x + w}${end}`, top: t };
  }
}

function draw(c0: Ctx, s: SkylineSpec): void {
  const data = list(s);
  if (!data.length) return;
  const c = scaled(c0, Math.min(640, 24 + data.length * 44), 220);
  const F = c.theme.font;
  const night = inkOn(c.theme.surface) === '#ffffff';
  const max = Math.max(1, ...data.map((d) => d.value));
  const base = c.h - 24;
  const top = 22;
  const band = (c.w - 12) / data.length;
  const bw = Math.min(band * 0.78, 90);
  const g = series(c);
  svgEl('line', { x1: 0, x2: c.w, y1: base, y2: base, stroke: c.theme.muted, 'stroke-width': 2 }, c.svg);
  data.forEach((d, i) => {
    const color = c.color(d.name, d.color, i);
    const pale = inkOn(color) !== '#ffffff';
    const x = 6 + i * band + (band - bw) / 2;
    const h = ((base - top) * d.value) / max;
    const e = svgEl('g', { 'data-series': d.name }, g);
    const body = svgEl('g', {}, e);
    const { d: path, top: roofTop } = outline(x, base, bw, Math.max(0, h), d.roof ?? 'flat');
    svgEl('path', { d: path, fill: color }, body);
    // Windows: a grid of small panes, some lit.
    const pane = Math.max(3, Math.min(8, bw / 7));
    const cols = Math.max(1, Math.floor((bw - pane) / (pane * 2)));
    const top0 = base - h + Math.min(h * 0.22, bw * 0.6) + pane;
    const rows = Math.max(0, Math.floor((base - pane * 2 - top0) / (pane * 2)));
    const gx = x + (bw - (cols * 2 - 1) * pane) / 2;
    for (let r = 0; r < rows && h > pane * 4; r++)
      for (let k = 0; k < cols; k++) {
        const lit = (i * 7 + r * 3 + k * 5) % 4 !== 0;
        svgEl(
          'rect',
          {
            x: gx + k * pane * 2,
            y: base - pane * 2 - (r + 1) * pane * 2 + pane,
            width: pane,
            height: pane,
            fill: pale ? '#111827' : night ? '#f0c674' : '#ffffff',
            'fill-opacity': pale ? (lit ? 0.3 : 0.12) : night ? (lit ? 0.85 : 0.12) : lit ? 0.55 : 0.25,
          },
          body,
        );
      }
    grow(c, body, x, base, 'Y', i * 80, 650);
    const unit = s.unit ?? '';
    const value = textWidth(`${c.fmt(d.value)}${unit}`, 11, F) < band - 2 ? `${c.fmt(d.value)}${unit}` : c.fmt(d.value);
    label(c, x + bw / 2, roofTop - 6, value, e, { anchor: 'middle', size: 11, weight: 700, fill: c.theme.strong });
    label(c, x + bw / 2, base + 16, fit(d.name, band - 2, 11, F), e, { anchor: 'middle', size: 11 });
    appear(c, e, i * 80, 300);
    tips(c, e, d.name, [{ color, name: '', value: `${c.fmt(d.value)}${unit}` }]);
    if (s.onItemClick)
      clickable(e, d.name, () => {
        s.onItemClick?.(d.name);
      });
  });
}

export const skyline: ChartDefinition<SkylineSpec> = {
  draw,
  describe: (s) =>
    list(s)
      .map((d) => `${d.name} ${d.value}${s.unit ?? ''}`)
      .join(', ') || 'Skyline, no data',
  table: (s) => [['Name', 'Value'], ...list(s).map((d) => [d.name, d.value])],
};
