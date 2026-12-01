import { isNum, legend, text, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import { polar, ringPath } from '../../core/path.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import { niceDomain } from '../../core/scale.ts';
import type { ClockSpec } from '../../specs/time.ts';
import { grow, row, series, tips } from '../shared.ts';

const TURN = Math.PI * 2;
const hour = (h: number) => `${String(h).padStart(2, '0')}:00`;

function draw(c: Ctx, s: ClockSpec): void {
  const all = (s.series ?? []).map((x, i) => ({ ...x, data: x.data ?? [], color: c.color(x.name, x.color, i) }));
  if (!all.length) return;
  const bottom = all.length > 1 ? legend(c, all, true) : 0;
  const list = all.filter((x) => !c.hidden.has(x.name));
  const cx = c.w / 2;
  const cy = (c.h - bottom) / 2;
  const R = Math.max(12, Math.min(cx, cy) - 20);
  const r0 = R * 0.3;
  const domain = niceDomain(
    list.flatMap((x) => x.data.slice(0, 24).filter(isNum)),
    { zero: true, min: 0, count: 3 },
  );
  const r = (v: number) => r0 + (Math.max(0, v) / (domain.max || 1)) * (R - r0);
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  domain.ticks.forEach((t) => {
    svgEl('circle', { cx, cy, r: r(t), fill: 'none', stroke: c.theme.grid }, back);
    if (t > 0 && t < domain.max && R > 50)
      text(c, cx + 3, cy - r(t) - 2, c.fmt(t), back, { size: 9, fill: c.theme.muted });
  });
  for (let h = 0; h < 24; h++) {
    const a = (h / 24) * TURN;
    const big = h % 6 === 0;
    const [x1, y1] = polar(cx, cy, R + 1, a);
    const [x2, y2] = polar(cx, cy, R + (big ? 7 : 4), a);
    svgEl('line', { x1, y1, x2, y2, stroke: big ? c.theme.label : c.theme.grid, 'stroke-width': big ? 1.5 : 1 }, back);
    if (big) {
      const [x, y] = polar(cx, cy, R + 14, a);
      text(c, x, y + 4, String(h), back, { anchor: 'middle', size: 11, weight: 700 });
    }
  }
  const g = series(c);
  const slot = TURN / 24;
  const pad = slot * 0.1;
  const width = (slot - pad * 2) / Math.max(1, list.length);
  list.forEach((m, k) => {
    for (let h = 0; h < 24; h++) {
      const v = m.data[h];
      if (!isNum(v) || v <= 0) continue;
      const a0 = h * slot + pad + k * width;
      const e = svgEl(
        'path',
        { d: ringPath(cx, cy, r0, r(v), a0, a0 + width * 0.92), fill: m.color, 'data-series': m.name, 'data-hour': h },
        g,
      );
      grow(c, e, cx, cy, '', Math.min(700, h * 25 + k * 80), 500);
      tips(c, e, `${hour(h)} – ${hour((h + 1) % 24)}`, [
        ...list.map((x) => row(c, x.color, x.name, isNum(x.data[h]) ? x.data[h]! : 0)),
      ]);
    }
  });
  if (r0 > 18 && list.length === 1) {
    const total = list[0].data
      .slice(0, 24)
      .filter(isNum)
      .reduce((a, b) => a + b, 0);
    text(c, cx, cy + 4, c.fmt(total), c.svg, {
      anchor: 'middle',
      size: Math.min(16, r0 * 0.5),
      weight: 700,
      fill: c.theme.strong,
    }).setAttribute('pointer-events', 'none');
  }
}

export const clock: ChartDefinition<ClockSpec> = {
  draw,
  describe: (s) =>
    (s.series ?? [])
      .map((x) => {
        const v = (x.data ?? []).slice(0, 24).map((d) => (isNum(d) ? d : -Infinity));
        const top = v.indexOf(Math.max(...v));
        return `${x.name}: busiest hour ${Math.max(...v) === -Infinity ? 'none' : hour(top)}`;
      })
      .join('; ') || '24-hour clock, no series',
  table: (s) => [
    ['Hour', ...(s.series ?? []).map((x) => x.name)],
    ...Array.from({ length: 24 }, (_, h) => [
      hour(h),
      ...(s.series ?? []).map((x) => (isNum(x.data?.[h]) ? x.data[h] : null)),
    ]),
  ],
};
