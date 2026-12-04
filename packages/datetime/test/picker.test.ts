import { afterEach, describe, expect, it, vi } from 'vitest';
import { createDatePicker } from '../src/core.ts';
import '../src/element.ts';
import type { Picker, Selection } from '../src/types.ts';

let picker: Picker | null = null;
afterEach(() => {
  picker?.destroy();
  picker = null;
  document.body.replaceChildren();
});

const box = (): HTMLElement => document.body.appendChild(document.createElement('div'));
const input = (name = ''): HTMLInputElement => {
  const node = document.createElement('input');
  if (name) node.name = name;
  return document.body.appendChild(node);
};
const day = (p: Picker, date: string): HTMLButtonElement =>
  p.element.querySelector<HTMLButtonElement>(`.nv-dt-day[data-date="${date}"]`)!;
const key = (target: Element, name: string, more: KeyboardEventInit = {}): void => {
  target.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true, ...more }));
};

describe('the picker', () => {
  it('draws a month in the page and picks a day', () => {
    const onChange = vi.fn<(s: Selection) => void>();
    picker = createDatePicker(box(), { value: '2026-12-04', locale: 'en', zone: 'UTC', onChange });
    expect(picker.element.querySelectorAll('.nv-dt-day')).toHaveLength(42);
    expect(day(picker, '2026-12-04').classList.contains('is-on')).toBe(true);
    day(picker, '2026-12-25').click();
    expect(picker.getValue()).toBe('2026-12-25');
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0]).toMatchObject({ value: '2026-12-25', text: 'Dec 25, 2026', zone: 'UTC' });
    expect(onChange.mock.calls[0][0].start?.toISOString()).toBe('2026-12-25T00:00:00.000Z');
  });

  it('picks a range in two clicks, in any order, and shows the days between', () => {
    picker = createDatePicker(box(), {
      mode: 'range',
      value: { start: '2026-12-01', end: '2026-12-02' },
      locale: 'en',
    });
    expect(picker.element.querySelectorAll('.nv-dt-grid')).toHaveLength(2);
    day(picker, '2026-12-20').click();
    expect(picker.getValue()).toBeNull();
    day(picker, '2026-12-10').click();
    expect(picker.getValue()).toEqual({ start: '2026-12-10', end: '2026-12-20' });
    expect(day(picker, '2026-12-10').classList.contains('is-start')).toBe(true);
    expect(day(picker, '2026-12-15').classList.contains('is-in')).toBe(true);
    expect(day(picker, '2026-12-20').classList.contains('is-end')).toBe(true);
  });

  it('offers ready-made periods', () => {
    picker = createDatePicker(box(), {
      mode: 'range',
      presets: ['thisYear', { label: 'Launch week', range: () => ['2026-12-07', '2026-12-13'] }],
      locale: 'fr',
      zone: 'UTC',
    });
    const buttons = [...picker.element.querySelectorAll<HTMLButtonElement>('.nv-dt-presets button')];
    expect(buttons.map((b) => b.textContent)).toEqual(['Cette année', 'Launch week']);
    buttons[1].click();
    expect(picker.getValue()).toEqual({ start: '2026-12-07', end: '2026-12-13' });
  });

  it('picks several days, a week, a month, a quarter and a year', () => {
    picker = createDatePicker(box(), { mode: 'multiple', value: ['2026-12-04'], locale: 'en' });
    day(picker, '2026-12-08').click();
    day(picker, '2026-12-04').click();
    expect(picker.getValue()).toEqual(['2026-12-08']);
    picker.update({ mode: 'week', value: '2026-W49' });
    expect(picker.element.querySelectorAll('.nv-dt-wk').length).toBe(6);
    // Week 49 starts on 30 November: the calendar shows November
    day(picker, '2026-11-18').click();
    expect(picker.getValue()).toBe('2026-W47');
    expect(picker.element.querySelectorAll('.nv-dt-day.is-in, .nv-dt-day.is-start, .nv-dt-day.is-end')).toHaveLength(7);
    picker.update({ mode: 'month', value: '2026-12' });
    const months = picker.element.querySelectorAll<HTMLButtonElement>('.nv-dt-cell');
    expect(months).toHaveLength(12);
    months[1].click();
    expect(picker.getValue()).toBe('2026-02');
    picker.update({ mode: 'quarter', value: '2026-Q4', locale: 'fr' });
    const quarters = picker.element.querySelectorAll<HTMLButtonElement>('.nv-dt-cell');
    expect([...quarters].map((q) => q.firstChild!.textContent)).toEqual(['T1', 'T2', 'T3', 'T4']);
    quarters[0].click();
    expect(picker.getSelection()).toMatchObject({ value: '2026-Q1', text: 'T1 2026' });
    picker.update({ mode: 'year', value: '2026' });
    expect(picker.element.querySelectorAll('.nv-dt-cell')).toHaveLength(12);
    expect(picker.element.querySelector('.nv-dt-cell.is-on')!.textContent).toBe('2026');
  });

  it('refuses days outside the limits and the days you forbid', () => {
    picker = createDatePicker(box(), {
      value: '2026-12-10',
      min: '2026-12-05',
      max: '2026-12-20',
      disable: (_, weekday) => weekday >= 5,
      locale: 'en',
    });
    expect(day(picker, '2026-12-04').disabled).toBe(true);
    expect(day(picker, '2026-12-21').disabled).toBe(true);
    expect(day(picker, '2026-12-12').disabled).toBe(true); // a Saturday
    expect(day(picker, '2026-12-11').disabled).toBe(false);
    day(picker, '2026-12-12').click();
    expect(picker.getValue()).toBe('2026-12-10');
  });

  it('moves with the keyboard', () => {
    picker = createDatePicker(box(), { value: '2026-12-04', locale: 'en', firstDay: 0 });
    day(picker, '2026-12-04').focus();
    key(document.activeElement!, 'ArrowRight');
    expect((document.activeElement as HTMLElement).dataset.date).toBe('2026-12-05');
    key(document.activeElement!, 'ArrowDown');
    expect((document.activeElement as HTMLElement).dataset.date).toBe('2026-12-12');
    key(document.activeElement!, 'PageDown');
    expect((document.activeElement as HTMLElement).dataset.date).toBe('2027-01-12');
    key(document.activeElement!, 'Home');
    expect((document.activeElement as HTMLElement).dataset.date).toBe('2027-01-11');
    key(document.activeElement!, 'PageUp', { shiftKey: true });
    expect((document.activeElement as HTMLElement).dataset.date).toBe('2026-01-11');
    (document.activeElement as HTMLElement).click();
    expect(picker.getValue()).toBe('2026-01-11');
  });

  it('reads right to left in Arabic, with the words and the first day of the locale', () => {
    picker = createDatePicker(box(), { value: '2026-12-04', locale: 'ar-TN' });
    expect(picker.element.dir).toBe('rtl');
    expect(picker.element.querySelector('.nv-dt-foot button')!.textContent).toBe('اليوم');
    day(picker, '2026-12-04').focus();
    key(document.activeElement!, 'ArrowLeft');
    expect((document.activeElement as HTMLElement).dataset.date).toBe('2026-12-05');
  });

  it('opens under a text field, writes the text in it and the ISO value in the form', () => {
    const field = input('start');
    const onOpen = vi.fn();
    picker = createDatePicker(field, { value: '2026-12-04', locale: 'fr', onOpen });
    expect(field.value).toBe('4 déc. 2026');
    const hidden = document.querySelector<HTMLInputElement>('input[type=hidden][name=start]')!;
    expect(hidden.value).toBe('2026-12-04');
    expect(picker.element.hidden).toBe(true);
    field.dispatchEvent(new Event('focus'));
    expect(picker.element.hidden).toBe(false);
    expect(onOpen).toHaveBeenCalledOnce();
    day(picker, '2026-12-24').click();
    expect(field.value).toBe('24 déc. 2026');
    expect(hidden.value).toBe('2026-12-24');
    expect(picker.element.hidden).toBe(true); // closes when the pick is complete
    field.value = '2027-01-15';
    field.dispatchEvent(new Event('change'));
    expect(picker.getValue()).toBe('2027-01-15');
    expect(field.value).toBe('15 janv. 2027');
    picker.destroy();
    picker = null;
    expect(field.name).toBe('start');
  });

  it('picks the hour in a zone, and keeps the instant when the zone changes', () => {
    picker = createDatePicker(box(), {
      time: true,
      value: '2026-12-04T14:30',
      zone: 'Europe/Paris',
      zones: ['Europe/Paris', 'Asia/Tokyo', 'UTC'],
      locale: 'fr',
      hour12: false,
    });
    expect(picker.getValue()).toBe('2026-12-04T14:30+01:00');
    expect(picker.getSelection().start?.toISOString()).toBe('2026-12-04T13:30:00.000Z');
    const [hours, minutes] = [...picker.element.querySelectorAll<HTMLInputElement>('.nv-dt-time input')];
    expect([hours.value, minutes.value]).toEqual(['14', '30']);
    hours.value = '9';
    hours.dispatchEvent(new Event('change'));
    expect(picker.getValue()).toBe('2026-12-04T09:30+01:00');
    const select = picker.element.querySelector<HTMLSelectElement>('.nv-dt-zone select')!;
    expect([...select.options].map((o) => o.value)).toEqual(['Europe/Paris', 'Asia/Tokyo', 'UTC']);
    select.value = 'Asia/Tokyo';
    select.dispatchEvent(new Event('change'));
    expect(picker.getValue()).toBe('2026-12-04T17:30+09:00');
    expect(picker.getSelection().start?.toISOString()).toBe('2026-12-04T08:30:00.000Z');
  });

  it('picks a time alone, with AM and PM where the locale uses them', () => {
    picker = createDatePicker(box(), { mode: 'time', value: '14:05', locale: 'en-US' });
    expect(picker.element.querySelector('.nv-dt-grid')).toBeNull();
    const hours = picker.element.querySelector<HTMLInputElement>('.nv-dt-time input')!;
    expect(hours.value).toBe('02');
    const toggle = picker.element.querySelector<HTMLButtonElement>('.nv-dt-time button')!;
    expect(toggle.textContent).toBe('PM');
    toggle.click();
    expect(picker.getValue()).toBe('02:05');
  });

  it('takes colours and classes, and clears', () => {
    const onChange = vi.fn();
    picker = createDatePicker(box(), {
      value: '2026-12-04',
      accent: '#E30513',
      theme: 'dark',
      class: 'mine',
      locale: 'en',
      onChange,
    });
    expect(picker.element.style.getPropertyValue('--nv-dt-accent')).toBe('#E30513');
    expect(picker.element.dataset.theme).toBe('dark');
    expect(picker.element.classList.contains('mine')).toBe(true);
    expect(document.querySelectorAll('#nv-datetime-style')).toHaveLength(1);
    const clear = [...picker.element.querySelectorAll<HTMLButtonElement>('.nv-dt-foot button')].find(
      (b) => b.textContent === 'Clear',
    )!;
    clear.click();
    expect(picker.getValue()).toBeNull();
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ value: null, text: '' }));
  });
});

