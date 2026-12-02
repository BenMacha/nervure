import { isNum, legend, SIZE, type Ctx } from '../../../core/context.ts';
import { textWidth } from '../../../core/dom.ts';
import { toFormatter } from '../../../core/format.ts';
import { axisDomain, linear, logarithmic, type Domain } from '../../../core/scale.ts';
import { timeFormat, timesOf, toTime } from '../../../core/time.ts';
import type { Segment, Series, XYSpec } from '../../../types.ts';
import { pick, thinIndexes } from './thin.ts';

/** The categories between two indexes, with their values. */
function between(s: XYSpec, [from, to]: [number, number]): XYSpec {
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

/** `stacked: 'percent'`: bars become shares of their category, the figure stays in the tooltip. */
function shares(s: XYSpec, c: Ctx): XYSpec {
  if (s.stacked !== 'percent') return s;
  const bars = s.series.filter((x) => x.kind === 'bar' && !c.hidden.has(x.name));
  const totals = s.categories.map((_, i) => bars.reduce((t, b) => t + Math.abs(b.data[i] ?? 0), 0));
  const share = (v: number | null, i: number) => (isNum(v) && totals[i] ? (Math.abs(v) / totals[i]) * 100 : null);
  const write = toFormatter({ percent: true, decimals: [0, 1] }, c.locale);
  return {
    ...s,
    axes: [{ min: 0, max: 100, format: { percent: true, decimals: 0 }, ...s.axes?.[0] }, ...(s.axes?.slice(1) ?? [])],
    series: s.series.map((x) =>
      x.kind === 'bar'
        ? {
            ...x,
            data: x.data.map(share),
            labels: x.data.map((v, i) => (isNum(v) ? `${write(share(v, i) ?? 0)} (${c.fmt(v, x.name)})` : undefined)),
          }
        : x,
    ),
  };
}

/** Everything the parts of the chart share: what is shown, the scales and the room left to the drawing. */
export function makePlan(c: Ctx, whole: XYSpec) {
  const range = whole.zoom && c.view.range && c.view.range[1] < whole.categories.length ? c.view.range : null;
  const visible = range ? between(whole, range) : whole;
  // `thin: true` keeps about one point every 3 pixels; a number is the most points kept
  const most = whole.thin === true ? Math.round(c.w / 3) : typeof whole.thin === 'number' ? whole.thin : 0;
  const kept = most ? thinIndexes(visible, most) : [];
  const input = shares(kept.length ? pick(visible, kept) : visible, c);
  const all = input.series.map((x, i) => {
    const color = c.color(x.name, x.color, i);
    return { ...x, color, colors: x.colors?.map((v, k) => c.color(String(input.categories[k]), v ?? color, i)) };
  });
  const H = !!whole.horizontal;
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
  const shown = all.filter((x) => x.legend !== false);
  const bottomLegend =
    s.legend && !s.bare
      ? legend(
          c,
          shown.map((x) => ({ name: x.name, color: x.color })),
          true,
        )
      : 0;

  const sum = (i: number, sign: 1 | -1, until = bars.length) =>
    bars.slice(0, until).reduce((t, b) => {
      const v = b.data[i];
      return isNum(v) && Math.sign(v) === sign ? t + v : t;
    }, 0);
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
    if (s.stacked) s.categories.forEach((_, i) => values.push(sum(i, 1), sum(i, -1)));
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
              ? [textWidth(c.fmt(sum(i, 1)), SIZE, F)]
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
    const room = ((c.w - m.l - m.r) / Math.max(1, n)) * (bars.length > 1 ? 0.72 / bars.length : 0.95);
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
