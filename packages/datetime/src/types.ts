import type { PeriodName } from './calendar.ts';
import type { Labels } from './i18n.ts';

/**
 * What the reader picks.
 * `date`: one day. `range`: a first and a last day. `multiple`: several days. `week`, `month`, `quarter`, `year`:
 * one whole period. `time`: a time of day. Add `time: true` to `date` or `range` to pick the hour too.
 * `period`: a block with tabs (day, week, month, quarter, year, free range) that always gives a first and a last day.
 */
export type Mode = 'date' | 'range' | 'multiple' | 'week' | 'month' | 'quarter' | 'year' | 'time' | 'period';

/** The tabs of the `period` mode: what kind of period the reader picks. `custom` is a free range. */
export type Granularity = 'day' | 'week' | 'month' | 'quarter' | 'year' | 'custom';

/** What a period is compared with. */
export type Comparison = 'none' | 'previousPeriod' | 'previousYear';

/**
 * A value, as ISO 8601 text.
 * `date`: `2026-12-04`, or `2026-12-04T14:30+01:00` with `time: true`. `range`: `{ start, end }`, both included.
 * `multiple`: a list of dates. `week`: `2026-W49`. `month`: `2026-12`. `quarter`: `2026-Q4`. `year`: `2026`. `time`: `14:30`.
 */
export type PickerValue = string | readonly string[] | { readonly start: string; readonly end: string } | null;

/** The pick, ready to use: its ISO value, its two instants and its text for the reader. */
export interface Selection {
  readonly mode: Mode;
  readonly value: PickerValue;
  /** First instant of the pick, in the zone. Null when nothing is picked, and for `time` and `multiple`. */
  readonly start: Date | null;
  /** The instant just after the pick (exclusive): filter with `start <= t && t < end`. With `time: true`, the picked instant itself. */
  readonly end: Date | null;
  /** IANA name of the zone the pick is read in. */
  readonly zone: string;
  /** The pick as the field shows it. */
  readonly text: string;
  /** `period` mode: the tab the pick was made in. */
  readonly granularity?: Granularity;
  /** `period` mode with `compare`: the period to compare with, its two instants and its first and last day. */
  readonly compare?: {
    readonly with: Comparison;
    readonly start: Date;
    readonly end: Date;
    readonly value: { readonly start: string; readonly end: string };
  } | null;
}

/** A ready-made period of your own. `range` gives the first and last day, from today's date in the zone. */
export interface CustomPeriod {
  readonly label: string;
  readonly range: (today: string) => readonly [start: string, end: string];
}

export interface PickerOptions {
  /** Default `date`. */
  mode?: Mode;
  /** Pick the hour too (`date` and `range`). Default false. */
  time?: boolean;
  /** Show seconds. Default false. */
  seconds?: boolean;
  /** Step of the minutes field. Default 1. */
  minuteStep?: number;
  /** 12-hour clock with AM and PM. Default: what the locale uses. */
  hour12?: boolean;
  value?: PickerValue | Date;
  /** `local` (default), `UTC`, or an IANA name such as `Europe/Paris`. */
  zone?: string;
  /** Zones the reader can switch between; shows a list in the panel. */
  zones?: readonly string[];
  /** BCP 47 tag: `fr`, `de-CH`, `ar-TN`. Default: the language of the page, then of the browser. */
  locale?: string;
  /** Replace words of the picker. */
  labels?: Partial<Omit<Labels, 'periods'>> & { periods?: Partial<Labels['periods']> };
  /** First day of the week, 0 Monday to 6 Sunday. Default: what the locale uses. */
  firstDay?: number;
  /** First day that can be picked, `2026-01-01`. */
  min?: string;
  /** Last day that can be picked. */
  max?: string;
  /** Days that cannot be picked: a list of dates, or a function of the date and its weekday (0 Monday to 6 Sunday). */
  disable?: readonly string[] | ((date: string, weekday: number) => boolean);
  /** Months shown side by side, 1 to 3. Default 1, and 2 for `range`. */
  months?: number;
  /** Show ISO week numbers. Default false, true for `week`. */
  weekNumbers?: boolean;
  /** Ready-made periods beside the calendar (`range`): true for the usual ones, or your list. */
  presets?: boolean | readonly (PeriodName | CustomPeriod)[];
  /** `period` mode: the tabs to show, in order. Default: all six. */
  granularities?: readonly Granularity[];
  /** `period` mode: the tab to start on. Default: the one that fits the value, else `month`. */
  granularity?: Granularity;
  /** `period` mode: compare with the previous period or the same period last year. `true` lets the reader choose. */
  compare?: boolean | Comparison;
  /** `horizontal` (default): periods beside the calendar, months side by side. `vertical`: periods above, months stacked. */
  orientation?: 'horizontal' | 'vertical';
  /** Always open, in the page, instead of a panel under the field. Default: true when the target is not a field. */
  inline?: boolean;
  /** Close the panel when the pick is complete. Default true, false with `time`. */
  autoClose?: boolean;
  placeholder?: string;
  /** Accent colour (CSS). Sets `--nv-dt-accent` on the panel. */
  accent?: string;
  /** `auto` (default) follows the page or the system. */
  theme?: 'light' | 'dark' | 'auto';
  /** How the field writes the pick: Intl options, or your function. */
  format?: Intl.DateTimeFormatOptions | ((selection: Selection) => string);
  /** Extra classes on the panel. */
  class?: string;
  onChange?: (selection: Selection) => void;
  onOpen?: () => void;
  onClose?: () => void;
}

export interface Picker {
  /** The panel. */
  readonly element: HTMLElement;
  getValue(): PickerValue;
  getSelection(): Selection;
  /** Sets the pick without calling `onChange`. */
  setValue(value: PickerValue | Date): void;
  /** Changes options and draws again: language, zone, mode, limits, colours. */
  update(options: PickerOptions): void;
  open(): void;
  close(): void;
  toggle(): void;
  /** Removes the panel and its listeners. */
  destroy(): void;
}
