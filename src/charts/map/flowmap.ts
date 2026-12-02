import { clickable, isNum, legend, text, type Ctx } from '../../core/context.ts';
import { svgEl } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { FlowMapSpec, MapFlow, MapPoint } from '../../specs/map.ts';
import { appear, series, tips, trace } from '../shared.ts';
import { mapFrame } from './frame.ts';

// Maps
const n = (v: number) => Math.round(v * 10) / 10;
const placesOf = (s: FlowMapSpec) => new Map((s.places ?? []).map((p) => [p.id ?? p.label, p]));
/** Flows between two known places, with a positive value, the largest first. */
const flowsOf = (s: FlowMapSpec) => {
  const places = placesOf(s);
  return (s.flows ?? [])
    .flatMap((f) => {
      const a = places.get(f.from);
      const b = places.get(f.to);
      return a && b && a !== b && isNum(f.value) && f.value > 0 ? [{ f, a, b }] : [];
    })
    .sort((x, y) => y.f.value - x.f.value);
};

function draw(c: Ctx, s: FlowMapSpec): void {
  const all = flowsOf(s);
  const origins = [...new Set(all.map((d) => d.a.label))];
  const colorOf = (name: string, given?: string) => c.color(name, given, origins.indexOf(name));
  const bottom =
    s.legend !== false && origins.length > 1
      ? legend(
          c,
          origins.map((name) => ({ name, color: colorOf(name, all.find((d) => d.a.label === name)?.f.color) })),
          true,
        )
      : 0;
  const used = [...new Set(all.flatMap((d) => [d.a, d.b]))];
  const m = mapFrame(
    c,
    s,
    bottom,
    used.map((p) => [p.lon, p.lat]),
  );
  const g = series(c);
  m.clip.appendChild(g);
  const most = all.length ? all[0].f.value : 1;
  const widest = Math.max(3, Math.min(14, c.w / 45));
  const flows = all.filter((d) => !c.hidden.has(d.a.label));
  flows.forEach(({ f, a, b }, i) => {
    const p = m.at(a.lon, a.lat);
    const q = m.at(b.lon, b.lat);
    if (!p || !q) return;
    const dx = q[0] - p[0];
    const dy = q[1] - p[1];
    const d = Math.hypot(dx, dy);
    if (d < 2) return;
    // Bent to the right of the way: a flow back takes another path.
    const k = [p[0] + dx / 2 - dy * 0.22, p[1] + dy / 2 + dx * 0.22];
    const w = 1 + (widest - 1) * (f.value / most);
    const color = colorOf(a.label, f.color);
    const e = svgEl('g', { 'data-series': a.label, 'data-part': 'flow' }, g);
    const head = s.arrows !== false ? Math.min(d / 3, 5 + w * 1.4) : 0;
    const ux = q[0] - k[0];
    const uy = q[1] - k[1];
    const ul = Math.hypot(ux, uy) || 1;
    const [tx, ty] = [q[0] - (ux / ul) * 4, q[1] - (uy / ul) * 4];
    const [ex, ey] = [tx - (ux / ul) * head * 0.8, ty - (uy / ul) * head * 0.8];
    const line = svgEl(
      'path',
      {
        d: `M${n(p[0])} ${n(p[1])}Q${n(k[0])} ${n(k[1])} ${n(ex)} ${n(ey)}`,
        fill: 'none',
        stroke: color,
        'stroke-width': n(w),
        'stroke-opacity': 0.75,
        'stroke-linecap': 'round',
      },
      e,
    );
    trace(c, line, 200 + i * 60, 900);
    if (head) {
      const [bx, by] = [tx - (ux / ul) * head, ty - (uy / ul) * head];
      const half = w / 2 + 3;
      const tip = svgEl(
        'path',
        {
          d: `M${n(tx)} ${n(ty)}L${n(bx - (uy / ul) * half)} ${n(by + (ux / ul) * half)}L${n(bx + (uy / ul) * half)} ${n(by - (ux / ul) * half)}Z`,
          fill: color,
        },
        e,
      );
      appear(c, tip, 1000 + i * 60, 300);
    }
    tips(c, e, `${a.label} → ${b.label}`, [{ color, name: '', value: c.fmt(f.value) }]);
    if (s.onFlowClick)
      clickable(e, `${a.label} → ${b.label}`, () => {
        s.onFlowClick?.(f);
      });
  });
  drawPlaces(c, used, m.at, m.clip, flows);
  m.zoom();
}

/** A dot for each place, its name when there is room, and what leaves and comes in. */
function drawPlaces(
  c: Ctx,
  places: MapPoint[],
  at: (lon: number, lat: number) => [number, number] | null,
  parent: Element,
  flows: { f: MapFlow; a: MapPoint; b: MapPoint }[],
): void {
  const g = svgEl('g', { 'data-part': 'places' }, parent);
  for (const p of places) {
    const xy = at(p.lon, p.lat);
    if (!xy) continue;
    const out = flows.filter((d) => d.a === p).reduce((t, d) => t + d.f.value, 0);
    const inn = flows.filter((d) => d.b === p).reduce((t, d) => t + d.f.value, 0);
    const e = svgEl('g', {}, g);
    svgEl(
      'circle',
      { cx: xy[0], cy: xy[1], r: 3.5, fill: c.theme.strong, stroke: c.theme.surface, 'stroke-width': 1.5 },
      e,
    );
    if (c.w >= 420) {
      const t = text(c, xy[0] + 6, xy[1] - 5, p.label, e, { size: 11, fill: c.theme.strong });
      t.setAttribute('paint-order', 'stroke');
      t.setAttribute('stroke', c.theme.surface);
      t.setAttribute('stroke-width', '3');
      t.setAttribute('pointer-events', 'none');
    }
    tips(c, e, p.label, [
      ...(out ? [{ name: '→', value: c.fmt(out) }] : []),
      ...(inn ? [{ name: '←', value: c.fmt(inn) }] : []),
    ]);
  }
}

export const flowmap: ChartDefinition<FlowMapSpec> = {
  draw,
  describe: (s) => {
    const f = flowsOf(s);
    return `${f.length} flows between ${(s.places ?? []).length} places${f.length ? `, the largest from ${f[0].a.label} to ${f[0].b.label}: ${f[0].f.value}` : ''}`;
  },
  table: (s) => [['From', 'To', 'Value'], ...flowsOf(s).map(({ f, a, b }) => [a.label, b.label, f.value])],
};
