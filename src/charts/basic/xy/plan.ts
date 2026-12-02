import { isNum, legend, SIZE, type Ctx } from '../../../core/context.ts';
import { textWidth } from '../../../core/dom.ts';
import { toFormatter } from '../../../core/format.ts';
import { axisDomain, linear, logarithmic, type Domain } from '../../../core/scale.ts';
import { isoDate, timeFormat, timesOf, toTime } from '../../../core/time.ts';
import type { ColorFn, Segment, Series, XYSpec } from '../../../types.ts';
import { pick, thinIndexes, type PlainXY } from './thin.ts';

/** Colours given as functions become one colour by point, worked out on the whole data (indexes stay those of `data`). */
export function painted(s: XYSpec): PlainXY {
  const names = s.categories.map((k) => (k instanceof Date ? isoDate(k.getTime()) : String(k)));
  return {
    ...s,
    series: s.series.map((x) => {
      const by = (f: ColorFn) => x.data.map((v, i) => (isNum(v) ? f(v, i, names[i] ?? '') : undefined));
      const own = typeof x.colors === 'function' ? by(x.colors) : x.colors;
      const base = typeof x.color === 'function' ? by(x.color) : undefined;
      return {
        ...x,
        color: base ? base.find((v) => typeof v === 'string') : (x.color as string | undefined),
        colors: base ? base.map((v, i) => own?.[i] ?? v) : own,
      };
    }),
  };
}

/** The categories between two indexes, with their values. */
function between(s: PlainXY, [from, to]: [number, number]): PlainXY {
  const cut = <T>(a: T[] | undefined) => a?.slice(from, to + 1);
  return {
    ...s,
    categories: s.categories.slice(from, to + 1),
    series: s.series.map((x) => ({
      ...x,
      data: x.data.slice(from, to + 1),
      low: cut(x.low),
      colors: cut(x.colors),
      labels: cut(x.labels),
    })),
  };
}

/** `stacked: 'percent'`: bars become shares of their category (of their stack), the figure stays in the tooltip. */
function shares(s: PlainXY, c: Ctx): PlainXY {
  if (s.stacked !== 'percent') return s;
  const bars = s.series.filter((x) => x.kind === 'bar' && !c.hidden.has(x.name));
  const total = (i: number, stack = '') =>
    bars.reduce((t, b) => ((b.stack ?? '') === stack ? t + Math.abs(b.data[i] ?? 0) : t), 0);
  const write = toFormatter({ percent: true, decimals: [0, 1] }, c.locale);
  return {
    ...s,
    axes: [{ min: 0, max: 100, format: { percent: true, decimals: 0 }, ...s.axes?.[0] }, ...(s.axes?.slice(1) ?? [])],
    series: s.series.map((x) => {
      const share = (v: number | null, i: number) => {
        const t = total(i, x.stack);
        return isNum(v) && t ? (Math.abs(v) / t) * 100 : null;
      };
      return x.kind === 'bar'
        ? {
            ...x,
            data: x.data.map(share),
            labels: x.data.map((v, i) => (isNum(v) ? `${write(share(v, i) ?? 0)} (${c.fmt(v, x.name)})` : undefined)),
          }
        : x;
    }),
  };
}

