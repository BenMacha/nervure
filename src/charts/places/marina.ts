import { clickable, isNum, legend, type Ctx } from '../../core/context.ts';
import { fit, svgEl } from '../../core/dom.ts';
import type { ChartDefinition, Cell } from '../../core/registry.ts';
import type { Berth, MarinaSpec } from '../../specs/places.ts';
import { appear, series, tips } from '../shared.ts';
import { AMBER, BLUE, GREEN, label } from './kit.ts';

const num = (v: number | undefined) => (isNum(v) && v > 0 ? v : 0);
const stateOf = (b: Berth) => (isNum(b.boat) && b.boat > 0 ? 'moored' : b.reserved ? 'reserved' : 'free');
const berths = (s: MarinaSpec) =>
  (s.pontoons ?? []).flatMap((p) =>
    (p.berths ?? []).map((b, i) => ({ ...b, pontoon: p.name, id: b.id ?? `${p.name}-${i + 1}`, state: stateOf(b) })),
  );

function draw(c: Ctx, s: MarinaSpec): void {
  const pontoons = (s.pontoons ?? []).filter((p) => p.berths?.length);
  if (!pontoons.length) return;
  const all = berths(s);
  const boat = c.color('moored', undefined, 0);
  const colors: Record<string, string> = { moored: boat, free: GREEN, reserved: AMBER };
  const bottom = legend(
    c,
    (['moored', 'free', 'reserved'] as const)
      .filter((k) => all.some((b) => b.state === k))
      .map((k) => ({ name: k, color: colors[k], value: String(all.filter((b) => b.state === k).length) })),
  );
  const quay = 20;
  const H = Math.max(20, c.h - bottom - quay - 22);
  const back = svgEl('g', { 'data-part': 'axes' }, c.svg);
  const most = Math.max(...pontoons.map((p) => Math.ceil(p.berths.length / 2)));
  const slot = Math.max(4, Math.min(44, H / most));
  svgEl('rect', { x: 0, y: quay, width: c.w, height: H + 22, fill: BLUE, 'fill-opacity': 0.1 }, back);
  svgEl('rect', { x: 0, y: 0, width: c.w, height: quay, fill: c.theme.muted, 'fill-opacity': 0.5 }, back);
  label(c, 6, 14, 'Quay', back, { size: 11, weight: 700, fill: c.theme.strong });
  const col = c.w / pontoons.length;
  const walk = Math.max(3, Math.min(8, col * 0.06));
  const longest = Math.max(1, ...all.map((b) => Math.max(num(b.length), num(b.boat))));
  const k = Math.max(0.1, (col / 2 - walk / 2 - 6) / longest);
  const g = series(c);
  let n = 0;
  pontoons.forEach((p, j) => {
    const px = col * (j + 0.5);
    const rows = Math.ceil(p.berths.length / 2);
    const end = quay + rows * slot + 4;
    svgEl('rect', { x: px - walk / 2, y: quay, width: walk, height: end - quay, fill: c.theme.muted }, back);
    label(c, px, end + 13, fit(p.name, col - 4, 11, c.theme.font), back, { anchor: 'middle', size: 11 });
    p.berths.forEach((b, i) => {
      const b0 = all[n++];
      const side = i % 2 ? 1 : -1;
      const y = quay + Math.floor(i / 2) * slot + 2;
      const x = px + (side * walk) / 2;
      const len = Math.max(2, num(b.length) * k);
      const beam = Math.min(slot * 0.62, 18);
      const e = svgEl('g', { 'data-series': b0.state, 'data-berth': b0.id }, g);
      // The finger along the berth, then the boat or the empty place.
      svgEl('line', { x1: x, x2: x + side * len, y1: y, y2: y, stroke: c.theme.muted, 'stroke-width': 1.5 }, e);
      const cy = y + slot / 2;
      if (b0.state === 'moored') {
        const bl = Math.max(4, Math.min(num(b.boat), num(b.length) + 2) * k);
        const tip = x + side * bl;
        const neck = x + side * bl * 0.62;
        svgEl(
          'path',
          {
            d: `M${x + side * 2} ${cy - beam / 2}H${neck}Q${tip} ${cy - beam / 2} ${tip} ${cy}Q${tip} ${cy + beam / 2} ${neck} ${cy + beam / 2}H${x + side * 2}Z`,
            fill: boat,
            stroke: c.theme.surface,
          },
          e,
        );
        svgEl(
          'rect',
          {
            x: x + side * bl * 0.25 - (side < 0 ? bl * 0.28 : 0),
            y: cy - beam * 0.22,
            width: bl * 0.28,
            height: beam * 0.44,
            rx: 2,
            fill: c.theme.surface,
            'fill-opacity': 0.75,
          },
          e,
        );
      } else
        svgEl(
          'rect',
          {
            x: side < 0 ? x - len : x,
            y: cy - beam / 2,
            width: len,
            height: beam,
            rx: 2,
            fill: colors[b0.state],
            'fill-opacity': 0.25,
            stroke: colors[b0.state],
            'stroke-dasharray': '3 2',
          },
          e,
        );
      appear(c, e, Math.min(900, j * 120 + i * 30), 300);
      tips(c, e, `Berth ${b0.id}`, [
        { color: colors[b0.state], name: b0.state, value: `${c.fmt(num(b.length))} m` },
        ...(b0.state === 'moored' ? [{ name: 'Boat', value: `${c.fmt(num(b.boat))} m` }] : []),
      ]);
      if (s.onItemClick)
        clickable(e, `Berth ${b0.id}`, () => {
          s.onItemClick?.(b0.id);
        });
    });
  });
}
export const marina: ChartDefinition<MarinaSpec> = {
  draw,
  describe: (s) => {
    const all = berths(s);
    return `${all.length} berths: ${all.filter((b) => b.state === 'free').length} free, ${all.filter((b) => b.state === 'reserved').length} reserved`;
  },
  table: (s) => [
    ['Pontoon', 'Berth', 'Length', 'Boat', 'State'],
    ...berths(s).map((b): Cell[] => [b.pontoon, b.id, num(b.length), isNum(b.boat) ? b.boat : null, b.state]),
  ],
};
