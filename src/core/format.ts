/** Currencies offered by the editor; any ISO 4217 code works. */
export const CURRENCIES = [
  'EUR',
  'USD',
  'GBP',
  'CHF',
  'CAD',
  'AUD',
  'JPY',
  'CNY',
  'INR',
  'BRL',
  'TRY',
  'TND',
  'DZD',
  'MAD',
  'LYD',
  'EGP',
  'SAR',
  'AED',
  'QAR',
  'KWD',
  'JOD',
  'LBP',
  'XOF',
  'XAF',
  'NGN',
  'ZAR',
  'KES',
  'RUB',
  'PLN',
  'SEK',
  'NOK',
  'DKK',
  'CZK',
  'HUF',
  'RON',
  'KRW',
  'IDR',
  'MXN',
  'ARS',
  'BTC',
] as const;
/** Letters for thousands, millions, billions and trillions. */
export const LETTERS = ['K', 'M', 'B', 'T'] as const;

export interface FormatOptions {
  /** ISO code: EUR, USD, TND… The symbol and its place follow the language. */
  currency?: (typeof CURRENCIES)[number] | (string & {});
  /** `true` writes 64 as 64 %; `ratio` writes 0.64 as 64 %. */
  percent?: boolean | 'ratio';
  /** Text after the figure: kg, km/h, °C, m². */
  unit?: string;
  prefix?: string;
  suffix?: string;
  /** Digits after the point: a number, or at least and at most. */
  decimals?: number | [number, number];
  /** Short figures from 1,000, or from the number given: 12K, 3.4M. */
  compact?: boolean | number;
  /** Letters of short figures; those of the language by default. */
  letters?: readonly string[];
  /** Writes + before positive figures. */
  sign?: boolean;
  /** Language of the figures, when it differs from the chart's. */
  locale?: string;
}
export type Format = ((value: number, series?: string) => string) | FormatOptions;

const NUMERIC = new Set(['integer', 'group', 'decimal', 'fraction']);

/** A function that writes figures. Not a number gives a dash. */
export function formatter(o: FormatOptions = {}, locale?: string): (value: number) => string {
  const language = o.locale ?? locale;
  const from = o.compact === true ? 1000 : typeof o.compact === 'number' ? o.compact : Infinity;
  const digits = (value: number, short: boolean): Intl.NumberFormatOptions => {
    if (Array.isArray(o.decimals))
      return { minimumFractionDigits: o.decimals[0], maximumFractionDigits: o.decimals[1] };
    if (typeof o.decimals === 'number')
      return { minimumFractionDigits: short ? 0 : o.decimals, maximumFractionDigits: o.decimals };
    if (short) return { minimumFractionDigits: 0, maximumFractionDigits: 1 };
    return o.currency && !Number.isInteger(value) ? {} : { minimumFractionDigits: 0, maximumFractionDigits: 2 };
  };
  const base: Intl.NumberFormatOptions = {
    ...(o.currency
      ? { style: 'currency', currency: o.currency, currencyDisplay: 'narrowSymbol' }
      : o.percent
        ? { style: 'percent' }
        : {}),
    ...(o.sign ? { signDisplay: 'exceptZero' } : {}),
  };
  const cache = new Map<string, Intl.NumberFormat>();
  const intl = (extra: Intl.NumberFormatOptions): Intl.NumberFormat => {
    const key = JSON.stringify(extra);
    const known = cache.get(key) ?? new Intl.NumberFormat(language, { ...base, ...extra });
    cache.set(key, known);
    return known;
  };
  const around = (text: string): string => `${o.prefix ?? ''}${text}${o.unit ? ` ${o.unit}` : ''}${o.suffix ?? ''}`;

  return (value) => {
    if (!Number.isFinite(value)) return '–';
    const v = o.percent === true ? value / 100 : value;
    const short = Math.abs(value) >= from;
    if (!short) return around(intl(digits(value, false)).format(v));
    if (!o.letters) return around(intl({ ...digits(value, true), notation: 'compact' }).format(v));
    // 999,950 rounds to 1,000K: it is written 1M.
    const most = o.letters.length;
    let power = Math.min(most, Math.floor(Math.log10(Math.abs(v)) / 3));
    if (power < most && Math.abs(v) / 1000 ** power >= 999.95) power += 1;
    const parts = intl(digits(value, true)).formatToParts(v / 1000 ** power);
    const last = parts.map((p) => NUMERIC.has(p.type)).lastIndexOf(true);
    return around(
      parts.map((p, i) => (i === last && power > 0 ? `${p.value}${o.letters?.[power - 1] ?? ''}` : p.value)).join(''),
    );
  };
}

export const toFormatter = (f: Format | undefined, locale?: string): ((value: number, series?: string) => string) =>
  typeof f === 'function' ? f : formatter(f, locale);