/** Everything the parts of the chart share: what is shown, the scales and the room left to the drawing. */
export function makePlan(c: Ctx, whole: XYSpec) {
  const range = whole.zoom && c.view.range && c.view.range[1] < whole.categories.length ? c.view.range : null;
  const plain = painted(whole);
  const visible = range ? between(plain, range) : plain;
  // `thin: true` keeps about one point every 3 pixels; a number is the most points kept
  const most = whole.thin === true ? Math.round(c.w / 3) : typeof whole.thin === 'number' ? whole.thin : 0;
  const kept = most ? thinIndexes(visible, most) : [];
  const input = shares(kept.length ? pick(visible, kept) : visible, c);
  const all = input.series.map((x, i) => {
    const color = c.color(x.name, x.color, i);
    return { ...x, color, colors: x.colors?.map((v, k) => c.color(String(input.categories[k]), v ?? color, i)) };
  });
  const H = !!whole.horizontal;
  /** Share of a category taken by its bars. */
  const share = Math.max(0.05, Math.min(1, isNum(whole.barWidth) ? whole.barWidth : 0.72));
  // dates: placed by time, written in the reader's language
  const dated = !H && whole.xScale !== 'category' ? timesOf(whole.categories, whole.xScale === 'time') : null;
  const times = dated ? input.categories.map((v) => toTime(v)!) : null;
  const write = dated ? timeFormat(dated, c.locale) : null;
  const s = {
    ...input,
    categories: input.categories.map((v, i) => (times && write ? write(times[i]) : String(v))),
    series: all.filter((x) => !c.hidden.has(x.name)),
  };
  const n = s.categories.length;
  const F = c.theme.font;
  const axes = s.axes?.length ? s.axes : [{}];
  const bars = s.series.filter((x) => x.kind === 'bar');
  // bars side by side in a category: one slot each, or one slot by stack when stacked
  const stacks = s.stacked ? [...new Set(bars.map((b) => b.stack ?? ''))] : [];
  const slotOf = bars.map((b, k) => (s.stacked ? stacks.indexOf(b.stack ?? '') : k));
  const slots = s.stacked ? stacks.length : bars.length;
  const shown = all.filter((x) => x.legend !== false);
  const bottomLegend =
    s.legend && !s.bare
      ? legend(
          c,
          shown.map((x) => ({
            name: x.name,
            color: x.color,
            shape: x.kind !== 'bar' && typeof x.dots === 'object' ? (x.dots.shape ?? 'circle') : undefined,
          })),
          true,
        )
      : 0;

  /** Sum of the bars before `until` with this sign, in a category; only those of one slot when given. */
  const sum = (i: number, sign: 1 | -1, until = bars.length, slot?: number) =>
    bars.slice(0, until).reduce((t, b, j) => {
      const v = b.data[i];
      return isNum(v) && Math.sign(v) === sign && (slot === undefined || slotOf[j] === slot) ? t + v : t;
    }, 0);
  /** Piles of a stacked chart with several stacks, for the totals; one pile of every bar otherwise. */
  const piles: (number | undefined)[] = stacks.length > 1 ? stacks.map((_, k) => k) : [undefined];
  const domains: Domain[] = axes.map((a, k) => {
    const mine = s.series.filter((x) => (x.axis ?? 0) === k);
    const values = mine.flatMap((x) => [...x.data, ...(x.low ?? [])]).filter(isNum);
    if (mine.some((x) => x.gaps === 'zero' && x.kind !== 'bar' && x.data.some((v) => !isNum(v)))) values.push(0);
    c.lines.forEach((l) => {
      if (isNum(l.value) && (l.axis ?? 0) === k) values.push(l.value);
    });
    c.notes.forEach((x) => {
      if ((x.axis ?? 0) === k) values.push(x.value);
    });
    if (s.stacked)
      s.categories.forEach((_, i) => {
        for (const k of piles) values.push(sum(i, 1, bars.length, k), sum(i, -1, bars.length, k));
      });
    return axisDomain(
      values,
      a,
      H ? Math.max(2, Math.floor(c.w / 110)) : Math.max(2, Math.floor(c.h / 60)),
      mine.some((x) => x.kind === 'bar' || x.kind === 'area'),
    );
  });

  const writers = axes.map((a) => (a.format ? toFormatter(a.format, c.locale) : c.fmt));
  const tick = (k: number, t: number) => axes[k].tickFormat?.(t, domains[k].ticks.indexOf(t)) ?? writers[k](t);
  const tickW = (d: Domain) => Math.max(0, ...d.ticks.map((t) => textWidth(tick(domains.indexOf(d), t), SIZE, F)));
  const angle = H ? 0 : (s.labelAngle ?? 0);
  const slope = Math.abs(Math.sin((angle * Math.PI) / 180));
  const tall = angle ? Math.min(110, Math.max(0, ...s.categories.map((x) => textWidth(x, 11, F))) * slope) : 0;
  const m = { t: 14, r: 14, b: bottomLegend + 26 + tall + (s.xTitle ? 18 : 0), l: 14 };
  let upright = false;
  const labelMax = Math.min(s.labelWidth ?? 150, c.w * 0.42);
  if (H) {
    m.l = 10 + Math.min(labelMax, Math.max(0, ...s.categories.map((x) => textWidth(x, SIZE, F))));
    const labelled = !!s.totals || bars.some((b) => b.showLabel);
    if (labelled)
      m.r =
        12 +
        Math.max(
          0,
          ...s.categories.flatMap((_, i) =>
            s.totals
              ? piles.map((k) => textWidth(c.fmt(sum(i, 1, bars.length, k)), SIZE, F))
              : bars.map((b) =>
                  textWidth(b.labels?.[i] ?? (isNum(b.data[i]) ? c.fmt(b.data[i], b.name) : ''), SIZE, F),
                ),
          ),
        );
  } else {
    axes.forEach((a, k) => {
      const w = tickW(domains[k]) + 12;
      if (a.side === 'right') m.r = Math.max(m.r, w);
      else m.l = Math.max(m.l, w);
    });
    if (s.series.some((b) => b.showLabel)) m.t = 24;
    // Values wider than their bar are written upwards.
    const room = ((c.w - m.l - m.r) / Math.max(1, n)) * (slots > 1 ? share / slots : 0.95);
    const widest = Math.max(
      0,
      ...bars
        .filter((b) => b.showLabel)
        .flatMap((b) => b.data.map((v, i) => (isNum(v) ? textWidth(b.labels?.[i] ?? c.fmt(v, b.name), 11, F) : 0))),
    );
    if (widest > room) {
      upright = true;
      m.t = Math.min(c.h * 0.35, widest + 12);
    }
    axes.forEach((a) => {
      if (a.title) {
        if (a.side === 'right') m.r += 16;
        else m.l += 16;
      }
    });
  }
  if (s.bare) Object.assign(m, { t: 4, r: 4, b: 4, l: 4 });
  const L = m.l;
  const R = Math.max(L + 10, c.w - m.r);
  const T = m.t;
  const B = Math.max(T + 10, c.h - m.b);
  c.area = { x: L, y: T, width: R - L, height: B - T };
  const value = domains.map((d, k) => {
    const scale = axes[k].scale === 'log' ? logarithmic : linear;
    return H ? scale(d, L, R) : scale(d, B, T);
  });
  let band = (H ? B - T : R - L) / Math.max(1, n);
  const t0 = times?.[0] ?? 0;
  const span = times && n > 1 ? times[n - 1] - t0 || 1 : 1;
  if (times && n > 1) {
    // bars as wide as the shortest gap between two dates
    const gap = Math.min(
      ...times
        .slice(1)
        .map((t, i) => t - times[i])
        .filter((d) => d > 0),
      span,
    );
    band = Math.max(2, Math.min(band, ((R - L) * gap) / (span + gap)));
  }
  /** Position of a date on a time axis. */
  const timeX = (t: number) => (n > 1 ? L + band / 2 + ((t - t0) / span) * (R - L - band) : (L + R) / 2);
  const centre = (i: number) =>
    times ? timeX(times[i]) : H ? (s.reverse ? B - (i + 0.5) * band : T + (i + 0.5) * band) : L + (i + 0.5) * band;
  /** Category under a point of the drawing. */
  const indexAt = (px: number, py = 0): number => {
    if (!times) {
      const pos = H ? (s.reverse ? B - py : py - T) : px - L;
      return Math.max(0, Math.min(n - 1, Math.floor(pos / band)));
    }
    let [a, b] = [0, n - 1];
    while (b - a > 1) {
      const m = (a + b) >> 1;
      if (centre(m) <= px) a = m;
      else b = m;
    }
    return Math.abs(centre(a) - px) <= Math.abs(centre(b) - px) ? a : b;
  };
  /** Place of a category, or of a date on a time axis; null when it is not shown. */
  const atX = (at: string | number | Date | undefined): number | null => {
    if (at === undefined) return null;
    if (times) {
      const t = toTime(at);
      return t !== null && t >= t0 && t <= times[n - 1] ? timeX(t) : null;
    }
    const i = s.categories.indexOf(String(at));
    return i >= 0 ? centre(i) : null;
  };

  const inside = (x: number, label: string) => {
    const half = textWidth(label, SIZE, F) / 2 + 2;
    return Math.max(half, Math.min(c.w - half, x));
  };
  const inner = band * share;
  // stacks of one category stand apart: about 7 % of the category, less when the bars get thin
  const space = stacks.length > 1 ? Math.min(band * 0.07, inner / slots / 4) : 0;
  const thick = Math.max(1, (inner - space * (slots - 1)) / Math.max(1, slots));
  /** Where the bar `k` starts across its category `i`. */
  const barStart = (i: number, k: number) => centre(i) - inner / 2 + (slotOf[k] ?? 0) * (thick + space);
  const zero = (d: Domain) => Math.min(d.max, Math.max(d.min, 0));
  const drawable = (v: number | null | undefined, k: number): v is number =>
    isNum(v) && (axes[k].scale !== 'log' || v > 0);
  /** Index in the zoomed series of a drawn category (they differ once thinned). */
  const source = (i: number) => kept[i] ?? i;
  /** Index in the whole series of a drawn category: what `segments` count in. */
  const wholeIndex = (i: number) => (range?.[0] ?? 0) + source(i);
  /** The segment a drawn point belongs to, if any (the last one listed wins). */
  const segmentAt = (x: Series, i: number): Segment | undefined => {
    const w = wholeIndex(i);
    return x.segments?.filter((g) => g.from <= w && w <= (g.to ?? Infinity)).pop();
  };
  return {
    range,
    source,
    wholeIndex,
    segmentAt,
    s,
    n,
    H,
    F,
    axes,
    bars,
    stacks,
    slotOf,
    slots,
    piles,
    inner,
    thick,
    barStart,
    bottomLegend,
    sum,
    domains,
    tick,
    tickW,
    angle,
    slope,
    m,
    upright,
    L,
    R,
    T,
    B,
    value,
    band,
    centre,
    indexAt,
    atX,
    times,
    timeX,
    inside,
    zero,
    drawable,
    whole,
    /** Bars drawn, by series and index, for the keyboard. */
    shapes: new Map<string, SVGElement>(),
  };
}
export type Plan = ReturnType<typeof makePlan>;
