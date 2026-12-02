import { clickable, inkOn, text, type Ctx } from '../../../core/context.ts';
import { fit, svgEl, textWidth } from '../../../core/dom.ts';
import type { Cell, ChartDefinition } from '../../../core/registry.ts';
import type { SpecMatrixSpec } from '../../../specs/themes-living.ts';
import { appear, series, tips } from '../../shared.ts';
import { BAD, GOOD, icon, label, nothing, num, stars } from './kit.ts';

type Feature = SpecMatrixSpec['features'][number];
/** Indexes of the best values of a row of numbers or of yes and no. */
function best(f: Feature): Set<number> {
  const v = f.values ?? [];
  const nums = v.map((x) => (typeof x === 'number' && Number.isFinite(x) ? x : null));
  if (nums.some((x) => x != null)) {
    const known = nums.filter((x): x is number => x != null);
    const top = f.better === 'low' ? Math.min(...known) : Math.max(...known);
    if (known.every((x) => x === top)) return new Set();
    return new Set(nums.flatMap((x, i) => (x === top ? [i] : [])));
  }
  const yes = v.flatMap((x, i) => (x === true ? [i] : []));
  return yes.length && yes.length < v.length ? new Set(yes) : new Set();
}
/** How many rows each product wins. */
export const wins = (s: SpecMatrixSpec): number[] =>
  (s.products ?? []).map((_, i) => (s.features ?? []).filter((f) => best(f).has(i)).length);
const shown = (c: Ctx, f: Feature, v: number | boolean | string | null | undefined) =>
  v == null
    ? '–'
    : typeof v === 'boolean'
      ? v
        ? 'yes'
        : 'no'
      : typeof v === 'number'
        ? `${num(c, v, 2)}${f.unit ? ` ${f.unit}` : ''}`
        : v;

