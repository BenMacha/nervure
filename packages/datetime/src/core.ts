// The picker: state, drawing and keyboard. Plain DOM, no dependency.
import {
  PERIODS,
  addDays,
  addMonths,
  compare,
  dateText,
  isoWeek,
  monthGrid,
  parseDate,
  period,
  quarterOf,
  same,
  startOfWeek,
  weekday,
  type PeriodName,
  type PlainDate,
  type PlainTime,
} from './calendar.ts';
import { digits, firstDayOf, isRtl, labelsFor, monthNames, uses12Hours, weekdayNames, type Labels } from './i18n.ts';
import {
  MIDNIGHT,
  comparedSpan,
  complete,
  emptyPick,
  granularityOf,
  innerMode,
  readValue,
  selectionOf,
  spanOf,
  writeValue,
  type Pick,
  type Shape,
} from './model.ts';
import { pickerCss } from './styles.ts';
import type {
  Comparison,
  CustomPeriod,
  Granularity,
  Mode,
  Picker,
  PickerOptions,
  PickerValue,
  Selection,
} from './types.ts';
import { instant, isZone, resolveZone, today, wallClock, zoneLabel } from './zone.ts';

export { pickerCss } from './styles.ts';
export { LANGUAGES, labelsFor } from './i18n.ts';
export { PERIODS, period } from './calendar.ts';
export { instant, localZone, offsetMinutes, wallClock } from './zone.ts';
export type { Labels } from './i18n.ts';
export type { PeriodName, PlainDate, PlainTime } from './calendar.ts';
export type * from './types.ts';

const STYLE_ID = 'nv-datetime-style';
const ready = new WeakSet<Document | ShadowRoot>();

/** Adds the stylesheet to a document or a shadow root, once. `createDatePicker` calls it for you. */
export function injectStyles(root: Document | ShadowRoot | undefined = globalThis.document): void {
  if (!root || ready.has(root)) return;
  const isDoc = (root as Node).nodeType === 9;
  const doc = isDoc ? (root as Document) : root.ownerDocument;
  if (!doc) return;
  ready.add(root);
  if (root.querySelector(`#${STYLE_ID}`)) return;
  const style = doc.createElement('style');
  style.id = STYLE_ID;
  style.textContent = pickerCss;
  (isDoc ? ((root as Document).head ?? (root as Document).documentElement) : root).append(style);
}

type View = 'days' | 'months' | 'quarters' | 'years';
type Attrs = Record<string, string | number | boolean | null | undefined>;

const baseView = (mode: Mode): View =>
  mode === 'month' ? 'months' : mode === 'quarter' ? 'quarters' : mode === 'year' ? 'years' : 'days';

/** Every setting, with its default worked out. */
interface Config {
  shape: Shape;
  labels: Labels;
  rtl: boolean;
  firstDay: number;
  min: PlainDate | null;
  max: PlainDate | null;
  months: number;
  weekNumbers: boolean;
  presets: readonly (PeriodName | CustomPeriod)[];
  inline: boolean;
  autoClose: boolean;
  /** The period block: tabs, and a value that is always a first and a last day. */
  period: boolean;
  granularities: readonly Granularity[];
  hour12: boolean;
  minuteStep: number;
  zones: readonly string[];
}

const GRANULARITIES: readonly Granularity[] = ['day', 'week', 'month', 'quarter', 'year', 'custom'];
// The tab a ready-made period belongs to; the others are free ranges
const PERIOD_TAB: Partial<Record<PeriodName, Granularity>> = {
  today: 'day',
  yesterday: 'day',
  thisWeek: 'week',
  lastWeek: 'week',
  thisMonth: 'month',
  lastMonth: 'month',
  thisQuarter: 'quarter',
  lastQuarter: 'quarter',
  thisYear: 'year',
  lastYear: 'year',
};

/** `true` lets the reader choose and starts on last year; `false` or nothing compares with nothing. */
const comparisonOf = (compare: PickerOptions['compare']): Comparison =>
  compare === true ? 'previousYear' : typeof compare === 'string' ? compare : 'none';