describe('the period block', () => {
  const tabs = (p: Picker) => [...p.element.querySelectorAll<HTMLButtonElement>('.nv-dt-tabs button')];
  const tab = (p: Picker, g: string) =>
    p.element.querySelector<HTMLButtonElement>(`.nv-dt-tabs [data-granularity="${g}"]`)!;

  it('opens on the tab that fits the value and always gives a first and a last day', () => {
    const onChange = vi.fn<(s: Selection) => void>();
    picker = createDatePicker(box(), {
      mode: 'period',
      value: { start: '2026-10-01', end: '2026-12-31' },
      locale: 'fr',
      zone: 'UTC',
      onChange,
    });
    expect(tabs(picker).map((t) => t.textContent)).toEqual([
      'jour',
      'semaine',
      'mois',
      'trimestre',
      'année',
      'Personnalisé',
    ]);
    expect(tab(picker, 'quarter').getAttribute('aria-selected')).toBe('true');
    expect(picker.getSelection()).toMatchObject({
      mode: 'period',
      granularity: 'quarter',
      text: 'T4 2026',
      value: { start: '2026-10-01', end: '2026-12-31' },
    });
    picker.element.querySelectorAll<HTMLButtonElement>('.nv-dt-cell')[0].click();
    expect(onChange.mock.calls.at(-1)![0]).toMatchObject({
      granularity: 'quarter',
      value: { start: '2026-01-01', end: '2026-03-31' },
    });
    expect(onChange.mock.calls.at(-1)![0].end?.toISOString()).toBe('2026-04-01T00:00:00.000Z');
  });

  it('keeps the pick when the tab changes, as the period that holds its first day', () => {
    picker = createDatePicker(box(), {
      mode: 'period',
      value: { start: '2026-12-04', end: '2026-12-04' },
      locale: 'en',
      zone: 'UTC',
    });
    expect(picker.getSelection().granularity).toBe('day');
    tab(picker, 'month').click();
    expect(picker.getValue()).toEqual({ start: '2026-12-01', end: '2026-12-31' });
    tab(picker, 'year').click();
    expect(picker.getValue()).toEqual({ start: '2026-01-01', end: '2026-12-31' });
    tab(picker, 'custom').click();
    expect(picker.getValue()).toEqual({ start: '2026-01-01', end: '2026-12-31' });
    expect(picker.element.querySelectorAll('.nv-dt-grid').length).toBe(2);
    tab(picker, 'week').click();
    expect(picker.getValue()).toEqual({ start: '2025-12-29', end: '2026-01-04' });
  });

  it('sends a ready-made period to its tab', () => {
    picker = createDatePicker(box(), { mode: 'period', locale: 'en', zone: 'UTC' });
    expect(picker.getSelection()).toMatchObject({ value: null, granularity: 'month' });
    const preset = (name: string) =>
      [...picker!.element.querySelectorAll<HTMLButtonElement>('.nv-dt-presets button')].find(
        (b) => b.textContent === name,
      )!;
    preset('Last year').click();
    expect(picker.getSelection().granularity).toBe('year');
    preset('Last 7 days').click();
    expect(picker.getSelection().granularity).toBe('custom');
    expect(preset('Last 7 days').getAttribute('aria-pressed')).toBe('true');
  });

  it('compares with the same period last year or the period before', () => {
    const onChange = vi.fn<(s: Selection) => void>();
    picker = createDatePicker(box(), {
      mode: 'period',
      compare: true,
      value: { start: '2026-12-01', end: '2026-12-31' },
      locale: 'fr',
      zone: 'UTC',
      onChange,
    });
    expect(picker.getSelection().compare).toMatchObject({
      with: 'previousYear',
      value: { start: '2025-12-01', end: '2025-12-31' },
    });
    const select = picker.element.querySelector<HTMLSelectElement>('.nv-dt-compare select')!;
    expect([...select.options].map((o) => o.textContent)).toEqual(['Même période N-1', 'Période précédente', 'Aucune']);
    select.value = 'previousPeriod';
    select.dispatchEvent(new Event('change'));
    expect(onChange.mock.calls.at(-1)![0].compare).toMatchObject({
      with: 'previousPeriod',
      value: { start: '2026-10-31', end: '2026-11-30' },
    });
    expect(onChange.mock.calls.at(-1)![0].compare!.end.toISOString()).toBe('2026-12-01T00:00:00.000Z');
    select.value = 'none';
    select.dispatchEvent(new Event('change'));
    expect(picker.getSelection().compare).toBeNull();
    picker.update({ compare: 'previousPeriod' });
    expect(picker.element.querySelector('.nv-dt-compare')).toBeNull();
    expect(picker.getSelection().compare?.with).toBe('previousPeriod');
  });

  it('shows only the tabs asked for, and stacks when vertical', () => {
    picker = createDatePicker(box(), {
      mode: 'period',
      granularities: ['month', 'quarter', 'year'],
      granularity: 'quarter',
      orientation: 'vertical',
      presets: false,
      locale: 'en',
    });
    expect(tabs(picker).map((t) => t.dataset.granularity)).toEqual(['month', 'quarter', 'year']);
    expect(tab(picker, 'quarter').getAttribute('aria-selected')).toBe('true');
    expect(picker.element.classList.contains('nv-dt-vertical')).toBe(true);
    expect(picker.element.querySelector('.nv-dt-presets')).toBeNull();
    picker.setValue({ start: '2026-12-04', end: '2026-12-10' });
    // No free-range tab: the value falls back to the first tab, on the month of its first day
    expect(picker.getSelection()).toMatchObject({
      granularity: 'month',
      value: { start: '2026-12-01', end: '2026-12-31' },
    });
  });
});

