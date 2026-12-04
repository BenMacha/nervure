import { createDatePicker } from './core.ts';
import type { Comparison, Granularity, Mode, Picker, PickerOptions, PickerValue, Selection } from './types.ts';

const ATTRS = [
  'mode',
  'value',
  'zone',
  'zones',
  'locale',
  'min',
  'max',
  'months',
  'time',
  'seconds',
  'minute-step',
  'hour12',
  'first-day',
  'week-numbers',
  'presets',
  'granularity',
  'granularities',
  'compare',
  'orientation',
  'inline',
  'placeholder',
  'accent',
  'theme',
  'name',
  'disabled',
] as const;

// On the server there is no HTMLElement: the class is defined but never registered.
const Base: typeof HTMLElement =
  typeof HTMLElement === 'undefined' ? (Object as unknown as typeof HTMLElement) : HTMLElement;

/**
 * `<nv-datetime mode="range" presets locale="fr" zone="Europe/Paris" name="period">`.
 * Draws a text field with its panel, or the calendar itself with `inline`. Light DOM: the CSS of the page applies.
 * `change` fires with the selection in `event.detail`; `value` reads and sets the ISO value.
 */
export class NvDateTime extends Base {
  static readonly observedAttributes = ATTRS;
  private picker: Picker | null = null;
  private extra: PickerOptions = {};

  connectedCallback(): void {
    this.render();
  }

  disconnectedCallback(): void {
    this.picker?.destroy();
    this.picker = null;
  }

  attributeChangedCallback(name: string, before: string | null, after: string | null): void {
    if (!this.isConnected || before === after) return;
    if (name === 'value') this.picker?.setValue(this.parse(after));
    else if (name === 'inline' || name === 'name' || name === 'disabled') this.render();
    else this.picker?.update(this.read());
  }

  /** The ISO value: a text, a list (`multiple`) or `{ start, end }` (`range`). */
  get value(): PickerValue {
    return this.picker?.getValue() ?? null;
  }

  set value(value: PickerValue | Date) {
    this.picker?.setValue(value);
  }

  /** The value, its two instants, its zone and its text. */
  get selection(): Selection | null {
    return this.picker?.getSelection() ?? null;
  }

  /** Options an attribute cannot carry: `disable` as a function, `format`, `labels`, your own periods. */
  set options(options: PickerOptions) {
    this.extra = options;
    this.picker?.update({ ...this.read(), ...options });
  }

  open(): void {
    this.picker?.open();
  }

  close(): void {
    this.picker?.close();
  }

  private parse(text: string | null): PickerValue {
    if (!text) return null;
    const t = text.trim();
    if (t.startsWith('{') || t.startsWith('[')) {
      try {
        return JSON.parse(t) as PickerValue;
      } catch {
        return null;
      }
    }
    // "2026-01-01/2026-03-31" for a range, "2026-01-01,2026-01-05" for several days
    if (t.includes('/')) {
      const [start, end] = t.split('/');
      return { start: start, end: end };
    }
    return t.includes(',') ? t.split(',').map((s) => s.trim()) : t;
  }

  private read(): PickerOptions {
    const get = (key: string): string | undefined => this.getAttribute(key) ?? undefined;
    const flag = (key: string): boolean | undefined =>
      this.hasAttribute(key) ? this.getAttribute(key) !== 'false' : undefined;
    const number = (key: string): number | undefined =>
      this.hasAttribute(key) ? Number(this.getAttribute(key)) : undefined;
    return {
      mode: get('mode') as Mode | undefined,
      zone: get('zone'),
      zones: get('zones')
        ?.split(',')
        .map((z) => z.trim())
        .filter(Boolean),
      locale: get('locale'),
      min: get('min'),
      max: get('max'),
      months: number('months'),
      time: flag('time'),
      seconds: flag('seconds'),
      minuteStep: number('minute-step'),
      hour12: flag('hour12'),
      firstDay: number('first-day'),
      weekNumbers: flag('week-numbers'),
      presets: flag('presets'),
      granularity: get('granularity') as Granularity | undefined,
      granularities: get('granularities')
        ?.split(',')
        .map((g) => g.trim() as Granularity)
        .filter(Boolean),
      // compare, compare="true": the reader chooses; compare="previousPeriod": fixed
      compare: !this.hasAttribute('compare')
        ? undefined
        : ['', 'true'].includes(get('compare') ?? '')
          ? true
          : (get('compare') as Comparison),
      orientation: get('orientation') as PickerOptions['orientation'],
      inline: flag('inline'),
      placeholder: get('placeholder'),
      accent: get('accent'),
      theme: get('theme') as PickerOptions['theme'],
    };
  }

  private render(): void {
    const value = this.picker ? this.picker.getValue() : this.parse(this.getAttribute('value'));
    this.picker?.destroy();
    this.replaceChildren();
    const inline = this.hasAttribute('inline') && this.getAttribute('inline') !== 'false';
    let field: HTMLInputElement | null = null;
    if (!inline) {
      const input = this.ownerDocument.createElement('input');
      input.type = 'text';
      input.className = 'nv-datetime-field';
      const name = this.getAttribute('name');
      if (name) input.name = name;
      input.disabled = this.hasAttribute('disabled');
      const label = this.getAttribute('aria-label');
      if (label) input.setAttribute('aria-label', label);
      this.append(input);
      field = input;
    }
    this.picker = createDatePicker(field ?? this, {
      ...this.read(),
      ...this.extra,
      value,
      onChange: (selection) => {
        this.extra.onChange?.(selection);
        this.dispatchEvent(new CustomEvent('change', { detail: selection, bubbles: true }));
      },
    });
  }
}

/** Registers `<nv-datetime>` (or another tag name), once. */
export function defineDateTimeElement(tag = 'nv-datetime'): void {
  if (typeof customElements === 'undefined' || customElements.get(tag)) return;
  customElements.define(tag, tag === 'nv-datetime' ? NvDateTime : class extends NvDateTime {});
}

defineDateTimeElement();

declare global {
  interface HTMLElementTagNameMap {
    'nv-datetime': NvDateTime;
  }
}