function configure(options: PickerOptions, doc: Document, attached: boolean, granularity: Granularity): Config {
  const period = options.mode === 'period';
  const mode: Mode = period ? innerMode(granularity) : (options.mode ?? 'date');
  const tabs = (options.granularities ?? GRANULARITIES).filter((g) => GRANULARITIES.includes(g));
  const presets = options.presets ?? period;
  // An empty lang attribute counts as no language at all
  const locale = [options.locale, doc.documentElement.lang, globalThis.navigator?.language].find(Boolean) ?? 'en';
  const time = !period && (mode === 'time' || (!!options.time && (mode === 'date' || mode === 'range')));
  const zone = resolveZone(options.zone);
  const hour12 = options.hour12 ?? uses12Hours(locale);
  return {
    shape: { mode, time, seconds: !!options.seconds, zone: isZone(zone) ? zone : 'UTC', locale, hour12 },
    labels: labelsFor(locale, options.labels),
    rtl: isRtl(locale),
    // ISO weeks start on Monday: the week mode shows them as they are counted
    firstDay: mode === 'week' ? 0 : (((options.firstDay ?? firstDayOf(locale)) % 7) + 7) % 7,
    min: options.min ? parseDate(options.min) : null,
    max: options.max ? parseDate(options.max) : null,
    months: Math.min(3, Math.max(1, options.months ?? (mode === 'range' ? 2 : 1))),
    weekNumbers: options.weekNumbers ?? mode === 'week',
    presets: (mode !== 'range' && !period) || !presets ? [] : presets === true ? PERIODS : presets,
    inline: options.inline ?? !attached,
    autoClose: options.autoClose ?? (!time && !period),
    period,
    granularities: tabs.length ? tabs : GRANULARITIES,
    hour12,
    minuteStep: Math.max(1, Math.floor(options.minuteStep ?? 1)),
    zones: (options.zones ?? []).map(resolveZone).filter(isZone),
  };
}

/**
 * Makes a picker. On a text field, the panel opens under it; on any other element, the calendar is drawn inside it.
 * `target` is an element or a CSS selector.
 */