function draw(c: Ctx, s: SpecMatrixSpec): void {
  const products = s.products ?? [];
  const features = (s.features ?? []).filter((f) => f.name);
  if (!products.length || !features.length) {
    nothing(c);
    return;
  }
  const F = c.theme.font;
  const score = wins(s);
  const top = Math.max(...score);
  const nameW = Math.min(c.w * 0.32, 16 + Math.max(...features.map((f) => textWidth(f.name, 12, F))));
  const cw = (c.w - nameW) / products.length;
  const rated = products.some((p) => p.rating != null);
  const head = c.h >= 160 ? 44 + (rated ? 14 : 0) : 22;
  const foot = c.h >= 160 ? 26 : 0;
  const rh = Math.max(4, Math.min(34, (c.h - head - foot) / features.length));
  const size = Math.max(8, Math.min(12, rh * 0.5));
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  const g = series(c);
  products.forEach((p, j) => {
    const x = nameW + j * cw;
    const color = c.color(p.name, p.color, j);
    const e = svgEl('g', { 'data-series': p.name, 'data-part': 'product' }, g);
    svgEl('rect', { x: x + 2, y: 0, width: Math.max(1, cw - 4), height: head - 4, rx: 6, fill: color }, e);
    const ink = inkOn(color);
    label(c, x + cw / 2, 15, fit(p.name, cw - 10, 12, F), e, { anchor: 'middle', size: 12, weight: 800, fill: ink });
    if (head > 30) {
      const sub = [p.price != null ? c.fmt(p.price) : '', p.badge ?? ''].filter(Boolean).join(' · ');
      if (sub) label(c, x + cw / 2, 31, fit(sub, cw - 10, 11, F), e, { anchor: 'middle', size: 11, fill: ink });
      if (rated && p.rating != null && cw >= 70) {
        const k = 9;
        stars(
          e,
          x + cw / 2 - (k * 5.5) / 2,
          45,
          k,
          p.rating,
          ink,
          ink === '#ffffff' ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.2)',
        );
      }
    }
    if (score[j] === top && top > 0 && foot)
      svgEl(
        'rect',
        {
          x: x + 2,
          y: head - 2,
          width: Math.max(1, cw - 4),
          height: c.h - head - foot + 4,
          rx: 6,
          fill: 'none',
          stroke: color,
          'stroke-width': 2,
        },
        back,
      );
    tips(c, e, p.name, [
      { color, name: 'Best in', value: `${score[j]} of ${features.length}` },
      ...(p.price != null ? [{ name: 'Price', value: c.fmt(p.price) }] : []),
      ...(p.rating != null ? [{ name: 'Rating', value: `${num(c, p.rating, 1)} / 5` }] : []),
    ]);
    if (s.onItemClick) clickable(e, p.name, () => s.onItemClick!(p.name));
  });
  features.forEach((f, i) => {
    const y = head + i * rh;
    if (i % 2 === 0) svgEl('rect', { x: 0, y, width: c.w, height: rh, fill: c.theme.grid, opacity: 0.4 }, back);
    if (rh >= 9)
      text(c, 6, y + rh / 2 + size * 0.36, fit(f.name, nameW - 10, size, F), back, {
        size,
        weight: 600,
        fill: c.theme.strong,
      });
    const won = best(f);
    products.forEach((p, j) => {
      const v = f.values?.[j];
      const cx = nameW + (j + 0.5) * cw;
      const e = svgEl('g', { 'data-series': p.name }, g);
      svgEl('rect', { x: cx - cw / 2, y, width: cw, height: rh, fill: 'transparent' }, e);
      const win = won.has(j);
      if (typeof v === 'boolean' && rh >= 10) {
        svgEl(
          'circle',
          {
            cx,
            cy: y + rh / 2,
            r: Math.min(9, rh * 0.32),
            fill: v ? GOOD : 'none',
            stroke: v ? 'none' : BAD,
            'stroke-width': 1.5,
          },
          e,
        );
        if (v) icon(e, 'check', cx, y + rh / 2, Math.min(12, rh * 0.4), '#ffffff');
        else
          svgEl(
            'path',
            {
              d: `M${cx - 3} ${y + rh / 2 - 3}l6 6m0-6l-6 6`,
              stroke: BAD,
              'stroke-width': 1.6,
              'stroke-linecap': 'round',
            },
            e,
          );
      } else if (rh >= 9) {
        const t = fit(shown(c, f, v), cw - 10, size, F);
        if (win) {
          const w = textWidth(t, size, F) + 12;
          svgEl(
            'rect',
            {
              x: cx - w / 2,
              y: y + rh / 2 - size * 0.8,
              width: w,
              height: size * 1.6,
              rx: size * 0.8,
              fill: GOOD,
              opacity: 0.18,
            },
            e,
          );
        }
        label(c, cx, y + rh / 2 + size * 0.36, t, e, {
          anchor: 'middle',
          size,
          weight: win ? 800 : 400,
          fill: win ? GOOD : c.theme.label,
        });
      }
      appear(c, e, i * 30 + j * 20, 250);
      tips(c, e, `${p.name}: ${f.name}`, [
        { color: win ? GOOD : undefined, name: '', value: `${shown(c, f, v)}${win ? ' (best)' : ''}` },
      ]);
    });
  });
  if (foot)
    products.forEach((_, j) => {
      const cx = nameW + (j + 0.5) * cw;
      label(
        c,
        cx,
        c.h - 8,
        fit(score[j] === top && top > 0 ? `best in ${score[j]} ★` : `best in ${score[j]}`, cw - 6, 11, F),
        g,
        {
          anchor: 'middle',
          size: 11,
          weight: 700,
          fill: score[j] === top && top > 0 ? c.theme.strong : c.theme.muted,
        },
      );
    });
}

export const specmatrix: ChartDefinition<SpecMatrixSpec> = {
  draw,
  describe: (s) => {
    const p = s.products ?? [];
    if (!p.length) return 'Product comparison, no data';
    const score = wins(s);
    const k = score.indexOf(Math.max(...score));
    return `${p.length} products on ${(s.features ?? []).length} features; ${p[k].name} is best in ${score[k]}`;
  },
  table: (s) => [
    ['Feature', ...(s.products ?? []).map((p) => p.name)],
    ...(s.products?.some((p) => p.price != null)
      ? [['Price', ...(s.products ?? []).map((p) => p.price ?? null)] as Cell[]]
      : []),
    ...(s.features ?? []).map((f): Cell[] => [
      f.name,
      ...(s.products ?? []).map((_, j) => {
        const v = f.values?.[j];
        return typeof v === 'boolean' ? (v ? 'yes' : 'no') : (v ?? null);
      }),
    ]),
  ],
};
