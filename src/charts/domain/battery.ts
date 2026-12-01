import { isNum, text, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { BatterySpec } from '../../specs/domain.ts';
import { centred, counted, grow, series, tips } from '../shared.ts';

/** Red when nearly empty, amber when low, green otherwise. */
export const levelColor = (level: number): string => (level < 20 ? '#c8384f' : level < 45 ? '#e9a23b' : '#3aa76d');

function draw(c: Ctx, s: BatterySpec): void {
  const list = s.data;
  const n = list.length;
  if (!n) return;
  // As many columns as fit, batteries twice as wide as tall.
  const cols = Math.max(1, Math.min(n, Math.round(Math.sqrt((n * c.w) / (c.h * 1.6)))));
  const lines = Math.ceil(n / cols);
  const cw = c.w / cols;
  const ch = c.h / lines;
  const bw = Math.max(16, Math.min(cw * 0.78, (ch - 34) * 2.1, 220));
  const bh = Math.max(8, bw / 2.1);
  const g = series(c);
  list.forEach((d, i) => {
    const level = isNum(d.level) ? Math.max(0, Math.min(100, d.level)) : 0;
    const color = d.color ?? levelColor(level);
    const x = (i % cols) * cw + (cw - bw) / 2;
    const y = Math.floor(i / cols) * ch + (ch - bh - (ch > bh + 30 ? 26 : 0)) / 2;
    const e = svgEl('g', { 'data-series': d.name }, g);
    const tip = Math.max(2, bw * 0.05);
    const body = bw - tip;
    const pad = Math.max(1.5, bh * 0.08);
    svgEl(
      'rect',
      { x, y, width: body, height: bh, rx: bh * 0.18, fill: 'none', stroke: c.theme.muted, 'stroke-width': 2 },
      e,
    );
    svgEl('rect', { x: x + body, y: y + bh * 0.3, width: tip, height: bh * 0.4, rx: 1.5, fill: c.theme.muted }, e);
    const fill = svgEl(
      'rect',
      {
        x: x + pad,
        y: y + pad,
        width: Math.max(0, ((body - pad * 2) * level) / 100),
        height: Math.max(0, bh - pad * 2),
        rx: bh * 0.1,
        fill: color,
      },
      e,
    );
    grow(c, fill, x + pad, 0, 'X', i * 120, 900);
    const size = Math.max(8, Math.min(22, bh * 0.36));
    if (d.charging) {
      const k = bh / 40;
      const bolt = svgEl(
        'path',
        {
          d: 'M3-12L-7 2H0L-3 12L7-2H0Z',
          fill: c.theme.strong,
          stroke: c.theme.surface,
          'stroke-width': 1.5,
          'stroke-linejoin': 'round',
          transform: `translate(${x + body / 2} ${y + bh / 2}) scale(${k})`,
        },
        e,
      );
      c.loop(bolt, [{ opacity: 1 }, { opacity: 0.45 }, { opacity: 1 }], 1600);
    } else if (bh > 18) {
      const figure = text(c, x + body / 2, y + bh / 2 + size * 0.36, '', e, {
        anchor: 'middle',
        size,
        weight: 700,
        fill: c.theme.strong,
      });
      figure.setAttribute('paint-order', 'stroke');
      figure.setAttribute('stroke', c.theme.surface);
      figure.setAttribute('stroke-width', '3');
      counted(c, figure, level, ' %');
    }
    if (ch > bh + 30)
      centred(c, e, d.charging ? `${d.name} · ${c.fmt(level)} %` : d.name, x + bw / 2, y + bh + 18, cw - 6, {
        size: 12,
        lines: 1,
      });
    tips(c, e, d.name, [
      { color, name: d.charging ? 'charging' : '', value: `${c.fmt(level)} %` },
      ...(d.detail ? [{ name: d.detail }] : []),
    ]);
  });
}

export const battery: ChartDefinition<BatterySpec> = {
  draw,
  describe: (s) => s.data.map((d) => `${d.name} ${d.level} %${d.charging ? ', charging' : ''}`).join(', '),
  table: (s) => [['Name', 'Level', 'Charging'], ...s.data.map((d) => [d.name, d.level, d.charging ? 'yes' : 'no'])],
};