describe('<nv-datetime>', () => {
  it('draws a field, reads its attributes and fires change', () => {
    const node = document.createElement('nv-datetime');
    node.setAttribute('mode', 'range');
    node.setAttribute('value', '2026-12-01/2026-12-31');
    node.setAttribute('locale', 'en');
    node.setAttribute('name', 'period');
    const seen: Selection[] = [];
    node.addEventListener('change', (e) => seen.push((e as CustomEvent<Selection>).detail));
    document.body.append(node);
    expect(node.value).toEqual({ start: '2026-12-01', end: '2026-12-31' });
    expect(node.querySelector<HTMLInputElement>('input[type=text]')!.value).toBe('Dec 1, 2026 – Dec 31, 2026');
    expect(node.querySelector<HTMLInputElement>('input[type=hidden]')!.name).toBe('period');
    node.open();
    const panel = document.querySelector<HTMLElement>('.nv-dt')!;
    panel.querySelector<HTMLButtonElement>('.nv-dt-day[data-date="2026-12-05"]')!.click();
    panel.querySelector<HTMLButtonElement>('.nv-dt-day[data-date="2026-12-08"]')!.click();
    expect(seen.at(-1)!.value).toEqual({ start: '2026-12-05', end: '2026-12-08' });
    node.setAttribute('value', '2027-01-01/2027-01-31');
    expect(node.value).toEqual({ start: '2027-01-01', end: '2027-01-31' });
    node.remove();
    expect(document.querySelector('.nv-dt')).toBeNull();
  });
});
