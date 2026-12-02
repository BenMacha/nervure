import { afterEach, describe, expect, it } from 'vitest';
import { createChart } from '../src/index.ts';
import { load } from '../src/lazy.ts';
import { sample } from '../src/samples.ts';
import { bpLevel } from '../src/charts/health/bloodpressure.ts';
import { inRange } from '../src/charts/health/glucose.ts';
import { timeInZones } from '../src/charts/health/hrzones.ts';
import { bmiLevel, bmiOf } from '../src/charts/health/bmi.ts';
import { among } from '../src/charts/health/growth.ts';
import { doseState } from '../src/charts/health/vaccines.ts';
import { adherence } from '../src/charts/health/medication.ts';
import { faceOf } from '../src/charts/health/painscale.ts';
import { drops } from '../src/charts/health/spo2.ts';
import { streak } from '../src/charts/health/stepcount.ts';
import { kcalOf } from '../src/charts/health/macros.ts';
import { cycle } from '../src/charts/health/menstrual.ts';
import { beds, rate } from '../src/charts/health/wards.ts';
import { moving } from '../src/charts/health/epicurve.ts';
import { LOWER, UPPER } from '../src/charts/health/dental.ts';
import { lossOf, pta } from '../src/charts/health/audiogram.ts';
import { flag } from '../src/charts/health/labpanel.ts';
import type { ChartSpec } from '../src/types.ts';

const KINDS = [
  'bloodpressure',
  'glucose',
  'hrzones',
  'bmi',
  'growth',
  'vaccines',
  'medication',
  'painscale',
  'mood',
  'fever',
  'spo2',
  'stepcount',
  'macros',
  'menstrual',
  'wards',
  'triage',
  'epicurve',
  'dental',
  'audiogram',
  'labpanel',
];
const host = (w = 640, h = 360) => {
  const d = document.createElement('div');
  Object.defineProperties(d, { clientWidth: { value: w }, clientHeight: { value: h } });
  document.body.appendChild(d);
  return d;
};
const make = (spec: ChartSpec, w?: number, h?: number) => createChart(host(w, h), spec, { animation: false });
afterEach(() => {
  document.body.replaceChildren();
});

