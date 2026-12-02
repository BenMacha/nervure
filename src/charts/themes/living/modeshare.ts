import { inkOn, legend, text, type Ctx } from '../../../core/context.ts';
import { svgEl, textWidth } from '../../../core/dom.ts';
import type { Cell, ChartDefinition } from '../../../core/registry.ts';
import type { ModeShareSpec, TravelMode } from '../../../specs/themes-living.ts';
import { grow, series, tips } from '../../shared.ts';
import { fin, icon, label, MODES, nothing, pc, sum } from './kit.ts';

interface Part {
  mode: TravelMode;
  value: number;
  name?: string;
  color?: string;
}
const modeName = (d: Part) => d.name ?? MODES[d.mode]?.[0] ?? d.mode;
const clean = (data: Part[] | undefined) => (data ?? []).filter((d) => fin(d.value) > 0);

function draw(c: Ctx, s: ModeShareSpec): void {
  const main = clean(s.data);
  if (!main.length) {
    nothing(c);
    return;
  }
  const rows: { name: string; data: Part[] }[] = [{ name: s.name ?? 'Share', data: main }];
  if (s.compare && clean(s.compare.data).length) rows.push({ name: s.compare.name, data: clean(s.compare.data) });
  // one colour for each mode, the same in both rows
  const order = [...new Set([...main, ...(rows[1]?.data ?? [])].map((d) => d.mode))];
  const colorOf = (m: TravelMode) => {
    const d = main.find((x) => x.mode === m);
    return c.color(d ? modeName(d) : (MODES[m]?.[0] ?? m), d?.color ?? MODES[m]?.[1], order.indexOf(m));
  };
  const items = order.map((m) => {
    const d = [...main, ...(rows[1]?.data ?? [])].find((x) => x.mode === m)!;
    return { name: modeName(d), color: colorOf(m), mode: m };
  });
  const roomy = c.w >= 220 && c.h >= 130;
  const bottom = s.legend !== false && roomy ? legend(c, items) : 0;
  const F = c.theme.font;
  const two = rows.length > 1;
  const L = two && c.w >= 260 ? 12 + Math.max(...rows.map((r) => textWidth(r.name, 12, F))) : 4;
  const R = c.w - 4;
  const H = Math.max(10, c.h - bottom - 8);
  const rowH = H / rows.length;
  const barH = Math.max(6, Math.min(64, rowH - (roomy ? 30 : 4)));
  const g = series(c);
  rows.forEach((row, k) => {
    const total = sum(row.data.map((d) => d.value));
    const y = 4 + k * rowH + (rowH - barH - (roomy ? 20 : 0)) / 2;
    if (L > 4) text(c, L - 8, y + barH / 2 + 4, row.name, g, { anchor: 'end', weight: 600, fill: c.theme.strong });
    let x = L;
    const parts = order.map((m) => row.data.find((d) => d.mode === m)).filter((d): d is Part => !!d);
    parts.forEach((d, i) => {
      const w = ((R - L) * d.value) / total;
      const color = colorOf(d.mode);
      const share = (d.value / total) * 100;
      const e = svgEl('g', { 'data-series': modeName(d) }, g);
      svgEl(
        'rect',
        {
          x: x + 1,
          y,
          width: Math.max(0.5, w - 2),
          height: barH,
          rx: Math.min(6, w / 3, barH / 3),
          fill: color,
          opacity: k ? 0.75 : 1,
        },
        e,
      );
      const size = Math.min(barH * 0.6, 26);
      if (w >= size + 8 && barH >= 16) icon(e, d.mode, x + w / 2, y + barH / 2, size, inkOn(color));
      if (roomy) {
        const t = pc(c, Math.round(share * 10) / 10);
        if (w >= textWidth(t, 11, F) + 4)
          label(c, x + w / 2, y + barH + 15, t, e, { anchor: 'middle', size: 11, weight: 700, fill: c.theme.strong });
      }
      grow(c, e, L, y, 'X', k * 200 + i * 40, 600);
      tips(c, e, modeName(d), [
        { color, name: row.name, value: pc(c, Math.round(share * 10) / 10) },
        { name: 'Value', value: c.fmt(d.value) },
      ]);
      x += w;
    });
  });
}

export const modeshare: ChartDefinition<ModeShareSpec> = {
  draw,
  describe: (s) => {
    const data = clean(s.data);
    const total = sum(data.map((d) => d.value));
    if (!total) return 'Mode share, no data';
    return `Mode share: ${[...data]
      .sort((a, b) => b.value - a.value)
      .map((d) => `${modeName(d)} ${Math.round((d.value / total) * 100)} %`)
      .join(', ')}`;
  },
  table: (s) => {
    const data = clean(s.data);
    const other = clean(s.compare?.data);
    const total = sum(data.map((d) => d.value)) || 1;
    const total2 = sum(other.map((d) => d.value)) || 1;
    const head: Cell[] = ['Mode', s.name ?? 'Value', 'Share %'];
    if (s.compare) head.push(s.compare.name, `${s.compare.name} share %`);
    return [
      head,
      ...data.map((d): Cell[] => {
        const o = other.find((x) => x.mode === d.mode);
        const r: Cell[] = [modeName(d), d.value, Math.round((d.value / total) * 1000) / 10];
        if (s.compare) r.push(o?.value ?? null, o ? Math.round((o.value / total2) * 1000) / 10 : null);
        return r;
      }),
    ];
  },
};
