import { clickable, hover, legend, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import { forceLayout } from '../../core/force.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { NetworkSpec } from '../../specs/flow.ts';
import { series, grow, appear, row } from '../shared.ts';

function draw(c: Ctx, s: NetworkSpec): void {
  const index = new Map(s.nodes.map((n, i) => [n.id, i]));
  const most = Math.max(1, ...s.nodes.map((n) => n.value ?? 0));
  const radii = s.nodes.map((n) => (n.value !== undefined ? 5 + Math.sqrt(Math.max(0, n.value) / most) * 16 : 8));
  const links = s.links.flatMap((l) => {
    const a = index.get(l.source);
    const b = index.get(l.target);
    return a !== undefined && b !== undefined ? [{ ...l, a, b }] : [];
  });
  const groups = [...new Set(s.nodes.map((n) => n.group).filter((x): x is string => !!x))];
  const colors = s.nodes.map((n, i) => c.color(n.group ?? n.id, n.color, n.group ? groups.indexOf(n.group) : i));
  const bottom =
    groups.length > 1
      ? legend(
          c,
          groups.map((name, i) => ({ name, color: c.color(name, s.nodes.find((x) => x.group === name)?.color, i) })),
          true,
        )
      : 0;
  const off = (i: number) => {
    const g = s.nodes[i].group;
    return g !== undefined && c.hidden.has(g);
  };
  const at = forceLayout(radii, links, c.w, Math.max(20, c.h - bottom - 14));
  const heavy = Math.max(1, ...links.map((l) => l.value ?? 1));
  const back = svgEl('g', { 'data-part': 'links' }, c.svg);
  const g = series(c);
  links.forEach((l, i) => {
    if (off(l.a) || off(l.b)) return;
    const e = svgEl(
      'line',
      {
        x1: at[l.a].x,
        y1: at[l.a].y,
        x2: at[l.b].x,
        y2: at[l.b].y,
        stroke: c.theme.muted,
        'stroke-opacity': 0.45,
        'stroke-width': 1 + ((l.value ?? 1) / heavy) * 3,
        'data-from': l.source,
        'data-to': l.target,
      },
      back,
    );
    appear(c, e, 300 + Math.min(600, i * 15));
  });
  s.nodes.forEach((n, i) => {
    if (off(i)) return;
    const name = n.label ?? n.id;
    const e = svgEl(
      'circle',
      {
        cx: at[i].x,
        cy: at[i].y,
        r: radii[i],
        fill: colors[i],
        stroke: c.theme.halo,
        'stroke-width': 1.5,
        'data-series': n.group ?? n.id,
      },
      g,
    );
    grow(c, e, at[i].x, at[i].y, '', Math.min(700, i * 25));
    const mine = links.filter((l) => l.a === i || l.b === i);
    hover(
      c,
      e,
      (x, y) => {
        back.querySelectorAll('line').forEach((l) => {
          l.setAttribute(
            'stroke',
            l.getAttribute('data-from') === n.id || l.getAttribute('data-to') === n.id ? colors[i] : c.theme.muted,
          );
        });
        c.tip(x, y, name, [
          ...(n.value !== undefined ? [row(c, colors[i], '', n.value)] : []),
          {
            name: mine
              .map((l) => {
                const o = s.nodes[l.a === i ? l.b : l.a];
                return o.label ?? o.id;
              })
              .slice(0, 6)
              .join(', '),
          },
        ]);
      },
      () => {
        back.querySelectorAll('line').forEach((l) => {
          l.setAttribute('stroke', c.theme.muted);
        });
      },
    );
    if (s.onNodeClick)
      clickable(e, name, () => {
        s.onNodeClick?.(n.id);
      });
    const t = text(c, at[i].x, at[i].y + radii[i] + 12, fit(name, 110, 10, c.theme.font), g, {
      anchor: 'middle',
      size: 10,
    });
    t.setAttribute('paint-order', 'stroke');
    t.setAttribute('stroke', c.theme.surface);
    t.setAttribute('stroke-width', '3');
    t.setAttribute('pointer-events', 'none');
  });
}

export const network: ChartDefinition<NetworkSpec> = {
  draw,
  describe: (s) => `${s.nodes.length} nodes, ${s.links.length} links`,
  table: (s) => [['Source', 'Target', 'Value'], ...s.links.map((l) => [l.source, l.target, l.value ?? null])],
};
