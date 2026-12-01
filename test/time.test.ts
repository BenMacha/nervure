import { afterEach, expect, it } from 'vitest';
import { createChart } from '../src/index.ts';
import { locate, timeFormat, timesOf, timeTicks, toTime } from '../src/core/time.ts';

const day = 864e5;
const host = () => {
  const d = document.createElement('div');
  Object.defineProperties(d, { clientWidth: { value: 600 }, clientHeight: { value: 300 } });
  document.body.appendChild(d);
  return d;
};
afterEach(() => {
  document.body.replaceChildren();
});

it('reads dates, ISO texts and timestamps', () => {
  expect(toTime('2024-03-01')).toBe(new Date(2024, 2, 1).getTime());
  expect(toTime('2024-03')).toBe(new Date(2024, 2, 1).getTime());
  expect(toTime('2024-03-01T08:30')).toBe(new Date(2024, 2, 1, 8, 30).getTime());
  expect(toTime('2024-03-01T08:30:00Z')).toBe(Date.UTC(2024, 2, 1, 8, 30));
  expect(toTime(new Date(2020, 0, 1))).toBe(new Date(2020, 0, 1).getTime());
  expect(toTime('Jan')).toBeNull();
  expect(toTime('2024')).toBeNull();
  expect(timesOf(['2024-01-01', 'Feb'])).toBeNull();
  // numbers are dates only when asked
  expect(timesOf([1, 2])).toBeNull();
  expect(timesOf([1, 2], true)).toEqual([1, 2]);
});

it('chooses ticks by span: hours, days, weeks, months, years', () => {
  const at = new Date(2024, 2, 4).getTime();
  const hours = timeTicks(at, at + day, 6, 'en-GB');
  expect(hours.unit).toBe('hour');
  expect(hours.ticks.length).toBeGreaterThanOrEqual(4);
  expect(new Date(hours.ticks[1]).getMinutes()).toBe(0);
  expect(hours.label(hours.ticks[1])).toMatch(/\d\d:\d\d/);

  const days = timeTicks(at, at + 6 * day, 6, 'en-GB');
  expect(days.unit).toBe('day');
  expect(days.label(days.ticks[0])).toBe('4 Mar');

  const weeks = timeTicks(at, at + 30 * day, 6, 'en-GB');
  expect(weeks.unit).toBe('week');
  expect(weeks.ticks.every((t) => new Date(t).getDay() === 1)).toBe(true);

  const months = timeTicks(new Date(2023, 10, 1).getTime(), new Date(2024, 9, 1).getTime(), 6, 'en-GB');
  expect(months.unit).toBe('month');
  expect(months.ticks.every((t) => new Date(t).getDate() === 1)).toBe(true);
  expect(months.ticks.map((t, i) => months.label(t, i === 0))).toContain('Jan 2024');

  const years = timeTicks(new Date(1990, 0, 1).getTime(), new Date(2024, 0, 1).getTime(), 6, 'en-GB');
  expect(years.unit).toBe('year');
  expect(years.step).toBe(10);
  expect(years.ticks.map((t) => years.label(t))).toEqual(['1990', '2000', '2010', '2020']);
  // the language of the reader
  expect(timeTicks(at, at + 6 * day, 6, 'fr-FR').label(at)).toMatch(/mars/);
});

it('writes a date in full, at the precision of the data', () => {
  expect(
    timeFormat(
      [new Date(2024, 0, 1).getTime(), new Date(2024, 1, 1).getTime()],
      'en-GB',
    )(new Date(2024, 1, 1).getTime()),
  ).toBe('February 2024');
  expect(timeFormat([new Date(2024, 0, 5).getTime()], 'en-GB')(new Date(2024, 0, 5).getTime())).toBe('5 Jan 2024');
  expect(timeFormat([new Date(2024, 0, 5, 9).getTime()], 'en-GB')(new Date(2024, 0, 5, 9).getTime())).toMatch(/09:00/);
});

it('finds a category by name, or the nearest date', () => {
  const times = [0, 10, 40];
  expect(locate(['a', 'b', 'c'], 'b')).toBe(1);
  expect(locate(['a', 'b', 'c'], 32, times)).toBe(2);
  expect(locate(['a', 'b', 'c'], 99, times)).toBe(-1);
  expect(locate(['a', 'b', 'c'], 99, times, true)).toBe(2);
});

it('places uneven dates to scale on an xy chart', () => {
  const dates = ['2024-01-01', '2024-01-02', '2024-01-03', '2024-03-01'];
  const c = createChart(
    host(),
    {
      type: 'xy',
      categories: dates,
      series: [
        { name: 'Visits', data: [3, 5, 4, 8], kind: 'bar' },
        { name: 'Line', data: [1, 2, 3, 4] },
      ],
    },
    { animation: false, locale: 'en-GB' },
  );
  const xs = [...c.svg.querySelectorAll('circle')].map((e) => Number(e.getAttribute('cx')));
  expect(xs).toHaveLength(4);
  // one day apart at first, then two months: gaps drawn to scale
  expect(xs[3] - xs[2]).toBeGreaterThan(20 * (xs[1] - xs[0]));
  expect(xs[1] - xs[0]).toBeCloseTo(xs[2] - xs[1]);
  const labels = [...c.svg.querySelectorAll('[data-part="axes"] text')].map((e) => e.textContent);
  expect(labels.some((t) => /Jan|Feb|Mar/.test(t ?? ''))).toBe(true);
  // the table keeps the dates
  expect(c.toCSV()).toContain('2024-03-01');
});

it('keeps dates as names when asked, and works with zoom, thinning and zones', () => {
  const start = new Date(2024, 0, 1).getTime();
  const categories = Array.from({ length: 400 }, (_, i) => new Date(start + i * 36e5));
  const c = createChart(
    host(),
    {
      type: 'xy',
      categories,
      zoom: true,
      thin: 60,
      zones: [{ from: '2024-01-02', to: '2024-01-03', label: 'Sale' }],
      lines: [{ at: '2024-01-05', label: 'Launch' }],
      series: [{ name: 'Load', data: categories.map((_, i) => Math.sin(i / 9) * 10) }],
    },
    { animation: false, locale: 'en-GB' },
  );
  expect(c.svg.querySelector('[data-part="zones"] rect')).not.toBeNull();
  expect(c.svg.querySelector('[data-part="line"]')).not.toBeNull();
  const ticks = () => [...c.svg.querySelectorAll('[data-part="axes"] text')].map((e) => e.textContent).join(' ');
  expect(ticks()).toMatch(/Jan/);
  c.zoom(0, 20);
  expect(ticks()).toMatch(/\d\d:\d\d/);
  c.update({
    type: 'xy',
    xScale: 'category',
    categories: ['2024-01-01', '2024-01-02'],
    series: [{ name: 'A', data: [1, 2] }],
  });
  expect(ticks()).toContain('2024-01-01');
});
