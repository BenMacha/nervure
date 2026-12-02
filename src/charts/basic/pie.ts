import { addMark, hover, legend, said, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import { polar, ringPath } from '../../core/path.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { PieSpec } from '../../types.ts';
import { percent } from '../shared.ts';

function draw(c: Ctx, s: PieSpec): void {
  const kept = s.data.filter((d) => d.value > 0);
  const all = kept.map((d, i) => ({
    ...d,
    color: c.color(d.name, d.color ?? (typeof s.color === 'function' ? s.color(d.value, i, d.name) : undefined), i),
  }));
  const data = all.filter((d) => !c.hidden.has(d.name));
  const source = kept.filter((d) => !c.hidden.has(d.name));
  const total = data.reduce((t, d) => t + d.value, 0);
  const pct = (v: number) => percent(c, v, total);
  const outside = (d: { name: string; value: number }) =>
    s.label?.(d.name, d.value, (d.value / total) * 100) ?? `${d.name} : ${pct(d.value)}`;
  const wide = (s.labels ?? true) && c.w >= 420 && !s.legend;
  const bottom =
    s.legend !== false && (s.legend || ((s.labels ?? true) && !wide))
      ? legend(
          c,
          all.map((d) => ({ name: d.name, color: d.color, value: c.hidden.has(d.name) ? undefined : pct(d.value) })),
          true,
        )
      : 0;
  const room = wide ? Math.min(150, 30 + Math.max(0, ...data.map((d) => textWidth(outside(d), 11, c.theme.font)))) : 8;
  const h = c.h - bottom;
  const r1 = Math.max(10, Math.min((c.w - 2 * room) / 2, h / 2 - (wide ? 18 : 8)) * (s.outer ?? 0.9));
  const r0 = r1 * ((s.inner ?? 0.6) / (s.outer ?? 0.9));
  const cx = c.w / 2;
  const cy = h / 2;
  c.area = { x: cx - r1, y: cy - r1, width: 2 * r1, height: 2 * r1 };
  c.hole = { x: cx, y: cy, r: r0 };
  if (!total) {
    text(c, cx, cy, '–', c.svg, { anchor: 'middle', fill: c.theme.muted });
    return;
  }
  let a = 0;
  const g = svgEl('g', { 'data-part': 'series' }, c.svg);
  const labels: { mid: number; text: string; right: boolean; y: number }[] = [];
  data.forEach((d, i) => {
    const end = a + (d.value / total) * Math.PI * 2;
    const mid = (a + end) / 2;
    const p = svgEl(
      'path',
      {
        d: ringPath(cx, cy, r0, r1, a, end),
        fill: d.color,
        stroke: c.theme.halo,
        'stroke-width': data.length > 1 ? 1.5 : 0,
        'data-series': d.name,
      },
      g,
    );
    if (c.anim) {
      p.style.transformOrigin = `${cx}px ${cy}px`;
      c.animate(
        p,
        [
          { opacity: 0, transform: 'scale(.82)' },
          { opacity: 1, transform: 'none' },
        ],
        600,
        i * 60,
      );
    }
    const rows = [{ color: d.color, name: s.title ?? '', value: `${c.fmt(d.value)} (${pct(d.value)})` }];
    const [mx, my] = polar(cx, cy, (r0 + r1) / 2, mid);
    const point = { label: d.name, value: d.value, index: s.data.indexOf(source[i]), item: source[i], color: d.color };
    addMark(c, { el: p, x: mx, y: my, title: d.name, rows, label: said(d.name, rows), point });
    hover(
      c,
      p,
      (x, y) => {
        p.setAttribute('opacity', '0.82');
        c.tip(x, y, d.name, rows, point);
      },
      () => p.removeAttribute('opacity'),
    );
    if (wide) labels.push({ mid, text: outside(d), right: Math.sin(mid) >= 0, y: cy - (r1 + 16) * Math.cos(mid) });
    a = end;
  });
  if (s.center && r0 > 20)
    text(c, cx, cy + 6, fit(s.center, r0 * 1.7, 18, c.theme.font), g, {
      anchor: 'middle',
      size: 18,
      weight: 700,
      fill: c.theme.strong,
    });
  // Outside labels: pushed apart on each side, then joined to their slice
  for (const right of [true, false]) {
    const side = labels.filter((l) => l.right === right).sort((x, y) => x.y - y.y);
    const gap = Math.max(10, Math.min(15, (h - 12) / Math.max(1, side.length)));
    side.forEach((l, i) => {
      l.y = Math.max(l.y, i ? side[i - 1].y + gap : 12);
    });
    for (let i = side.length - 1, max = h - 6; i >= 0; i--) {
      side[i].y = Math.min(side[i].y, max);
      max = side[i].y - gap;
    }
    side
      .filter((l) => l.y >= 8)
      .forEach((l) => {
        const [x0, y0] = polar(cx, cy, r1 + 2, l.mid);
        const x1 = right ? cx + r1 + 16 : cx - r1 - 16;
        svgEl('path', { d: `M${x0} ${y0}L${x1} ${l.y - 4}`, stroke: c.theme.grid, fill: 'none' }, g);
        const t = text(
          c,
          right ? x1 + 4 : x1 - 4,
          l.y,
          fit(l.text, right ? c.w - x1 - 8 : x1 - 8, 11, c.theme.font),
          g,
          { anchor: right ? 'start' : 'end', size: 11 },
        );
        if (t.textContent !== l.text) svgEl('title', {}, t, l.text);
      });
  }
}

export const pie: ChartDefinition<PieSpec> = {
  draw,
  describe: (s) => s.data.map((d) => `${d.name} ${d.value}`).join(', '),
  table: (s) => [['Name', 'Value'], ...s.data.map((d) => [d.name, d.value])],
};