export function createDatePicker(target: HTMLElement | string, options: PickerOptions = {}): Picker {
  const host = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
  if (!host) throw new Error(`@nervure/datetime: no element for ${typeof target === 'string' ? target : 'the target'}`);
  const doc = host.ownerDocument;
  const root = host.getRootNode() as Document | ShadowRoot;
  const field = host instanceof doc.defaultView!.HTMLInputElement ? host : null;
  injectStyles(root.nodeType === 9 || root.nodeType === 11 ? root : doc);

  let opts: PickerOptions = { ...options };
  let gran: Granularity = 'month';
  let comparison: Comparison = comparisonOf(opts.compare);
  let cfg = configure(opts, doc, !!field, gran);

  /** Reads a value. In the period mode it also chooses the tab: the one that fits the two days, else the one asked for. */
  function load(value: PickerValue | Date | undefined): Pick {
    if (opts.mode !== 'period') return readValue(value, cfg.shape);
    const tabs = cfg.granularities;
    const fallback = tabs.includes('custom') ? 'custom' : tabs[0];
    const range = readValue(value, { ...cfg.shape, mode: 'range', time: false });
    const [first, last] = range.dates;
    if (first && last) {
      const fit = granularityOf(first, last);
      gran = tabs.includes(fit) ? fit : fallback;
    } else
      gran =
        opts.granularity && tabs.includes(opts.granularity)
          ? opts.granularity
          : tabs.includes('month')
            ? 'month'
            : tabs[0];
    cfg = configure(opts, doc, !!field, gran);
    if (!first || !last) return emptyPick();
    return gran === 'custom' ? range : { dates: [first], times: [MIDNIGHT, MIDNIGHT] };
  }

  let pick: Pick = load(opts.value);
  let view: View = baseView(cfg.shape.mode);
  let cursor: PlainDate = pick.dates[0] ?? today(cfg.shape.zone);
  let shown: PlainDate = { ...cursor, d: 1 };
  let hover: PlainDate | null = null;
  let isOpen = false;
  let hidden: HTMLInputElement | null = null;

  const panel = doc.createElement('div');
  panel.className = 'nv-dt';

  const el = <K extends keyof HTMLElementTagNameMap>(
    tag: K,
    attrs: Attrs = {},
    ...children: (Node | string)[]
  ): HTMLElementTagNameMap[K] => {
    const node = doc.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
      if (value === null || value === undefined) continue;
      // ARIA states are written out: aria-selected="false" is not the same as no attribute
      if (key.startsWith('aria-')) node.setAttribute(key, String(value));
      else if (value === false) continue;
      else if (key === 'class') node.className = String(value);
      else node.setAttribute(key, value === true ? '' : String(value));
    }
    node.append(...children);
    return node;
  };

  // ── Rules ──────────────────────────────────────────────────────────────────────────────────────────────────────

  const num = (n: number, minimum = 1): string => digits(n, cfg.shape.locale, minimum);
  const now = (): PlainDate => today(cfg.shape.zone);

  function disabled(date: PlainDate): boolean {
    if ((cfg.min && compare(date, cfg.min) < 0) || (cfg.max && compare(date, cfg.max) > 0)) return true;
    const rule = opts.disable;
    if (!rule) return false;
    const text = dateText(date);
    return typeof rule === 'function' ? rule(text, weekday(date)) : rule.includes(text);
  }

  /** A month, a quarter or a year cannot be picked when all of it is outside the limits. */
  function spanDisabled(first: PlainDate, last: PlainDate): boolean {
    if (cfg.max && compare(first, cfg.max) > 0) return true;
    return !!cfg.min && compare(last, cfg.min) < 0;
  }

  function selection(): Selection {
    const base = selectionOf(pick, cfg.shape, cfg.labels, opts.format);
    if (!cfg.period) return base;
    const span = spanOf(pick, cfg.shape.mode);
    const other = span ? comparedSpan(span[0], span[1], comparison) : null;
    const at = (d: PlainDate): Date => new Date(instant(d, MIDNIGHT, cfg.shape.zone));
    return {
      ...base,
      mode: 'period',
      value: span ? { start: dateText(span[0]), end: dateText(span[1]) } : null,
      granularity: gran,
      compare: other
        ? {
            with: comparison,
            start: at(other[0]),
            end: at(addDays(other[1], 1)),
            value: { start: dateText(other[0]), end: dateText(other[1]) },
          }
        : null,
    };
  }

  /** Period mode: goes to a tab and keeps what was picked, as the period of that kind that holds its first day. */
  function switchTo(
    next: Granularity,
    span: [PlainDate, PlainDate] | null = spanOf(pick, cfg.shape.mode),
    fromReader = true,
  ): void {
    gran = cfg.granularities.includes(next)
      ? next
      : cfg.granularities.includes('custom')
        ? 'custom'
        : cfg.granularities[0];
    cfg = configure(opts, doc, !!field, gran);
    pick = !span
      ? emptyPick()
      : gran === 'custom'
        ? { dates: [span[0], span[1]], times: [MIDNIGHT, MIDNIGHT] }
        : { dates: [span[0]], times: [MIDNIGHT, MIDNIGHT] };
    hover = null;
    cursor = pick.dates[0] ?? now();
    shown = { ...cursor, d: 1 };
    view = baseView(cfg.shape.mode);
    draw(true);
    place();
    publish(fromReader && !!span);
  }

  function publish(fromReader: boolean): void {
    const s = selection();
    if (field) {
      field.value = s.text;
      if (hidden)
        hidden.value = s.value === null ? '' : typeof s.value === 'string' ? s.value : JSON.stringify(s.value);
    }
    if (fromReader) {
      opts.onChange?.(s);
      host!.dispatchEvent(new CustomEvent('nv-change', { detail: s, bubbles: true, composed: true }));
    }
  }

  // ── Picking ────────────────────────────────────────────────────────────────────────────────────────────────────

  function done(): void {
    publish(true);
    if (cfg.autoClose && complete(pick, cfg.shape.mode) && cfg.shape.mode !== 'multiple') close();
  }

  function choose(date: PlainDate): void {
    if (disabled(date)) return;
    cursor = date;
    const { mode } = cfg.shape;
    if (mode === 'multiple') {
      const at = pick.dates.findIndex((d) => same(d, date));
      if (at >= 0) pick.dates.splice(at, 1);
      else pick.dates = [...pick.dates, date].sort(compare);
    } else if (mode === 'range') {
      const [first, last] = pick.dates;
      if (!first || last) pick.dates = [date];
      else pick.dates = compare(date, first) < 0 ? [date, first] : [first, date];
      hover = null;
    } else pick.dates = [date];
    draw();
    if (mode !== 'range' || pick.dates.length === 2) done();
    else publish(false);
  }

  function chooseSpan(date: PlainDate): void {
    cursor = date;
    shown = { ...date, d: 1 };
    if (view === baseView(cfg.shape.mode)) {
      pick.dates = [date];
      draw();
      done();
      return;
    }
    // A month or a year picked on the way: back to the view of the mode
    view = baseView(cfg.shape.mode);
    draw();
  }

  function choosePeriod(item: PeriodName | CustomPeriod): void {
    let first: PlainDate | null;
    let last: PlainDate | null;
    if (typeof item === 'string') [first, last] = period(item, now(), cfg.firstDay);
    else {
      const [a, b] = item.range(dateText(now()));
      first = parseDate(a);
      last = parseDate(b);
    }
    if (!first || !last) return;
    if (cfg.period) {
      switchTo(typeof item === 'string' ? (PERIOD_TAB[item] ?? 'custom') : 'custom', [first, last], false);
      done();
      return;
    }
    pick.dates = [first, last];
    pick.times = [MIDNIGHT, cfg.shape.time ? { h: 23, mi: 59, s: 59 } : MIDNIGHT];
    cursor = first;
    shown = { ...first, d: 1 };
    draw();
    done();
  }

  function setTime(index: 0 | 1, change: Partial<PlainTime>): void {
    const next = { ...pick.times[index], ...change };
    pick.times = index === 0 ? [next, pick.times[1]] : [pick.times[0], next];
    if (cfg.shape.mode === 'time' && !pick.dates.length) pick.dates = [{ y: 1970, m: 1, d: 1 }];
    if (!pick.dates.length && cfg.shape.mode === 'date') pick.dates = [now()];
    publish(true);
  }

  // ── Drawing ────────────────────────────────────────────────────────────────────────────────────────────────────

  function move(to: PlainDate): void {
    cursor = to;
    const first = shown;
    const last = addMonths(shown, cfg.months - 1);
    if (to.y * 12 + to.m < first.y * 12 + first.m) shown = { y: to.y, m: to.m, d: 1 };
    else if (to.y * 12 + to.m > last.y * 12 + last.m) shown = addMonths({ y: to.y, m: to.m, d: 1 }, 1 - cfg.months);
    draw(true);
  }

  function page(months: number): void {
    shown = addMonths(shown, months);
    cursor = addMonths(cursor, months);
    draw();
  }

  /** Marks the days of the pick and of the range under the pointer, without drawing the panel again. */
  function paint(): void {
    const [first, last] = pick.dates;
    const { mode } = cfg.shape;
    const end = mode === 'range' ? (last ?? hover) : null;
    const [a, b] = first && end ? (compare(first, end) <= 0 ? [first, end] : [end, first]) : [first ?? null, null];
    const week = mode === 'week' && first ? startOfWeek(first, 0) : null;
    for (const cell of panel.querySelectorAll<HTMLButtonElement>('.nv-dt-day')) {
      const date = parseDate(cell.dataset.date!)!;
      let on = false;
      let start = false;
      let finish = false;
      let inside = false;
      if (mode === 'multiple') on = pick.dates.some((d) => same(d, date));
      else if (week) {
        const offset = compare(date, week);
        inside = offset >= 0 && offset < 7;
        start = offset === 0;
        finish = offset === 6;
      } else if (mode === 'range' && a) {
        start = same(a, date);
        finish = !!b && same(b, date);
        inside = !!b && compare(date, a) >= 0 && compare(date, b) <= 0;
      } else on = same(first ?? null, date);
      cell.classList.toggle('is-on', on);
      cell.classList.toggle('is-start', start);
      cell.classList.toggle('is-end', finish);
      cell.classList.toggle('is-in', inside && !(start && finish));
      cell.setAttribute('aria-selected', String(on || start || finish || inside));
    }
  }

  function header(title: Node[], index: number, count: number, step: number, label: string): HTMLElement {
    const nav = (direction: -1 | 1, hide: boolean): HTMLButtonElement => {
      const button = el('button', {
        type: 'button',
        class: 'nv-dt-nav',
        'aria-label': `${direction < 0 ? cfg.labels.previous : cfg.labels.next}: ${label}`,
        'data-hide': hide,
      });
      const svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('aria-hidden', 'true');
      const path = doc.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', direction < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7');
      svg.append(path);
      button.append(svg);
      button.addEventListener('click', () => page(direction * step));
      return button;
    };
    return el(
      'div',
      { class: 'nv-dt-head' },
      nav(-1, index > 0),
      el('div', { class: 'nv-dt-title', 'aria-live': 'polite' }, ...title),
      nav(1, index < count - 1),
    );
  }

  function titleButton(text: string, to: View): HTMLButtonElement {
    const button = el('button', { type: 'button' }, text);
    button.addEventListener('click', () => {
      view = view === to ? baseView(cfg.shape.mode) : to;
      draw(true);
    });
    return button;
  }

  function daysView(): HTMLElement {
    const { locale } = cfg.shape;
    const names = monthNames(locale);
    const short = weekdayNames(locale, cfg.firstDay, 'short');
    const long = weekdayNames(locale, cfg.firstDay, 'long');
    const full = new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeZone: 'UTC' });
    const current = now();
    const wrap = el('div', { class: 'nv-dt-months' });
    for (let i = 0; i < cfg.months; i++) {
      const month = addMonths(shown, i);
      const grid = el('div', {
        class: 'nv-dt-grid',
        role: 'grid',
        'data-weeks': cfg.weekNumbers,
        'aria-label': `${names[month.m - 1]} ${month.y}`,
      });
      if (cfg.weekNumbers) grid.append(el('span', { class: 'nv-dt-dow', 'aria-hidden': 'true' }, cfg.labels.week));
      short.forEach((name, d) =>
        grid.append(el('span', { class: 'nv-dt-dow', role: 'columnheader', 'aria-label': long[d] }, name)),
      );
      monthGrid(month.y, month.m, cfg.firstDay).forEach((date, at) => {
        if (cfg.weekNumbers && at % 7 === 0)
          grid.append(
            el(
              'span',
              { class: 'nv-dt-wk', 'aria-hidden': 'true' },
              num(isoWeek(addDays(date, (3 - cfg.firstDay + 7) % 7)).week),
            ),
          );
        const out = date.m !== month.m;
        // With several months, a day of the next month is drawn once, in its own month
        if (out && cfg.months > 1) {
          grid.append(el('span', {}));
          return;
        }
        const cell = el(
          'button',
          {
            type: 'button',
            class: `nv-dt-day${out ? ' is-out' : ''}${same(date, current) ? ' is-today' : ''}`,
            'data-date': dateText(date),
            'aria-label': full.format(Date.UTC(date.y, date.m - 1, date.d, 12)),
            tabindex: same(date, cursor) ? 0 : -1,
            disabled: disabled(date),
          },
          num(date.d),
        );
        grid.append(cell);
      });
      wrap.append(
        el(
          'div',
          { class: 'nv-dt-month' },
          header(
            [titleButton(names[month.m - 1], 'months'), titleButton(num(month.y), 'years')],
            i,
            cfg.months,
            1,
            names[month.m - 1],
          ),
          grid,
        ),
      );
    }
    return wrap;
  }

  function cellsView(): HTMLElement {
    const { locale, mode } = cfg.shape;
    const [chosen] = pick.dates;
    const current = now();
    const cells = el('div', { class: 'nv-dt-cells', 'data-view': view, role: 'grid' });
    const add = (date: PlainDate, last: PlainDate, text: string, on: boolean, isNow: boolean, sub?: string): void => {
      const cell = el(
        'button',
        {
          type: 'button',
          class: `nv-dt-cell${on ? ' is-on' : ''}${isNow ? ' is-now' : ''}`,
          'data-date': dateText(date),
          'aria-pressed': on,
          tabindex: sameSpan(date, cursor) ? 0 : -1,
          disabled: spanDisabled(date, last),
        },
        text,
      );
      if (sub) cell.append(el('small', {}, sub));
      cell.addEventListener('click', () => chooseSpan(date));
      cells.append(cell);
    };
    const sameSpan = (a: PlainDate, b: PlainDate): boolean =>
      view === 'years'
        ? a.y === b.y
        : view === 'quarters'
          ? a.y === b.y && quarterOf(a.m) === quarterOf(b.m)
          : a.y === b.y && a.m === b.m;
    const picked = (date: PlainDate): boolean => !!chosen && view === baseView(mode) && sameSpan(date, chosen);
    let title: Node[];
    let step = 12;
    if (view === 'years') {
      const first = Math.floor(shown.y / 12) * 12;
      for (let y = first; y < first + 12; y++)
        add({ y, m: 1, d: 1 }, { y, m: 12, d: 31 }, num(y), picked({ y, m: 1, d: 1 }), y === current.y);
      title = [el('span', {}, `${num(first)} – ${num(first + 11)}`)];
      step = 144;
    } else if (view === 'quarters') {
      const short = monthNames(locale, 'short');
      for (let q = 0; q < 4; q++) {
        const date = { y: shown.y, m: q * 3 + 1, d: 1 };
        const last = addDays(addMonths(date, 3), -1);
        add(
          date,
          last,
          `${cfg.labels.quarter}${num(q + 1)}`,
          picked(date),
          current.y === date.y && quarterOf(current.m) === q + 1,
          `${short[q * 3]} – ${short[q * 3 + 2]}`,
        );
      }
      title = [titleButton(num(shown.y), 'years')];
    } else {
      monthNames(locale, 'short').forEach((name, i) => {
        const date = { y: shown.y, m: i + 1, d: 1 };
        add(date, addDays(addMonths(date, 1), -1), name, picked(date), current.y === date.y && current.m === i + 1);
      });
      title = [titleButton(num(shown.y), 'years')];
    }
    return el('div', { class: 'nv-dt-month' }, header(title, 0, 1, step, view), cells);
  }

  function timeField(index: 0 | 1, label: string): HTMLElement {
    const time = pick.times[index];
    const row = el('div', { class: 'nv-dt-time' }, el('span', {}, label));
    const input = (
      part: keyof PlainTime,
      value: number,
      min: number,
      max: number,
      step: number,
      name: string,
    ): HTMLInputElement => {
      const node = el('input', {
        type: 'number',
        inputmode: 'numeric',
        min,
        max,
        step,
        value: String(value).padStart(2, '0'),
        'aria-label': `${label} ${name}`,
      });
      node.addEventListener('change', () => {
        let n = Math.min(max, Math.max(min, Math.round(Number(node.value) || 0)));
        if (part === 'h' && cfg.hour12) n = (n % 12) + (pick.times[index].h >= 12 ? 12 : 0);
        node.value = String(part === 'h' && cfg.hour12 ? n % 12 || 12 : n).padStart(2, '0');
        setTime(index, { [part]: n });
      });
      return node;
    };
    const unit = (type: 'hour' | 'minute' | 'second'): string => {
      try {
        return new Intl.DisplayNames(cfg.shape.locale, { type: 'dateTimeField' }).of(type) ?? type;
      } catch {
        return type;
      }
    };
    row.append(
      cfg.hour12 ? input('h', time.h % 12 || 12, 1, 12, 1, unit('hour')) : input('h', time.h, 0, 23, 1, unit('hour')),
    );
    row.append(el('span', { 'aria-hidden': 'true' }, ':'), input('mi', time.mi, 0, 59, cfg.minuteStep, unit('minute')));
    if (cfg.shape.seconds)
      row.append(el('span', { 'aria-hidden': 'true' }, ':'), input('s', time.s, 0, 59, 1, unit('second')));
    if (cfg.hour12) {
      const period12 = new Intl.DateTimeFormat(cfg.shape.locale, { hour: 'numeric', hour12: true, timeZone: 'UTC' });
      const word = (h: number): string =>
        period12.formatToParts(Date.UTC(2024, 0, 1, h)).find((p) => p.type === 'dayPeriod')?.value ??
        (h < 12 ? 'AM' : 'PM');
      const toggle = el('button', { type: 'button' }, word(time.h));
      toggle.addEventListener('click', () => {
        const h = (pick.times[index].h + 12) % 24;
        toggle.textContent = word(h);
        setTime(index, { h });
      });
      row.append(toggle);
    }
    return row;
  }

  function draw(keepFocus = false): void {
    const { mode, time, locale } = cfg.shape;
    const hadFocus = keepFocus || panel.contains(root.activeElement);
    panel.className = `nv-dt${field && !cfg.inline ? ' nv-dt-pop' : ''}${opts.orientation === 'vertical' ? ' nv-dt-vertical' : ''}${opts.class ? ` ${opts.class}` : ''}`;
    panel.dir = cfg.rtl ? 'rtl' : 'ltr';
    panel.lang = locale;
    panel.dataset.theme = opts.theme ?? 'auto';
    panel.dataset.mode = mode;
    if (opts.accent) panel.style.setProperty('--nv-dt-accent', opts.accent);
    else panel.style.removeProperty('--nv-dt-accent');
    if (field && !cfg.inline) {
      panel.setAttribute('role', 'dialog');
      panel.setAttribute('aria-label', field.getAttribute('aria-label') ?? field.placeholder ?? mode);
    }
    panel.replaceChildren();

    if (cfg.presets.length) {
      const list = el('div', { class: 'nv-dt-presets' });
      const value = JSON.stringify(cfg.period ? selection().value : writeValue(pick, { ...cfg.shape, time: false }));
      for (const item of cfg.presets) {
        const label = typeof item === 'string' ? cfg.labels.periods[item] : item.label;
        const range =
          typeof item === 'string' ? period(item, now(), cfg.firstDay).map(dateText) : item.range(dateText(now()));
        const button = el(
          'button',
          { type: 'button', 'aria-pressed': JSON.stringify({ start: range[0], end: range[1] }) === value },
          label,
        );
        button.addEventListener('click', () => choosePeriod(item));
        list.append(button);
      }
      panel.append(list);
    }

    const main = el('div', { class: 'nv-dt-main' });
    if (cfg.period && cfg.granularities.length > 1) {
      const names = new Intl.DisplayNames(locale, { type: 'dateTimeField' });
      const field: Record<Granularity, string> = {
        day: 'day',
        week: 'weekOfYear',
        month: 'month',
        quarter: 'quarter',
        year: 'year',
        custom: '',
      };
      const tabs = el('div', { class: 'nv-dt-tabs', role: 'tablist' });
      for (const g of cfg.granularities) {
        const tab = el(
          'button',
          { type: 'button', role: 'tab', 'aria-selected': g === gran, 'data-granularity': g },
          g === 'custom' ? cfg.labels.custom : (names.of(field[g]) ?? g),
        );
        tab.addEventListener('click', () => switchTo(g));
        tabs.append(tab);
      }
      main.append(tabs);
    }
    if (mode !== 'time') main.append(view === 'days' ? daysView() : cellsView());
    if (time) {
      const times = el('div', { class: 'nv-dt-times' });
      if (mode === 'range') times.append(timeField(0, cfg.labels.from), timeField(1, cfg.labels.to));
      else times.append(timeField(0, cfg.labels.time));
      main.append(times);
    }
    if (cfg.zones.length || (time && cfg.shape.zone !== resolveZone('local'))) {
      const at = Date.now();
      const row = el('label', { class: 'nv-dt-zone' }, el('span', {}, cfg.labels.zone));
      if (cfg.zones.length) {
        const select = el('select', {});
        for (const zone of new Set([cfg.shape.zone, ...cfg.zones]))
          select.append(
            el(
              'option',
              { value: zone, selected: zone === cfg.shape.zone },
              `${zone.replace(/_/g, ' ')} (${zoneLabel(at, zone, locale)})`,
            ),
          );
        select.addEventListener('change', () => api.update({ zone: select.value }));
        row.append(select);
      } else
        row.append(el('span', {}, `${cfg.shape.zone.replace(/_/g, ' ')} (${zoneLabel(at, cfg.shape.zone, locale)})`));
      main.append(row);
    }

    if (cfg.period && opts.compare === true) {
      const row = el('label', { class: 'nv-dt-zone nv-dt-compare' }, el('span', {}, cfg.labels.compareTo));
      const select = el('select', {});
      for (const [value, label] of [
        ['previousYear', cfg.labels.previousYear],
        ['previousPeriod', cfg.labels.previousPeriod],
        ['none', cfg.labels.none],
      ] as const)
        select.append(el('option', { value, selected: value === comparison }, label));
      select.addEventListener('change', () => {
        comparison = select.value as Comparison;
        publish(complete(pick, cfg.shape.mode));
      });
      row.append(select);
      main.append(row);
    }

    const foot = el('div', { class: 'nv-dt-foot' });
    const left = el('div', {});
    const right = el('div', {});
    const action = (text: string, run: () => void, cls = ''): HTMLButtonElement => {
      const button = el('button', { type: 'button', class: cls }, text);
      button.addEventListener('click', run);
      return button;
    };
    left.append(
      action(time ? cfg.labels.now : cfg.labels.today, () => {
        const current = now();
        if (time) {
          const w = wallClock(Date.now(), cfg.shape.zone);
          pick.times = [{ h: w.h, mi: w.mi, s: cfg.shape.seconds ? w.s : 0 }, pick.times[1]];
        }
        view = baseView(mode);
        shown = { ...current, d: 1 };
        if (mode === 'range' || mode === 'multiple') {
          cursor = current;
          draw(true);
        } else if (mode === 'time') {
          pick.dates = [{ y: 1970, m: 1, d: 1 }];
          draw(true);
          done();
        } else if (view === 'days') choose(current);
        else chooseSpan(current);
      }),
    );
    right.append(
      action(cfg.labels.clear, () => {
        pick = emptyPick();
        hover = null;
        draw(true);
        publish(true);
      }),
    );
    if (field && !cfg.inline && !cfg.autoClose) right.append(action(cfg.labels.apply, close, 'nv-dt-apply'));
    foot.append(left, right);
    main.append(foot);
    panel.append(main);
    paint();
    if (hadFocus) panel.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
  }

  // ── Pointer and keyboard ───────────────────────────────────────────────────────────────────────────────────────

  panel.addEventListener('click', (event) => {
    const cell = (event.target as Element).closest<HTMLElement>('.nv-dt-day');
    if (cell && !(cell as HTMLButtonElement).disabled) choose(parseDate(cell.dataset.date!)!);
  });
  panel.addEventListener('pointerover', (event) => {
    if (cfg.shape.mode !== 'range' || pick.dates.length !== 1) return;
    const cell = (event.target as Element).closest<HTMLElement>('.nv-dt-day');
    const next = cell ? parseDate(cell.dataset.date!) : null;
    if (!same(next, hover) && (next || hover)) {
      hover = next;
      paint();
    }
  });
  panel.addEventListener('keydown', (event) => {
    const target = event.target as HTMLElement;
    if (event.key === 'Escape' && field && !cfg.inline) {
      event.preventDefault();
      close();
      field.focus();
      return;
    }
    const isDay = target.classList.contains('nv-dt-day');
    if (!isDay && !target.classList.contains('nv-dt-cell')) return;
    const side = cfg.rtl ? -1 : 1;
    let to: PlainDate | null = null;
    if (isDay) {
      const days: Record<string, number> = { ArrowLeft: -side, ArrowRight: side, ArrowUp: -7, ArrowDown: 7 };
      if (event.key in days) to = addDays(cursor, days[event.key]);
      else if (event.key === 'Home') to = startOfWeek(cursor, cfg.firstDay);
      else if (event.key === 'End') to = addDays(startOfWeek(cursor, cfg.firstDay), 6);
      else if (event.key === 'PageUp') to = addMonths(cursor, event.shiftKey ? -12 : -1);
      else if (event.key === 'PageDown') to = addMonths(cursor, event.shiftKey ? 12 : 1);
      if (to && cfg.shape.mode === 'range' && pick.dates.length === 1) hover = to;
    } else {
      const unit = view === 'years' ? 12 : view === 'quarters' ? 3 : 1;
      const columns = view === 'quarters' ? 2 : 3;
      const cells: Record<string, number> = {
        ArrowLeft: -side,
        ArrowRight: side,
        ArrowUp: -columns,
        ArrowDown: columns,
        PageUp: -12 / unit,
        PageDown: 12 / unit,
      };
      if (event.key in cells) {
        to = addMonths({ ...cursor, d: 1 }, cells[event.key] * unit);
        shown = view === 'years' ? { y: to.y, m: 1, d: 1 } : { y: to.y, m: shown.m, d: 1 };
      }
    }
    if (!to) return;
    event.preventDefault();
    if (isDay) move(to);
    else {
      cursor = to;
      draw(true);
    }
  });

  // ── The field and its panel ────────────────────────────────────────────────────────────────────────────────────

  function place(): void {
    if (!field || cfg.inline || !isOpen) return;
    const view0 = doc.defaultView!;
    const box = field.getBoundingClientRect();
    const height = panel.offsetHeight;
    const width = panel.offsetWidth;
    const below = view0.innerHeight - box.bottom;
    const top = below < height + 8 && box.top > below ? box.top - height - 4 : box.bottom + 4;
    const left = cfg.rtl ? box.right - width : box.left;
    panel.style.top = `${Math.max(4, top) + view0.scrollY}px`;
    panel.style.left = `${Math.max(4, Math.min(left, view0.innerWidth - width - 4)) + view0.scrollX}px`;
  }

  function open(): void {
    if (isOpen || cfg.inline) return;
    isOpen = true;
    cursor = pick.dates[0] ?? now();
    shown = { ...cursor, d: 1 };
    view = baseView(cfg.shape.mode);
    panel.hidden = false;
    draw();
    place();
    field?.setAttribute('aria-expanded', 'true');
    opts.onOpen?.();
  }

  function close(): void {
    if (!isOpen || cfg.inline) return;
    isOpen = false;
    hover = null;
    if (cfg.shape.mode === 'range' && pick.dates.length === 1) {
      pick = emptyPick();
      publish(false);
    }
    panel.hidden = true;
    field?.setAttribute('aria-expanded', 'false');
    opts.onClose?.();
  }

  const outside = (event: Event): void => {
    const path = event.composedPath();
    if (isOpen && !path.includes(panel) && !path.includes(host)) close();
  };
  const onFieldKey = (event: KeyboardEvent): void => {
    if (event.key === 'ArrowDown' || (event.key === 'Enter' && !isOpen)) {
      event.preventDefault();
      open();
      panel.querySelector<HTMLElement>('[tabindex="0"], input, button')?.focus();
    } else if (event.key === 'Escape') close();
  };
  const onFieldChange = (): void => {
    // A date typed by hand: ISO text, or the form of the mode (2026-W49, 2026-Q4, 14:30)
    const typed = readValue(field!.value, cfg.shape);
    if (typed.dates.length && !typed.dates.some(disabled)) {
      pick = typed;
      cursor = pick.dates[0]!;
      shown = { ...cursor, d: 1 };
      if (isOpen) draw();
      publish(true);
    } else publish(false);
  };
  const replace = (): void => place();

  function mount(): void {
    if (field && !cfg.inline) {
      panel.hidden = true;
      (root.nodeType === 11 ? (root as ShadowRoot) : doc.body).append(panel);
      field.setAttribute('autocomplete', 'off');
      field.setAttribute('aria-haspopup', 'dialog');
      field.setAttribute('aria-expanded', 'false');
      if (opts.placeholder) field.placeholder = opts.placeholder;
      if (field.name && !hidden) {
        // The form receives the ISO value; the field keeps the text the reader sees
        hidden = el('input', { type: 'hidden', name: field.name });
        field.removeAttribute('name');
        field.after(hidden);
      }
      field.addEventListener('focus', open);
      field.addEventListener('click', open);
      field.addEventListener('keydown', onFieldKey);
      field.addEventListener('change', onFieldChange);
      doc.addEventListener('pointerdown', outside, true);
      doc.defaultView!.addEventListener('resize', replace);
      doc.defaultView!.addEventListener('scroll', replace, true);
    } else {
      if (field) field.after(panel);
      else host!.append(panel);
      draw();
    }
    publish(false);
  }

  const api: Picker = {
    element: panel,
    getValue: (): PickerValue => (cfg.period ? selection().value : writeValue(pick, cfg.shape)),
    getSelection: selection,
    setValue(value) {
      pick = load(value);
      view = baseView(cfg.shape.mode);
      cursor = pick.dates[0] ?? now();
      shown = { ...cursor, d: 1 };
      if (isOpen || cfg.inline) draw();
      publish(false);
    },
    update(next) {
      const before = cfg.shape;
      const sameMode = (opts.mode ?? 'date') === (next.mode ?? opts.mode ?? 'date');
      const current = cfg.period ? selection().value : writeValue(pick, before);
      const value = 'value' in next ? next.value : sameMode ? current : null;
      opts = { ...opts, ...next };
      if ('compare' in next) comparison = comparisonOf(opts.compare);
      cfg = configure(opts, doc, !!field, gran);
      // A value with its hour carries its offset: read in a new zone, it stays the same instant (Paris 14:30 is Tokyo 22:30)
      pick = load(value);
      cursor = pick.dates[0] ?? now();
      shown = { ...cursor, d: 1 };
      view = baseView(cfg.shape.mode);
      if (isOpen || cfg.inline) draw();
      place();
      publish(false);
    },
    open,
    close,
    toggle: () => (isOpen ? close() : open()),
    destroy() {
      panel.remove();
      if (field) {
        field.removeEventListener('focus', open);
        field.removeEventListener('click', open);
        field.removeEventListener('keydown', onFieldKey);
        field.removeEventListener('change', onFieldChange);
        if (hidden) {
          field.name = hidden.name;
          hidden.remove();
          hidden = null;
        }
      }
      doc.removeEventListener('pointerdown', outside, true);
      doc.defaultView?.removeEventListener('resize', replace);
      doc.defaultView?.removeEventListener('scroll', replace, true);
    },
  };

  mount();
  return api;
}
