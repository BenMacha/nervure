import { clickable, isNum, text, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { BodySpec, OrganName } from '../../specs/domain.ts';
import { counted, series, appear, tips, row } from '../shared.ts';
import { ORGANS } from './organs.ts';

/** Where each organ is, in a body of 200 by 440: left, top, size. */
const PLACES: Record<OrganName, [number, number, number]> = {
  brain: [78, 12, 44],
  lungs: [62, 112, 76],
  heart: [94, 132, 34],
  liver: [66, 184, 46],
  stomach: [100, 182, 36],
  kidneys: [72, 214, 56],
  intestines: [72, 240, 56],
  bladder: [86, 298, 28],
};
const SIDES: Record<OrganName, 0 | 1> = {
  brain: 1,
  lungs: 0,
  heart: 1,
  liver: 0,
  stomach: 1,
  kidneys: 0,
  intestines: 1,
  bladder: 0,
};
const BODY =
  'M100 4C82 4 72 18 73 36C74 52 82 64 90 68L88 84C64 88 48 92 44 112C38 148 30 190 22 232C20 244 32 250 36 238C46 206 54 178 60 150C62 200 60 236 60 262C58 310 62 360 66 424C68 436 86 436 88 424L98 312H102L112 424C114 436 132 436 134 424C138 360 142 310 140 262C140 236 138 200 140 150C146 178 154 206 164 238C168 250 180 244 178 232C170 190 162 148 156 112C152 92 136 88 112 84L110 68C118 64 126 52 127 36C128 18 118 4 100 4Z';

function draw(c: Ctx, s: BodySpec): void {
  const k = Math.max(0.05, Math.min((c.h - 4) / 440, c.w / 420));
  const x = (c.w - 200 * k) / 2;
  const y = (c.h - 440 * k) / 2;
  const color = c.color('body', s.color, 1);
  const entries = (Object.keys(PLACES) as OrganName[]).filter((o) => isNum(s.values[o]));
  const most = s.max ?? Math.max(1e-9, ...entries.map((o) => s.values[o] ?? 0));
  const g = series(c);
  const frame = svgEl('g', { transform: `translate(${x} ${y}) scale(${k})` }, g);
  svgEl(
    'path',
    { d: BODY, fill: c.theme.grid, 'fill-opacity': 0.55, stroke: c.theme.muted, 'stroke-width': 1.5 / k },
    frame,
  );
  const roomy = c.w > 260 && c.h > 200;
  const sides: Record<number, number> = { 0: -Infinity, 1: -Infinity };
  (Object.keys(PLACES) as OrganName[]).forEach((o, i) => {
    const v = s.values[o];
    const [ox, oy, size] = PLACES[o];
    const e = svgEl('g', { transform: `translate(${ox} ${oy}) scale(${size / 100})`, 'data-series': o }, frame);
    const f = isNum(v) ? Math.max(0, Math.min(1, v / most)) : null;
    ORGANS[o].forEach((d) => {
      svgEl(
        'path',
        {
          d,
          fill: f === null ? c.theme.muted : color,
          'fill-opacity': f === null ? 0.18 : 0.25 + 0.7 * f,
          stroke: c.theme.surface,
          'stroke-width': 2,
        },
        e,
      );
    });
    appear(c, e, i * 140, 500);
    if (!isNum(v)) return;
    const name = s.labels?.[o] ?? o;
    tips(c, e, name, [row(c, color, '', v)]);
    if (s.onOrganClick)
      clickable(e, name, () => {
        s.onOrganClick?.(o);
      });
    if (!roomy) return;
    const side = SIDES[o];
    const ax = x + (ox + (side ? size * 0.85 : size * 0.15)) * k;
    const ay = y + (oy + size / 2) * k;
    const ty = Math.max(ay, sides[side] + 30);
    sides[side] = ty;
    const tx = side ? x + 200 * k + 14 : x - 14;
    svgEl(
      'path',
      {
        d: `M${ax} ${ay}L${tx} ${ty}`,
        stroke: c.theme.muted,
        'stroke-opacity': 0.7,
        fill: 'none',
        'pointer-events': 'none',
      },
      g,
    );
    text(c, tx + (side ? 5 : -5), ty - 1, fit(name, Math.max(20, x - 30), 12, c.theme.font), g, {
      anchor: side ? 'start' : 'end',
      size: 12,
    });
    const figure = text(c, tx + (side ? 5 : -5), ty + 14, '', g, {
      anchor: side ? 'start' : 'end',
      size: 13,
      weight: 700,
      fill: c.theme.strong,
    });
    counted(c, figure, v);
  });
}

export const body: ChartDefinition<BodySpec> = {
  draw,
  describe: (s) =>
    Object.entries(s.values)
      .map(([o, v]) => `${s.labels?.[o as OrganName] ?? o} ${v}`)
      .join(', '),
  table: (s) => [
    ['Organ', 'Value'],
    ...Object.entries(s.values).map(([o, v]): Cell[] => [s.labels?.[o as OrganName] ?? o, v]),
  ],
};
