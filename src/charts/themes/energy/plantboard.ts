import { clickable, isNum, text, type Ctx } from '../../../core/context.ts';
import { fit, svgEl } from '../../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../../core/registry.ts';
import type { PlantBoardSpec, UnitState } from '../../../specs/themes-energy.ts';
import { appear, grow, percent, series, tips } from '../../shared.ts';
import { ALERT, HIGH, OK, SOURCE, sourceName, stat, WATCH } from './kit.ts';

export const STATE: Record<UnitState, [string, string]> = {
  running: ['Running', OK],
  reduced: ['Reduced', WATCH],
  stopped: ['Stopped', '#9aa5ad'],
  maintenance: ['Maintenance', HIGH],
  outage: ['Outage', ALERT],
};

function draw(c: Ctx, s: PlantBoardSpec): void {
  const data = (s.data ?? []).filter((d) => isNum(d.capacity));
  if (!data.length) return;
  const unit = s.unit ?? 'MW';
  const F = c.theme.font;
  const g = series(c);
  const out = data.reduce((a, d) => a + Math.max(0, d.output || 0), 0);
  const cap = data.reduce((a, d) => a + Math.max(0, d.capacity), 0);
  const head = c.h >= 150 && c.w >= 220 ? 40 : 0;
  if (head) {
    const running = data.filter((d) => d.state === 'running' || d.state === 'reduced').length;
    stat(c, g, 8, 12, 'Output', `${c.fmt(out)} ${unit}`);
    stat(c, g, c.w * 0.38, 12, 'Of capacity', percent(c, out, cap));
    stat(c, g, c.w * 0.68, 12, 'Units on', `${running} / ${data.length}`);
  }
  const H = c.h - head - 4;
  const ideal = Math.max(1, Math.round(Math.sqrt((data.length * c.w) / Math.max(1, H) / 1.6)));
  const cols = Math.max(1, Math.min(data.length, Math.min(ideal, Math.floor(c.w / 120) || 1)));
  const rows = Math.ceil(data.length / cols);
  const gap = Math.min(8, c.w / 60);
  const tw = (c.w - gap * (cols - 1)) / cols;
  const th = Math.max(4, Math.min(96, (H - gap * (rows - 1)) / rows));
  data.forEach((d, i) => {
    const x = (i % cols) * (tw + gap);
    const y = head + Math.floor(i / cols) * (th + gap);
    const [word, color] = STATE[d.state] ?? STATE.stopped;
    const fuel = d.kind ? SOURCE[d.kind] : c.theme.muted;
    const share = d.capacity > 0 ? Math.max(0, Math.min(1, (d.output || 0) / d.capacity)) : 0;
    const tile = svgEl('g', { 'data-series': d.name }, g);
    svgEl(
      'rect',
      {
        x,
        y,
        width: Math.max(1, tw),
        height: th,
        rx: Math.min(8, th / 4),
        fill: c.theme.grid,
        'fill-opacity': 0.35,
        stroke: color,
        'stroke-width': d.state === 'outage' ? 2 : 1,
      },
      tile,
    );
    svgEl('rect', { x, y, width: Math.min(5, tw / 4), height: th, rx: Math.min(3, th / 4), fill: fuel }, tile);
    if (tw >= 90 && th >= 54) {
      const tx = x + 12;
      text(c, tx, y + 17, fit(d.name, tw - 24, 12, F), tile, { size: 12, weight: 700, fill: c.theme.strong });
      if (d.site && th >= 74) text(c, tx, y + 31, fit(d.site, tw - 24, 10, F), tile, { size: 10, fill: c.theme.muted });
      const by = y + th - 12;
      text(c, tx, by - 10, `${c.fmt(d.output || 0)} ${unit}`, tile, {
        size: Math.min(16, th * 0.2),
        weight: 700,
        fill: c.theme.strong,
      });
      text(c, x + tw - 8, by - 10, fit(word, tw * 0.45, 10, F), tile, {
        anchor: 'end',
        size: 10,
        weight: 700,
        fill: color,
      });
      svgEl('rect', { x: tx, y: by - 2, width: tw - 20, height: 5, rx: 2.5, fill: c.theme.grid }, tile);
      const bar = svgEl(
        'rect',
        { x: tx, y: by - 2, width: Math.max(0, (tw - 20) * share), height: 5, rx: 2.5, fill: color },
        tile,
      );
      grow(c, bar, tx, by, 'X', 200 + i * 40, 600);
    } else if (tw >= 80 && th >= 26) {
      const tx = x + 10;
      const my = y + th / 2;
      text(c, tx, my + 1, fit(d.name, tw * 0.55, 11, F), tile, { size: 11, weight: 700, fill: c.theme.strong });
      text(c, x + tw - 8, my + 1, `${c.fmt(d.output || 0)} ${unit}`, tile, {
        anchor: 'end',
        size: 11,
        weight: 700,
        fill: color,
      });
      svgEl(
        'rect',
        { x: tx, y: y + th - 7, width: Math.max(1, tw - 18), height: 3, rx: 1.5, fill: c.theme.grid },
        tile,
      );
      const bar = svgEl(
        'rect',
        { x: tx, y: y + th - 7, width: Math.max(0, (tw - 18) * share), height: 3, rx: 1.5, fill: color },
        tile,
      );
      grow(c, bar, tx, y, 'X', 200 + i * 40, 600);
    } else
      svgEl('circle', { cx: x + tw / 2, cy: y + th / 2, r: Math.max(1, Math.min(tw, th) * 0.22), fill: color }, tile);
    appear(c, tile, i * 40, 300);
    tips(c, tile, d.name, [
      { color, name: 'State', value: word },
      { name: 'Output', value: `${c.fmt(d.output || 0)} of ${c.fmt(d.capacity)} ${unit}` },
      ...(d.kind ? [{ color: fuel, name: 'Source', value: sourceName[d.kind] }] : []),
      ...(d.site ? [{ name: 'Site', value: d.site }] : []),
    ]);
    if (s.onItemClick) clickable(tile, d.name, () => s.onItemClick!(d.name));
  });
}

export const plantboard: ChartDefinition<PlantBoardSpec> = {
  draw,
  describe: (s) => {
    const d = s.data ?? [];
    const out = d.reduce((a, x) => a + (x.output || 0), 0);
    return `Power plants, ${d.length} units, ${out} ${s.unit ?? 'MW'} out, ${d.filter((x) => x.state === 'outage').length} in outage`;
  },
  table: (s) => [
    ['Unit', 'Site', 'Source', 'State', `Output (${s.unit ?? 'MW'})`, `Capacity (${s.unit ?? 'MW'})`],
    ...(s.data ?? []).map((d): Cell[] => [d.name, d.site ?? null, d.kind ?? null, d.state, d.output, d.capacity]),
  ],
};
