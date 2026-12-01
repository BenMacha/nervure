import { isNum, text, type Ctx, type Row } from '../../core/context.ts';
import { arrowPath, BAD, compareFigures, GOOD, inWords } from '../../core/compare.ts';
import { fit, svgEl, textWidth } from '../../core/dom.ts';
import type { ChartDefinition } from '../../core/registry.ts';
import type { ScorecardSpec } from '../../specs/comparison.ts';
import { appear, counted, grow, series, tips } from '../shared.ts';

const rowsOf = (s: ScorecardSpec) => {
  const data = s.data.filter((d) => Number.isFinite(d.value));
  return s.sort ? [...data].sort((a, b) => (s.lowerIsBetter ? a.value - b.value : b.value - a.value)) : data;
};

function draw(c: Ctx, s: ScorecardSpec): void {
  const F = c.theme.font;
  const data = rowsOf(s);
  const unit = s.unit ?? '';
  const write = (v: number) => `${c.fmt(v)}${unit}`;
  const base = c.color('scorecard', s.color, 0);
  const deltas = data.map((d) =>
    isNum(d.previous)
      ? compareFigures(d.value, { value: d.previous, lowerIsBetter: s.lowerIsBetter }, write, c.locale)
      : null,
  );
  const head = s.headings ? 22 : 0;
  const step = Math.min(38, (c.h - head) / Math.max(1, data.length));
  const size = Math.max(9, Math.min(13, step * 0.45));
  // columns: name, value, bar, change; the bar goes first when room is short
  const valueW = 8 + Math.max(0, ...data.map((d) => textWidth(write(d.value), size, F) * 1.08));
  const deltaW = deltas.some(Boolean)
    ? Math.min(
        c.w * 0.3,
        Math.max(
          26 + Math.max(0, ...deltas.map((d) => (d ? textWidth(d.text, size, F) * 1.1 : 0))),
          8 + (s.headings ? textWidth(s.headings[2], 11, F) * 1.1 : 0),
        ),
      )
    : 0;
  const nameW = Math.min(c.w * 0.36, 12 + Math.max(0, ...data.map((d) => textWidth(d.name, size, F))));
  const barW = c.w - nameW - valueW - deltaW - 16;
  const bar = barW >= 40;
  const most = Math.max(0, ...data.map((d) => Math.abs(d.value)));
  const g = series(c);
  const xValue = nameW + valueW;
  const xBar = xValue + 10;
  const xDelta = c.w - deltaW + 4;
  if (s.headings) {
    const [a, b, k] = s.headings;
    const o = { size: 11, fill: c.theme.muted, weight: 600 };
    text(c, 6, 14, a, g, o);
    text(c, xValue, 14, b, g, { ...o, anchor: 'end' });
    if (deltaW) text(c, xDelta, 14, fit(k, deltaW, 11, F), g, o);
    svgEl('line', { x1: 0, x2: c.w, y1: head - 1, y2: head - 1, stroke: c.theme.grid }, g);
  }
  data.forEach((d, i) => {
    const y = head + i * step;
    const mid = y + step / 2;
    const color = c.color(d.name, d.color ?? base, i);
    const e = svgEl('g', { 'data-series': d.name }, g);
    svgEl(
      'rect',
      { x: 0, y, width: c.w, height: step, fill: i % 2 ? c.theme.grid : 'transparent', 'fill-opacity': 0.4 },
      e,
    );
    text(c, 6, mid + size * 0.35, fit(d.name, nameW - 10, size, F), e, { size, fill: c.theme.strong });
    const figure = text(c, xValue, mid + size * 0.35, '', e, {
      anchor: 'end',
      size,
      weight: 700,
      fill: c.theme.strong,
    });
    figure.style.fontVariantNumeric = 'tabular-nums';
    counted(c, figure, d.value, unit);
    if (bar) {
      const h = Math.max(3, Math.min(10, step * 0.3));
      svgEl('rect', { x: xBar, y: mid - h / 2, width: barW, height: h, rx: h / 2, fill: c.theme.grid }, e);
      const b = svgEl(
        'rect',
        {
          x: xBar,
          y: mid - h / 2,
          width: (barW * Math.max(0, d.value)) / (most || 1),
          height: h,
          rx: h / 2,
          fill: color,
        },
        e,
      );
      grow(c, b, xBar, 0, 'X', i * 60, 700);
    }
    const k = deltas[i];
    const rows: Row[] = [{ color, name: '', value: write(d.value) }];
    if (k) {
      const tone = k.good === null ? c.theme.muted : k.good ? (s.up ?? GOOD) : (s.down ?? BAD);
      const box = svgEl(
        'g',
        { transform: `translate(${xDelta} ${mid})`, 'data-part': 'delta', 'data-direction': k.direction },
        e,
      );
      svgEl('path', { d: arrowPath(k.direction), fill: tone, transform: `translate(0 -5) scale(${size / 12})` }, box);
      text(c, 15, size * 0.35, k.text, box, { size, weight: 600, fill: tone });
      appear(c, box, 500 + i * 60, 300);
      rows.push({ name: 'Previous', value: write(d.previous!) }, { color: tone, name: 'Change', value: inWords(k) });
    }
    tips(c, e, d.name, rows);
  });
}

export const scorecard: ChartDefinition<ScorecardSpec> = {
  draw,
  describe: (s) =>
    rowsOf(s)
      .map((d) =>
        isNum(d.previous)
          ? `${d.name} ${d.value} (${inWords(compareFigures(d.value, { value: d.previous, lowerIsBetter: s.lowerIsBetter }, String))})`
          : `${d.name} ${d.value}`,
      )
      .join(', '),
  table: (s) => [['Name', 'Value', 'Previous'], ...rowsOf(s).map((d) => [d.name, d.value, d.previous ?? null])],
};
