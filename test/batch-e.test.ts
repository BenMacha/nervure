import { afterEach, describe, expect, it, vi } from 'vitest';
import { createChart } from '../src/index.ts';
import { sample } from '../src/samples.ts';
import { standings } from '../src/charts/domain/league.ts';
import { climb, slopeColor } from '../src/charts/domain/elevation.ts';
import { litShare, monthOf, phaseAt } from '../src/charts/domain/moon.ts';
import { seatsOf } from '../src/charts/domain/seatmap.ts';
import { duration } from '../src/charts/domain/hypnogram.ts';
import { levelColor } from '../src/charts/domain/battery.ts';
import { relax } from '../src/charts/map/cartogram.ts';
import type { ChartSpec, SeatMapSpec } from '../src/types.ts';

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

describe('batch E', () => {
  it('draws nothing false with empty or odd data', () => {
    const odd: ChartSpec[] = [
      { type: 'rings', data: [] },
      { type: 'rings', data: [{ name: 'a', value: -5, goal: 0 }] },
      { type: 'battery', data: [{ name: 'a', level: 250 }] },
      { type: 'weather', data: [] },
      { type: 'weather', data: [{ label: 'a', icon: 'storm', max: 3 }] },
      { type: 'league', teams: [] },
      { type: 'hypnogram', data: [{ stage: 'deep', minutes: 0 }] },
      { type: 'elevation', data: [{ distance: 0, elevation: 100 }] },
      { type: 'seatmap', rows: [] },
      { type: 'seatmap', rows: [{ name: 'A', seats: [null, null] }] },
      { type: 'moon', month: 'nope' },
      { type: 'cartogram', geo: { type: 'FeatureCollection', features: [] }, values: {} },
    ];
    for (const spec of odd)
      for (const [w, h] of [
        [640, 360],
        [40, 30],
      ]) {
        const c = make(spec, w, h);
        expect(c.svg.outerHTML).not.toMatch(/NaN|Infinity|undefined/);
        expect(c.svg.outerHTML).not.toMatch(/(width|height|r|rx)="-/);
        expect(c.toCSV()).not.toMatch(/NaN|undefined/);
      }
  });
  it('draws a second lap beyond the goal', () => {
    const one = make({ type: 'rings', data: [{ name: 'Move', value: 300, goal: 600 }] });
    const two = make({ type: 'rings', data: [{ name: 'Move', value: 900, goal: 600 }] });
    expect(two.svg.querySelectorAll('path').length).toBeGreaterThan(one.svg.querySelectorAll('path').length);
  });
  it('colours a battery by its level and draws the bolt when it charges', () => {
    expect(levelColor(10)).not.toBe(levelColor(80));
    const c = make({ type: 'battery', data: [{ name: 'Phone', level: 40, charging: true }] });
    expect(c.svg.innerHTML).toContain('M3-12');
  });
  it('draws each sky', () => {
    const icons = ['sun', 'partly', 'cloud', 'rain', 'snow', 'storm', 'fog'] as const;
    const c = make({
      type: 'weather',
      data: icons.map((icon, i) => ({ label: icon, icon, max: 10 + i, min: i, rain: i * 10 })),
    });
    for (const icon of icons)
      expect(c.svg.querySelector(`[data-icon="${icon}"]`)?.childElementCount).toBeGreaterThan(0);
    expect(c.svg.textContent).not.toMatch(/[☀-⟿]/);
  });
  it('sorts the league by points, then goal difference', () => {
    const t = standings([
      { name: 'a', won: 1, drawn: 0, lost: 1, for: 2, against: 2 },
      { name: 'b', won: 1, drawn: 0, lost: 1, for: 4, against: 1 },
      { name: 'c', won: 2, drawn: 0, lost: 0 },
    ]);
    expect(t.map((x) => x.name)).toEqual(['c', 'b', 'a']);
    const clicked = vi.fn();
    const c = make({ ...(sample('league') as Extract<ChartSpec, { type: 'league' }>), onTeamClick: clicked });
    c.svg.querySelector<SVGElement>('[role="button"]')?.dispatchEvent(new MouseEvent('click'));
    expect(clicked).toHaveBeenCalledOnce();
  });
  it('sums the stages of a night', () => {
    expect(duration(95)).toBe('1 h 35');
    expect(duration(7)).toBe('7 min');
    const c = make({
      type: 'hypnogram',
      start: '23:30',
      data: [
        { stage: 'light', minutes: 20 },
        { stage: 'deep', minutes: 65 },
      ],
    });
    expect(c.svg.textContent).toContain('1 h 05');
  });
  it('measures the climb and colours the slopes', () => {
    expect(climb([{ elevation: 100 }, { elevation: 300 }, { elevation: 250 }])).toEqual([200, 50]);
    expect(slopeColor(1)).not.toBe(slopeColor(14));
    expect(slopeColor(-8)).toBe(slopeColor(8));
  });
  it('names the seats, and only free ones answer a click', () => {
    const spec: SeatMapSpec = {
      type: 'seatmap',
      rows: [{ name: 'A', seats: [{ state: 'taken' }, null, {}, { id: 'X', state: 'selected' }] }],
    };
    expect(seatsOf(spec).map((s) => s.id)).toEqual(['A1', 'A2', 'X']);
    const clicked = vi.fn();
    const c = make({ ...spec, onSeatClick: clicked });
    c.svg.querySelectorAll<SVGElement>('[role="button"]').forEach((e) => e.dispatchEvent(new MouseEvent('click')));
    expect(clicked.mock.calls.map((x) => x[0] as string)).toEqual(['A2', 'X']);
  });
  it('knows the phases of the moon', () => {
    // A full moon on 2026-07-29 and a new moon on 2026-07-14.
    expect(litShare(phaseAt(Date.UTC(2026, 6, 29, 12)))).toBeGreaterThan(0.97);
    expect(litShare(phaseAt(Date.UTC(2026, 6, 14, 12)))).toBeLessThan(0.03);
    const july = monthOf('2026-07');
    expect(july).toHaveLength(31);
    expect(july.find((d) => d.name === 'Full moon')?.day).toBe(29);
    expect(july.find((d) => d.name === 'New moon')?.day).toBe(14);
    expect(monthOf('2028-02')).toHaveLength(29);
  });
  it('pushes the circles of a cartogram apart', () => {
    const discs = [
      { x: 50, y: 50, r: 20 },
      { x: 52, y: 50, r: 10 },
      { x: 50, y: 50, r: 5 },
    ];
    relax(
      discs,
      discs.map((d) => [d.x, d.y]),
      [200, 200],
    );
    for (let i = 0; i < 3; i++)
      for (let j = i + 1; j < 3; j++)
        expect(Math.hypot(discs[i].x - discs[j].x, discs[i].y - discs[j].y)).toBeGreaterThan(
          discs[i].r + discs[j].r - 0.5,
        );
    const c = make(sample('cartogram'));
    expect(c.svg.querySelectorAll('[data-part="series"] circle').length).toBeGreaterThan(30);
    expect(c.svg.textContent).not.toMatch(/isra[eë]l/i);
    expect(c.toCSV()).toContain('Palestine');
  });
  it('draws the map samples', () => {
    const bubbles = make(sample('bubblemap'));
    expect(bubbles.svg.querySelectorAll('[data-part="point"]').length).toBe(20);
    const globe = make(sample('globe'));
    expect(globe.svg.querySelector('[data-part="sphere"]')).toBeTruthy();
    expect(globe.svg.querySelectorAll('[data-part="series"] path').length).toBeGreaterThan(2);
  });
});
