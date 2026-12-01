import { inkOn, SIZE, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import { series, shown, item } from '../shared.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { FunnelSpec } from '../../types.ts';

function draw(c: Ctx, s: FunnelSpec): void {
  const data = s.data.map((d, i) => ({ ...d, color: c.color(d.name, d.color, i) }));
  if (!data.length) return;
  const g = series(c);
  const max = Math.max(1, ...data.map((d) => d.value));
  const row = c.h / data.length;
  const F = c.theme.font;
  const side = Math.min(c.w * 0.35, 12 + Math.max(0, ...data.map((d) => textWidth(d.name, SIZE, F))));
  const W = c.w - side - 64;
  const mid = side + W / 2;
  const half = (v: number) => Math.max(2, (Math.max(0, v) / max) * W) / 2;
  data.forEach((d, i) => {
    const y = i * row + 2;
    const h = row - 4;
    const a = half(d.value);
    const b = data[i + 1] ? half(data[i + 1].value) : a;
    const p = svgEl(
      'path',
      { d: `M${mid - a} ${y}H${mid + a}L${mid + b} ${y + h}H${mid - b}Z`, fill: d.color, 'data-series': d.name },
      g,
    );
    if (c.anim) {
      p.style.transformOrigin = `${mid}px 0`;
      c.animate(p, [{ transform: 'scaleX(0)' }, { transform: 'none' }], 600, i * 90);
    }
    item(c, p, d, s.onItemClick);
    text(c, side - 6, y + h / 2 + 4, fit(d.name, side - 8, SIZE, F), g, { anchor: 'end' });
    const inside = textWidth(shown(c, d), SIZE, F) + 12 < Math.min(a, b) * 2;
    const t = text(c, inside ? mid : mid + Math.max(a, b) + 6, y + h / 2 + 4, shown(c, d), g, {
      anchor: inside ? 'middle' : 'start',
      weight: 700,
      fill: inside ? inkOn(d.color) : c.theme.label,
    });
    t.setAttribute('pointer-events', 'none');
    const base = s.rate === 'previous' ? data[i - 1]?.value : data[0].value;
    if (s.rate !== false && i > 0 && base)
      text(c, c.w - 2, y + h / 2 + 4, `${c.fmt(Math.round((d.value / base) * 1000) / 10)} %`, g, {
        anchor: 'end',
        size: 11,
        fill: c.theme.muted,
      });
  });
}

export const funnel: ChartDefinition<FunnelSpec> = {
  draw,
  describe: (s) => s.data.map((d) => `${d.name} ${d.value}`).join(', '),
  table: (s) => [['Name', 'Value'], ...s.data.map((d) => [d.name, d.value])],
};