describe('health charts', () => {
  it('draw nothing false with empty or odd data', () => {
    const odd: ChartSpec[] = [
      { type: 'bloodpressure', data: [] },
      { type: 'bloodpressure', data: [{ label: 'a', systolic: 300, diastolic: 10 }] },
      { type: 'glucose', data: [] },
      {
        type: 'glucose',
        data: [
          { time: 'noon', value: 90 },
          { time: '08:00', value: 600 },
        ],
      },
      { type: 'hrzones', data: [], zones: [] },
      {
        type: 'hrzones',
        data: [null, 250],
        zones: [
          { name: 'Z', from: 100, to: 90 },
          { name: 'Y', from: 100, to: 150 },
        ],
      },
      { type: 'bmi' },
      { type: 'bmi', weight: 80, height: 0 },
      { type: 'bmi', value: 70 },
      { type: 'growth', ages: [], curves: [], child: [] },
      { type: 'growth', ages: [0, 12], curves: [{ name: 'P50', data: [50, 75] }], child: [{ age: 30, value: 200 }] },
      { type: 'vaccines', data: [], ages: [] },
      {
        type: 'vaccines',
        data: [{ name: 'A', doses: [{ month: 500 }] }],
        ages: [{ label: 'Birth', month: 0 }],
        today: 999,
      },
      { type: 'medication', days: [], data: [] },
      { type: 'medication', days: ['Mon'], data: [{ name: 'A', states: [] }] },
      { type: 'painscale', value: Number.NaN },
      { type: 'painscale', value: 42, previous: -3 },
      { type: 'mood', data: [] },
      {
        type: 'mood',
        data: [
          { label: 'a', mood: 9 },
          { label: 'b', mood: Number.NaN },
        ],
      },
      { type: 'fever', data: [] },
      { type: 'fever', data: [{ label: 'a', value: 37 }], unit: '°F', doses: [{ label: 'zz', name: 'x' }] },
      { type: 'spo2', data: [] },
      { type: 'spo2', data: [null, 60, 100], start: 'late' },
      { type: 'stepcount', data: [] },
      { type: 'stepcount', data: [{ label: 'a', steps: -5 }], goal: 0 },
      { type: 'macros', data: [] },
      { type: 'macros', data: [{ name: 'Fat', grams: 0 }] },
      { type: 'menstrual', length: 3, period: 90, day: -4 },
      { type: 'wards', data: [] },
      { type: 'wards', data: [{ name: 'A', beds: 3, occupied: 9, reserved: 2, closed: 5 }] },
      { type: 'triage', data: [] },
      { type: 'triage', data: [{ level: 9, waiting: 400, wait: -2, target: 0 }] },
      { type: 'epicurve', data: [] },
      { type: 'epicurve', data: [{ label: 'a', cases: 0 }], window: 0, waves: [{ from: 'b', to: 'a', name: 'w' }] },
      { type: 'dental', data: [] },
      { type: 'dental', data: [{ tooth: 99, state: 'missing' }] },
      { type: 'audiogram', right: [], left: [], frequencies: [] },
      { type: 'audiogram', right: [300], left: [null] },
      { type: 'labpanel', data: [] },
      { type: 'labpanel', data: [{ name: 'A', value: 9, low: 5, high: 5 }] },
    ];
    for (const spec of odd)
      for (const [w, h] of [
        [640, 360],
        [40, 30],
      ]) {
        const c = make(spec, w, h);
        expect(c.svg.outerHTML, spec.type).not.toMatch(/NaN|Infinity|undefined/);
        expect(c.svg.outerHTML, spec.type).not.toMatch(/(width|height|r|rx)="-/);
        expect(c.toCSV()).not.toMatch(/NaN|undefined/);
        c.destroy();
      }
  });
  it('places a blood pressure reading in its category', () => {
    expect(bpLevel(115, 75)).toBe(0);
    expect(bpLevel(125, 75)).toBe(1);
    expect(bpLevel(125, 85)).toBe(2);
    expect(bpLevel(150, 85)).toBe(3);
    expect(bpLevel(190, 100)).toBe(4);
    const c = make(sample('bloodpressure'));
    expect(c.svg.querySelectorAll('[data-series] , circle').length).toBeGreaterThan(5);
  });
  it('counts the time in range and in each heart zone', () => {
    const spec = { type: 'glucose' as const, data: [60, 100, 150, 200].map((value, i) => ({ time: i * 60, value })) };
    expect(inRange(spec)).toEqual([1, 2, 1]);
    const zones = [
      { name: 'A', from: 100, to: 120 },
      { name: 'B', from: 120, to: 140 },
    ];
    expect(timeInZones({ type: 'hrzones', data: [90, 110, 125, 160, null], zones, every: 2 })).toEqual([2, 4]);
  });
  it('computes and classes a body mass index', () => {
    expect(bmiOf({ type: 'bmi', weight: 80, height: 180 })).toBe(24.7);
    expect([17, 22, 27, 32, 37, 45].map(bmiLevel)).toEqual([0, 1, 2, 3, 4, 5]);
  });
  it('says where a child is among the percentiles', () => {
    const s = sample('growth', 2) as Extract<ChartSpec, { type: 'growth' }>;
    expect(among(s, 24, 86.4)).toBe('P50–P85');
    expect(among(s, 24, 10)).toBe('below P3');
    expect(among(s, 24, 200)).toBe('above P97');
  });
  it('reads doses, adherence, faces and streaks', () => {
    expect(doseState({ month: 2, given: true }, 6)).toBe(0);
    expect(doseState({ month: 2 }, 6)).toBe(1);
    expect(doseState({ month: 12 }, 6)).toBe(2);
    expect(adherence(['taken', 'late', 'missed', 'skipped', null])).toBeCloseTo(2 / 3);
    expect(adherence([null])).toBeNull();
    expect([0, 1, 5, 7, 10, 12].map(faceOf)).toEqual([0, 1, 2, 3, 5, 5]);
    expect(
      streak({ type: 'stepcount', goal: 100, data: [150, 50, 120, 130].map((steps, i) => ({ label: `${i}`, steps })) }),
    ).toBe(2);
  });
  it('finds the drops of oxygen saturation', () => {
    const data = [96, 96, 97, 96, 96, 92, 91, 96, 96, 96];
    expect(drops(data)).toEqual([[5, 6]]);
    const c = make({ type: 'spo2', data });
    expect(c.svg.querySelectorAll('[data-part="drop"]')).toHaveLength(1);
  });
  it('counts the calories of fat and the days of a cycle', () => {
    expect(kcalOf({ name: 'Fat', grams: 1 })).toBe(9);
    expect(kcalOf({ name: 'Protein', grams: 1 })).toBe(4);
    const { phases, ovulation } = cycle({ type: 'menstrual', length: 28, period: 5 });
    expect(ovulation).toBe(14);
    expect(phases.filter((k) => k === 'period')).toHaveLength(5);
    expect(phases[13]).toBe('ovulation');
    expect(phases.filter((k) => k === 'fertile')).toHaveLength(6);
  });
  it('shares the beds of a ward and its rate', () => {
    const d = { name: 'A', beds: 10, occupied: 7, reserved: 1, closed: 2 };
    expect(beds(d)).toEqual([7, 1, 0, 2]);
    expect(rate(d)).toBeCloseTo(7 / 8);
  });
  it('averages cases over a window', () => {
    expect(moving([1, 2, 3, 4], 2)).toEqual([null, 1.5, 2.5, 3.5]);
    const c = make(sample('epicurve'));
    expect(c.svg.textContent).toMatch(/Peak/);
  });
  it('draws 32 teeth and reads an audiogram and lab flags', () => {
    expect(new Set([...UPPER, ...LOWER]).size).toBe(32);
    const c = make(sample('dental'));
    expect(c.svg.querySelectorAll('[data-series="missing"]')).toHaveLength(2);
    expect(lossOf(10)).toBe('Normal');
    expect(lossOf(60)).toBe('Moderately severe');
    expect(pta({ type: 'audiogram', right: [0, 10, 20, 30, 40, 50], left: [] }, 'right')).toBe(25);
    expect(pta({ type: 'audiogram', right: [], left: [] }, 'left')).toBeNull();
    expect(flag({ name: 'a', value: 7, low: 1, high: 5 })).toBe('H');
    expect(flag({ name: 'a', value: 0, low: 1, high: 5 })).toBe('L');
    expect(flag({ name: 'a', value: 3, low: 1, high: 5 })).toBe('');
  });
  it('animate on entry, read with the keyboard, and fit a small card', () => {
    for (const kind of KINDS) {
      const moving = createChart(host(), sample(kind, 1));
      expect(moving.svg.outerHTML.length, kind).toBeGreaterThan(500);
      moving.destroy();
      const small = make(sample(kind, 2), 300, 220);
      expect(small.svg.getAttribute('aria-label'), kind).toBeTruthy();
      expect(small.svg.querySelectorAll('[data-part="series"] *').length, kind).toBeGreaterThan(0);
      expect(small.toCSV().split('\r\n').length, kind).toBeGreaterThan(1);
    }
  });
  it('the lazy entry fetches each kind', async () => {
    await load(...KINDS);
  });
});
