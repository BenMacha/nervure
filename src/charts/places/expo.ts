import { clickable, inkOn, isNum, legend, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { ExpoSpec, Stand } from '../../specs/places.ts';
import { appear, centred, series, tips } from '../shared.ts';
import { halo, label, num, stateColor } from './kit.ts';

const ok = (d: Stand) => isNum(d.x) && isNum(d.y) && isNum(d.width) && isNum(d.depth) && d.width > 0 && d.depth > 0;
const area = (d: Stand) => Math.round(d.width * d.depth * 10) / 10;

function draw(c: Ctx, s: ExpoSpec): void {
  const stands = (s.stands ?? []).filter(ok);
  const W = Math.max(1, num(s.width), ...stands.map((d) => d.x + d.width));
  const D = Math.max(1, num(s.depth), ...stands.map((d) => d.y + d.depth));
  const states = [...new Set(stands.map((d) => d.state))];
  const sum = (st: string) => stands.filter((d) => d.state === st).reduce((t, d) => t + area(d), 0);
  const bottom = legend(
    c,
    states.map((name) => ({
      name,
      color: stateColor(c, s.colors, states, name),
      value: `${stands.filter((d) => d.state === name).length} · ${c.fmt(Math.round(sum(name)))} m²`,
    })),
    true,
  );
  const k = Math.max(0.05, Math.min((c.w - 24) / W, (c.h - bottom - 34) / D));
  const x0 = (c.w - W * k) / 2;
  const y0 = 17 + (c.h - bottom - 34 - D * k) / 2;
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  svgEl(
    'rect',
    {
      x: x0,
      y: y0,
      width: W * k,
      height: D * k,
      fill: c.theme.grid,
      'fill-opacity': 0.35,
      stroke: c.theme.strong,
      'stroke-width': 3,
    },
    back,
  );
  // Doors: a gap in the wall, an arrow in, and the name outside.
  for (const door of s.entrances ?? []) {
    if (!isNum(door.at)) continue;
    const across = door.side === 'top' || door.side === 'bottom';
    const along = Math.max(0, Math.min(across ? W : D, door.at));
    const half = Math.max(6, 1.6 * k);
    const px = across ? x0 + along * k : door.side === 'left' ? x0 : x0 + W * k;
    const py = across ? (door.side === 'top' ? y0 : y0 + D * k) : y0 + along * k;
    svgEl(
      'rect',
      across
        ? { x: px - half, y: py - 3, width: half * 2, height: 6, fill: c.theme.surface }
        : { x: px - 3, y: py - half, width: 6, height: half * 2, fill: c.theme.surface },
      back,
    );
    const inward = { top: [0, 1], bottom: [0, -1], left: [1, 0], right: [-1, 0] }[door.side] ?? [0, 1];
    const [ix, iy] = inward;
    const a = 7;
    svgEl(
      'path',
      {
        d: `M${px + ix * a * 2} ${py + iy * a * 2}L${px + iy * a} ${py + ix * a}M${px + ix * a * 2} ${py + iy * a * 2}L${px - iy * a} ${py - ix * a}`,
        stroke: c.theme.strong,
        'stroke-width': 2,
        fill: 'none',
        'stroke-linecap': 'round',
      },
      back,
    );
    if (door.name) {
      const t = halo(
        c,
        label(c, across ? px : px - ix * 6, across ? py - iy * 8 + (iy < 0 ? 5 : 0) : py, door.name, back, {
          anchor: 'middle',
          size: 10,
          fill: c.theme.label,
        }),
      );
      if (!across) t.setAttribute('transform', `rotate(-90 ${px - ix * 6} ${py})`);
    }
  }
  const g = series(c);
  stands.forEach((d, i) => {
    if (c.hidden.has(d.state)) return;
    const color = stateColor(c, s.colors, states, d.state);
    const x = x0 + d.x * k;
    const y = y0 + d.y * k;
    const w = d.width * k;
    const h = d.depth * k;
    const e = svgEl('g', { 'data-series': d.state, 'data-stand': d.id }, g);
    svgEl(
      'rect',
      {
        x: x + 0.5,
        y: y + 0.5,
        width: Math.max(0.5, w - 1),
        height: Math.max(0.5, h - 1),
        rx: 2,
        fill: color,
        stroke: c.theme.surface,
      },
      e,
    );
    const ink = inkOn(color);
    const size = Math.min(11, w / 4, h / 3);
    if (size >= 7) {
      label(c, x + 3, y + size + 2, fit(d.id, w - 6, size, c.theme.font), e, { size, weight: 700, fill: ink });
      if (d.exhibitor && h > size * 3.4)
        centred(c, e, d.exhibitor, x + w / 2, y + h / 2 + size * 0.6, w - 6, { size: size * 0.9, fill: ink, lines: 2 });
    }
    appear(c, e, Math.min(900, i * 25), 300);
    tips(c, e, `Stand ${d.id}`, [
      { color, name: d.state, value: `${c.fmt(area(d))} m²` },
      ...(d.exhibitor ? [{ name: d.exhibitor }] : []),
    ]);
    if (s.onItemClick)
      clickable(e, `Stand ${d.id}`, () => {
        s.onItemClick?.(d.id);
      });
  });
}

export const expo: ChartDefinition<ExpoSpec> = {
  draw,
  describe: (s) => {
    const stands = (s.stands ?? []).filter(ok);
    const states = [...new Set(stands.map((d) => d.state))];
    return `${stands.length} stands: ${states.map((st) => `${stands.filter((d) => d.state === st).length} ${st}`).join(', ')}`;
  },
  table: (s) => [
    ['Stand', 'State', 'Exhibitor', 'Area', 'X', 'Y'],
    ...(s.stands ?? []).filter(ok).map((d): Cell[] => [d.id, d.state, d.exhibitor ?? '', area(d), d.x, d.y]),
  ],
};
