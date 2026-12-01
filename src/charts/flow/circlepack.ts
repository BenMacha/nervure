import { clickable, inkOn, text, type Ctx } from '../../core/context.ts';
import { fit, reducedMotion, svgEl } from '../../core/dom.ts';
import { packCircles } from '../../core/layout.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { CirclePackSpec, SunburstNode } from '../../specs/flow.ts';
import { grow, percent, series, tips } from '../shared.ts';

interface Disc {
  node: SunburstNode;
  value: number;
  x: number;
  y: number;
  r: number;
  depth: number;
  path: string;
  color: string;
  kids: Disc[];
  parent?: Disc;
}

const rows = (n: SunburstNode, path: string, seen = new Set<SunburstNode>()): Cell[][] => {
  if (seen.has(n)) return [];
  seen.add(n);
  return [
    [path + n.name, n.children?.length ? '' : (n.value ?? 0)],
    ...(n.children ?? []).flatMap((k) => rows(k, `${path}${n.name} / `, seen)),
  ];
};

/** Packs each group around its children, from the leaves up. */
function layout(c: Ctx, data: SunburstNode[]): Disc | null {
  const seen = new Set<SunburstNode>();
  const build = (node: SunburstNode, depth: number, path: string, color: string): Disc | null => {
    if (seen.has(node) || depth > 32) return null;
    seen.add(node);
    const kids = (node.children ?? [])
      .map((k, i) => build(k, depth + 1, `${path} / ${k.name}`, depth ? color : c.color(k.name, k.color, i)))
      .filter((k): k is Disc => k !== null && k.value > 0)
      .sort((a, b) => b.r - a.r);
    const value = kids.length ? kids.reduce((t, k) => t + k.value, 0) : Math.max(0, node.value ?? 0);
    const me: Disc = { node, value, x: 0, y: 0, r: Math.sqrt(value), depth, path, color, kids };
    if (kids.length) {
      const placed = packCircles(kids.map((k) => k.r));
      const x0 = Math.min(...placed.map((p) => p.x - p.r));
      const x1 = Math.max(...placed.map((p) => p.x + p.r));
      const y0 = Math.min(...placed.map((p) => p.y - p.r));
      const y1 = Math.max(...placed.map((p) => p.y + p.r));
      const mx = (x0 + x1) / 2;
      const my = (y0 + y1) / 2;
      const outer = Math.max(...placed.map((p) => Math.hypot(p.x - mx, p.y - my) + p.r));
      me.r = outer * (kids.length > 1 ? 1.06 : 1.12);
      kids.forEach((k, i) => {
        k.parent = me;
        move(k, placed[i].x - mx, placed[i].y - my);
      });
    }
    return me;
  };
  const move = (d: Disc, dx: number, dy: number): void => {
    d.x += dx;
    d.y += dy;
    d.kids.forEach((k) => move(k, dx, dy));
  };
  const root = build({ name: '', children: data }, 0, '', c.theme.muted);
  return root && root.value > 0 ? root : null;
}

function draw(c: Ctx, s: CirclePackSpec): void {
  const root = layout(c, s.data);
  if (!root) return;
  const discs: Disc[] = [];
  const list = (d: Disc) => {
    discs.push(d);
    d.kids.forEach(list);
  };
  list(root);
  // The group zoomed into is kept in the view, between drawings.
  const focus = discs.find((d) => c.view.folded.has(d.node)) ?? root;
  const k = (Math.min(c.w, c.h) / 2 - 2) / focus.r;
  const X = (d: Disc) => c.w / 2 + (d.x - focus.x) * k;
  const Y = (d: Disc) => c.h / 2 + (d.y - focus.y) * k;
  const g = series(c);
  const zoom = (to: Disc) => {
    c.view.folded.clear();
    if (to !== root) c.view.folded.add(to.node);
    c.hide();
    c.redraw();
    const after = c.svg.querySelector('[data-part="series"]');
    // The new view grows out of the old one.
    if (after && !reducedMotion() && typeof after.animate === 'function') {
      const z = focus.r / to.r;
      const from = `translate(${(to.x - focus.x) * k}px, ${(to.y - focus.y) * k}px) translate(${c.w / 2}px, ${c.h / 2}px) scale(${1 / z}) translate(${-c.w / 2}px, ${-c.h / 2}px)`;
      after.animate(
        [
          { transform: from, opacity: 0.4 },
          { transform: 'none', opacity: 1 },
        ],
        {
          duration: 500,
          easing: 'cubic-bezier(.3,0,.2,1)',
        },
      );
    }
  };
  if (focus !== root) {
    const back = svgEl('rect', { x: 0, y: 0, width: c.w, height: c.h, fill: 'transparent' }, g);
    clickable(back, 'Back', () => zoom(focus.parent ?? root));
  }
  discs.forEach((d, i) => {
    if (d === root) return;
    const r = d.r * k;
    const cx = X(d);
    const cy = Y(d);
    if (r < 0.6 || cx + r < 0 || cx - r > c.w || cy + r < 0 || cy - r > c.h) return;
    const leaf = !d.kids.length;
    const e = svgEl(
      'circle',
      {
        cx,
        cy,
        r: Math.max(0.5, r - 0.75),
        fill: d.color,
        'fill-opacity': leaf ? 0.85 : Math.min(0.45, 0.12 + d.depth * 0.08),
        stroke: leaf ? c.theme.halo : d.color,
        'stroke-opacity': leaf ? 1 : 0.6,
        'data-series': d.node.name,
        'data-depth': d.depth,
      },
      g,
    );
    grow(c, e, cx, cy, '', Math.min(700, d.depth * 220 + i * 6), 500);
    tips(c, e, d.path.slice(3), [
      { color: d.color, name: '', value: `${c.fmt(d.value)} (${percent(c, d.value, root.value)})` },
    ]);
    if (!leaf) clickable(e, d.node.name, () => zoom(d === focus ? (d.parent ?? root) : d));
  });
  // Names last, above the circles: groups at their top, leaves in their middle.
  discs.forEach((d) => {
    if (d === root || d.depth > focus.depth + 2) return;
    const r = d.r * k;
    const leaf = !d.kids.length;
    const room = leaf ? r * 1.7 : r * 1.2;
    if (r < (leaf ? 16 : 34)) return;
    const name = fit(d.node.name, room, 11, c.theme.font);
    if (name.length < 3 && name !== d.node.name) return;
    const y = leaf ? Y(d) + 4 : Y(d) - r + 15;
    const t = text(c, X(d), y, name, g, {
      anchor: 'middle',
      size: 11,
      weight: leaf ? 400 : 700,
      fill: leaf ? inkOn(d.color) : c.theme.strong,
    });
    t.setAttribute('pointer-events', 'none');
    if (!leaf) {
      t.setAttribute('paint-order', 'stroke');
      t.setAttribute('stroke', c.theme.surface);
      t.setAttribute('stroke-width', '3');
    }
  });
}

export const circlepack: ChartDefinition<CirclePackSpec> = {
  draw,
  describe: (s) => s.data.map((n) => n.name).join(', '),
  table: (s) => [['Path', 'Value'], ...s.data.flatMap((n) => rows(n, ''))],
};
