import { hover, text, SIZE, type Ctx } from '../../core/context.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import { sankeyLayout } from './sankey-layout.ts';
import type { SankeySpec } from '../../specs/flow.ts';
import { series } from '../shared.ts';

const WIDTH = 14;

function draw(c: Ctx, s: SankeySpec): void {
  const { nodes, links, layers } = sankeyLayout(s.links, c.h - 8);
  if (!nodes.length) return;
  const g = series(c);
  const F = c.theme.font;
  const last = Math.min(
    c.w * 0.25,
    10 + Math.max(0, ...nodes.filter((n) => n.layer === layers - 1).map((n) => textWidth(n.name, SIZE, F))),
  );
  const step = (c.w - last - WIDTH) / Math.max(1, layers - 1);
  const x = (layer: number) => layer * step;
  const color = new Map(nodes.map((n, i) => [n.name, c.color(n.name, s.colors?.[n.name], i)]));
  const layer = new Map(nodes.map((n) => [n.name, n.layer]));
  links.forEach((l, i) => {
    const x0 = x(layer.get(l.source) ?? 0) + WIDTH;
    const x1 = x(layer.get(l.target) ?? 0);
    const m = (x0 + x1) / 2;
    const y0 = 4 + l.y0 + l.h / 2;
    const y1 = 4 + l.y1 + l.h / 2;
    const e = svgEl(
      'path',
      {
        d: `M${x0} ${y0}C${m} ${y0} ${m} ${y1} ${x1} ${y1}`,
        fill: 'none',
        stroke: color.get(l.source),
        'stroke-width': l.h,
        'stroke-opacity': 0.35,
        'data-series': l.source,
        'data-target': l.target,
      },
      g,
    );
    if (c.anim) {
      e.setAttribute('pathLength', '1');
      c.animate(
        e,
        [
          { strokeDasharray: '1', strokeDashoffset: '1' },
          { strokeDasharray: '1', strokeDashoffset: '0' },
        ],
        800,
        (layer.get(l.source) ?? 0) * 250 + i * 20,
      );
    }
    hover(
      c,
      e,
      (px, py) => {
        e.setAttribute('stroke-opacity', '0.6');
        c.tip(px, py, `${l.source} \u2192 ${l.target}`, [
          { color: color.get(l.source), name: '', value: c.fmt(l.value) },
        ]);
      },
      () => {
        e.setAttribute('stroke-opacity', '0.35');
      },
    );
  });
  nodes.forEach((n) => {
    const e = svgEl(
      'rect',
      { x: x(n.layer), y: 4 + n.y, width: WIDTH, height: n.h, rx: 3, fill: color.get(n.name), 'data-series': n.name },
      g,
    );
    if (c.anim) c.animate(e, [{ opacity: 0 }, { opacity: 1 }], 400, n.layer * 250);
    hover(c, e, (px, py) => {
      c.tip(px, py, n.name, [{ color: color.get(n.name), name: '', value: c.fmt(n.value) }]);
    });
    if (n.h >= 8)
      text(
        c,
        x(n.layer) + WIDTH + 6,
        4 + n.y + n.h / 2 + 4,
        fit(n.name, n.layer === layers - 1 ? last - 6 : step - WIDTH - 10, SIZE, F),
        g,
      ).setAttribute('pointer-events', 'none');
  });
}

export const sankey: ChartDefinition<SankeySpec> = {
  draw,
  describe: (s) => s.links.map((l) => `${l.source} to ${l.target} ${l.value}`).join(', '),
  table: (s) => [['Source', 'Target', 'Value'], ...s.links.map((l) => [l.source, l.target, l.value])],
};
